/**
 * Loads employer violations published by the Government of Canada and the BC Employment
 * Standards Branch. Run weekly: npm run import:records [-- --dry-run] [-- --only=bc_esb]
 * Only the federal list is read by default: BC requires written permission to copy its list.
 * Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
 */
import { readFileSync } from 'node:fs';
import { request } from 'node:https';
import path from 'node:path';
import { rootCertificates } from 'node:tls';
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import {
  bcRecord, federalRecord, parseBcRows, parseFederalReasons, PUBLIC_RECORD_SOURCES,
  type FederalEntry, type PublicRecordInsert, type PublicRecordSource,
} from '../src/lib/publicRecords';

dotenv.config({ path: ['.env.local', '.env'] });

const FEDERAL_LIST = 'https://www.canada.ca/content/dam/ircc/documents/json/non_compliant.json';
const BC_FORM = 'https://services.labour.gov.bc.ca/EmployerViolations/TFW_Decision_PublicRegistry';
const HEADERS = { 'User-Agent': 'Mozilla/5.0 (compatible; public-records-import)' };
const PAUSE_MS = 250;

async function get(url: string): Promise<Response> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(30_000) });
      if (response.ok) return response;
      if (response.status < 500 || attempt === 3) throw new Error(`${url} answered ${response.status}`);
    } catch (error) {
      if (attempt === 3) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
  }
}

async function readFederal(): Promise<PublicRecordInsert[]> {
  const [page, list] = await Promise.all([
    get(PUBLIC_RECORD_SOURCES.ircc.url).then((r) => r.text()),
    get(FEDERAL_LIST).then((r) => r.text()),
  ]);
  const reasons = parseFederalReasons(page);
  if (reasons.size < 20) throw new Error('The federal page layout changed: reasons not found');
  const { list: entries } = JSON.parse(list.replace(/^\uFEFF/, '')) as { list: FederalEntry[] };
  return entries.filter((e) => e.bn_operating || e.bn_legal).map((e) => federalRecord(e, reasons));
}

/**
 * The BC site's certificate comes from a SwissSign root that older Node versions do not know.
 * This copy was taken from a trusted store, not from the site.
 */
const BC_CA = [...rootCertificates, readFileSync(path.join(__dirname, 'certs/swisssign-root-2022.crt'), 'utf8')];

function bcOnce(url: string, cookie: string, body?: string): Promise<{ page: string; cookie: string }> {
  return new Promise((resolve, reject) => {
    const req = request(url, {
      method: body ? 'POST' : 'GET',
      ca: BC_CA,
      timeout: 30_000,
      headers: {
        ...HEADERS,
        ...(cookie && { Cookie: cookie }),
        ...(body && {
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
          'Content-Length': Buffer.byteLength(body),
        }),
      },
    }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('error', reject);
      res.on('end', () => {
        if (res.statusCode !== 200) reject(new Error(`The BC site answered ${res.statusCode}`));
        else resolve({
          page: Buffer.concat(chunks).toString('utf8'),
          cookie: (res.headers['set-cookie'] ?? []).map((c) => c.split(';')[0]).join('; '),
        });
      });
    });
    req.on('timeout', () => req.destroy(new Error('The BC site did not answer in time')));
    req.on('error', reject);
    req.end(body);
  });
}

async function bcGet(url: string, cookie = '', body?: string) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await bcOnce(url, cookie, body);
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 2000));
    }
  }
}

const attribute = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? '';
const decode = (value: string) => value.replace(/&#43;/g, '+').replace(/&#61;/g, '=').replace(/&amp;/g, '&');

/** The BC list is a Salesforce page that hands out ten rows at a time. */
async function readBc(): Promise<PublicRecordInsert[]> {
  const { cookie, page: first } = await bcGet(PUBLIC_RECORD_SOURCES.bc_esb.url);
  let page = first;
  const total = Number(page.match(/Page \d+\/(\d+)/)?.[1]);
  if (!total) throw new Error('The BC page layout changed: page count not found');

  const fields: Record<string, string> = {};
  const rows: string[][] = [];
  for (let number = 1; ; number += 1) {
    const shown = Number(page.match(/Page (\d+)\/\d+/)?.[1]);
    const found = parseBcRows(page);
    if (shown !== number || !found.length) throw new Error(`BC page ${number} of ${total} could not be read`);
    rows.push(...found);
    if (number % 50 === 0) console.log(`  BC page ${number} of ${total}`);
    if (number === total) break;

    for (const [tag] of page.matchAll(/<input[^>]*type="hidden"[^>]*>/g)) {
      if (attribute(tag, 'name')) fields[attribute(tag, 'name')] = decode(attribute(tag, 'value'));
    }
    const next = page.match(/'similarityGroupingId':'([^']+)'[^>]*title="Next/)?.[1];
    if (!next) throw new Error(`BC page ${number} has no link to the next page`);
    await new Promise((resolve) => setTimeout(resolve, PAUSE_MS));
    const form = new URLSearchParams({ AJAXREQUEST: '_viewRoot', ...fields, [next]: next });
    ({ page } = await bcGet(BC_FORM, cookie, form.toString()));
  }
  return rows.filter((row) => row.length === 6 && row[0]).map(bcRecord);
}

/** The same line can be published twice, so repeats are numbered to keep each one. */
function numberRepeats(records: PublicRecordInsert[]): PublicRecordInsert[] {
  const seen = new Map<string, number>();
  return records.map((record) => {
    const count = (seen.get(record.source_key) ?? 0) + 1;
    seen.set(record.source_key, count);
    return count === 1 ? record : { ...record, source_key: `${record.source_key}|${count}` };
  });
}

async function save(source: PublicRecordSource, records: PublicRecordInsert[]) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required');
  const supabase = createClient(url, key, { auth: { persistSession: false } });

  const { count } = await supabase
    .from('public_records').select('id', { count: 'exact', head: true }).eq('source', source).throwOnError();
  if (count && records.length < count / 2) {
    throw new Error(`Only ${records.length} records read but ${count} are stored. Nothing was changed.`);
  }

  const imported_at = new Date().toISOString();
  for (let i = 0; i < records.length; i += 500) {
    await supabase.from('public_records')
      .upsert(records.slice(i, i + 500).map((r) => ({ ...r, imported_at })), { onConflict: 'source,source_key' })
      .throwOnError();
  }
  // Records the government has taken down are taken down here too
  const { data: removed } = await supabase
    .from('public_records').delete().eq('source', source).lt('imported_at', imported_at).select('id').throwOnError();
  console.log(`${source}: ${records.length} saved, ${removed?.length ?? 0} no longer published and removed`);
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const only = process.argv.find((a) => a.startsWith('--only='))?.slice(7) ?? 'ircc';
  const readers = { ircc: readFederal, bc_esb: readBc } as const;
  let failed = false;
  await Promise.all((Object.keys(readers) as PublicRecordSource[]).filter((s) => s === only).map(async (source) => {
    try {
      const records = numberRepeats(await readers[source]());
      if (dryRun) console.log(source, records.length, JSON.stringify(records.slice(0, 3), null, 1));
      else await save(source, records);
    } catch (error) {
      failed = true;
      console.error(`${source}: ${error instanceof Error ? error.message : error}`);
    }
  }));
  process.exitCode = failed ? 1 : 0;
}

main();
