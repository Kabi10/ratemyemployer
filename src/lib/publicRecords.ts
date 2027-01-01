/**
 * Employer violations published by governments, and how they are matched to a company.
 */

export type PublicRecordSource = 'ircc' | 'bc_esb';

export interface PublicRecord {
  id: number;
  source: PublicRecordSource;
  employer_name: string;
  legal_name: string | null;
  address: string | null;
  violations: string[];
  penalty: string | null;
  decision_date: string | null;
  status: string | null;
}

export type PublicRecordInsert = Omit<PublicRecord, 'id'> & { source_key: string; match_names: string[] };

export const PUBLIC_RECORD_SOURCES: Record<PublicRecordSource, { name: string; short: string; url: string }> = {
  ircc: {
    name: 'Government of Canada, employers found non-compliant with temporary foreign worker rules',
    short: 'Government of Canada',
    url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada/employers-non-compliant.html',
  },
  bc_esb: {
    name: 'BC Employment Standards Branch, published violations',
    short: 'BC Employment Standards',
    url: 'https://services.labour.gov.bc.ca/EmployerViolations',
  },
};

export const PROVINCES: Record<string, string> = {
  BC: 'British Columbia', AB: 'Alberta', SK: 'Saskatchewan', MB: 'Manitoba', ON: 'Ontario', QC: 'Quebec',
  NB: 'New Brunswick', NS: 'Nova Scotia', PE: 'Prince Edward Island', NL: 'Newfoundland and Labrador',
  YT: 'Yukon', NT: 'Northwest Territories', NU: 'Nunavut',
};

/** Some BC entries have no readable town, but every entry from the BC list is in BC. */
export const IN_BC = 'address.like."%, BC",source.eq.bc_esb';

export const PUBLIC_RECORD_COLUMNS =
  'id, source, employer_name, legal_name, address, violations, penalty, decision_date, status';

const LEGAL_ENDINGS =
  /\s(incorporated|inc|limited|ltd|ltee|limitee|corporation|corp|company|co|llc|llp|lp|ulc|enr|senc|gp|plc)$/;
const CORPORATE = /\b(inc|incorporated|ltd|limited|ltee|limitee|corp|corporation|company|co|llc|llp|lp|ulc|society|association|partnership)\b/;
const TRADING_AS = /\s*,?\s*(?:carrying on ?business(?: as| under)?|(?:currently )?operating (?:business )?as|doing business as|d\.?\s?b\.?\s?a\.?(?=\s)|o\/a(?=\s)|operating as)\s*:?\s*/i;

const simplify = (name: string) =>
  name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/['’.]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

/** "The Acme Foods Co. Ltd." and "ACME FOODS" both become "acme foods". */
export function normalizeEmployerName(name: string): string {
  let result = simplify(name).replace(/^the /, '');
  while (LEGAL_ENDINGS.test(result)) result = result.replace(LEGAL_ENDINGS, '');
  return result;
}

/**
 * Splits "Jane Doe carrying on business as Doe Painting". The person is left out when a trade
 * name is given, because the record is about the business.
 */
export function splitTradingName(published: string): { display: string; legal: string | null; names: string[] } {
  const text = published.replace(/\s+/g, ' ').replace(/ carrying on business previously .*/i, '').trim();
  const [owner, ...rest] = text.split(TRADING_AS).map((part) => part.trim()).filter(Boolean);
  const trade = rest.join(' ');
  if (!owner) return { display: text, legal: null, names: [text] };
  if (!trade) return { display: owner, legal: null, names: [owner] };
  return CORPORATE.test(simplify(owner)) || /\d{4,}/.test(owner)
    ? { display: trade, legal: owner, names: [trade, owner] }
    : { display: trade, legal: null, names: [trade] };
}

export function matchNames(names: (string | null | undefined)[]): string[] {
  return [...new Set(names.map((n) => normalizeEmployerName(n ?? '')).filter((n) => n.length > 1))];
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

export function htmlToText(value: string): string {
  return value
    .replace(/<[^>]*>/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&([a-z]+);/gi, (all, name) => ENTITIES[name.toLowerCase()] ?? all)
    .replace(/\s+/g, ' ')
    .trim();
}

/** Some owners work from home, so only the town is kept. */
export function townFromFederalAddress(address: string): string | null {
  // "PO Box", "RR 2" and "NW" also look like a province code, so only real ones count
  const pattern = new RegExp(`([^,]+),\\s*(${Object.keys(PROVINCES).join('|')})\\b`);
  const match = address.split(/<br\s*\/?>/i).map((line) => htmlToText(line).match(pattern)).find(Boolean);
  if (!match) return null;
  // A number means the street is on the same line, so only the last word is kept
  const town = match[1].trim();
  return `${/\d/.test(town) && !/^\d+ Mile House$/.test(town) ? town.split(' ').pop() : town}, ${match[2]}`;
}

/** BC publishes the street and town in one line, so only a town on this list is ever shown. */
const BC_TOWNS = `
  100 Mile House; Abbotsford; Agassiz; Aldergrove; Anmore; Armstrong; Ashcroft; Beaverdell; Bella Coola;
  Bonnington; Bowen Island; Burnaby; Burns Lake; Cache Creek; Campbell River; Castlegar; Central Saanich;
  Chase; Chemainus; Chetwynd; Chilliwack; Clearwater; Cobble Hill; Coldstream; Colwood; Comox; Coombs;
  Coquitlam; Courtenay; Cranbrook; Creston; Cumberland; Dawson Creek; Dease Lake; Delta; Duncan; Enderby;
  Esquimalt; Fernie; Fort Nelson; Fort St. John; Fort St John; Gabriola Island; Gibsons; Gold Bridge; Gold
  River; Golden; Grand Forks; Greenville; Greenwood; Harrison Hot Springs; Hazelton; Hope; Houston; Hudson's
  Hope; Invermere; Kaleden; Kamloops; Kelowna; Keremeos; Kimberley; Kitimat; Ladysmith; Lake Country;
  Langford; Langley; Lantzville; Lillooet; Lumby; Mackenzie; Madeira Park; Maple Ridge; Merritt; Mission;
  Nanaimo; Nelson; New Westminster; North Saanich; North Vancouver; Okanagan Falls; Oliver; Osoyoos;
  Parksville; Peachland; Pemberton; Pender Island; Penticton; Pitt Meadows; Port Alberni; Port Alice; Port
  Coquitlam; Port Hardy; Port Moody; Powell River; Prince George; Prince Rupert; Princeton; Qualicum Beach;
  Quesnel; Quilchena; Radium Hot Springs; Revelstoke; Richmond; Roberts Creek; Rossland; Saanich; Salmon Arm;
  Salt Spring Island; Sechelt; Shawnigan Lake; Sicamous; Sidney; Skookumchuck; Smithers; Sooke; Squamish;
  Summerland; Surrey; Terrace; Tofino; Trail; Tumbler Ridge; Ucluelet; Valemount; Vancouver; Vanderhoof;
  Vavenby; Vernon; Victoria; Wells; West Kelowna; West Vancouver; Westbank; Westwold; Whistler; White Rock;
  Williams Lake; Winfield
`.split(';').map((town) => town.replace(/\s+/g, ' ').trim()).sort((a, b) => b.length - a.length);

export function townFromBcAddress(address: string): string | null {
  const text = htmlToText(address)
    .replace(/[\s,]*(?:\bB\.?C\.?)?[\s,]*$/i, '')
    .replace(/\bTownship of Langley$|\bLangley (?:Township|Twp)$/i, 'Langley')
    .toLowerCase();
  const town = BC_TOWNS.find((name) => text === name.toLowerCase() || text.endsWith(` ${name.toLowerCase()}`));
  return town ? `${town}, BC` : null;
}

export interface FederalEntry {
  bn_operating: string;
  bn_legal: string;
  bn_address_en: string;
  reason: string;
  date: string;
  penalty_en: string;
  status_en: string;
}

/** Reads the numbered reasons under the federal table. */
export function parseFederalReasons(page: string): Map<string, string> {
  const reasons = new Map<string, string>();
  for (const part of page.split(/<li[^>]*\bid="list(?=\d)/).slice(1)) {
    const number = part.match(/^\d+/)![0];
    const text = htmlToText(part.slice(part.indexOf('>') + 1).split(/Provision/)[0]);
    reasons.set(number, text.replace(/any of the following:.*$/, 'abuse or reprisal.'));
  }
  return reasons;
}

export function federalRecord(entry: FederalEntry, reasons: Map<string, string>): PublicRecordInsert {
  const operating = splitTradingName(htmlToText(entry.bn_operating));
  const legal = splitTradingName(htmlToText(entry.bn_legal));
  const numbers = [...entry.reason.matchAll(/#list(\d+)/g)].map((m) => m[1]);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(entry.date) ? entry.date : null;
  const display = operating.display || legal.display;
  return {
    source: 'ircc',
    source_key: [simplify(entry.bn_legal), simplify(entry.bn_operating), entry.date, numbers.join('.')].join('|'),
    employer_name: display,
    legal_name: legal.display && legal.display !== display ? legal.display : null,
    match_names: matchNames([...operating.names, ...legal.names]),
    address: townFromFederalAddress(entry.bn_address_en),
    violations: numbers.map((n) => reasons.get(n) ?? `Reason ${n}`),
    penalty: htmlToText(entry.penalty_en).replace(/ and an? N\/A ban/i, '') || null,
    decision_date: date,
    status: htmlToText(entry.status_en).replace(/\s*-\s*/, ': ') || null,
  };
}

/** Columns: employer, address, law, section, penalty, date issued (dd/mm/yyyy). */
export function parseBcRows(page: string): string[][] {
  return [...page.matchAll(/<tr class="dataRow[\s\S]*?<\/tr>/g)].map(([row]) =>
    [...row.matchAll(/<td class="dataCell[^>]*>([\s\S]*?)<\/td>/g)].map((cell) => htmlToText(cell[1]))
  );
}

const BC_LAWS: Record<string, string> = {
  ESA: 'Employment Standards Act',
  ESR: 'Employment Standards Regulation',
  TFWPA: 'Temporary Foreign Worker Protection Act',
  TFWPR: 'Temporary Foreign Worker Protection Regulation',
};

export function bcRecord([employer, address, law, section, penalty, issued]: string[]): PublicRecordInsert {
  const name = splitTradingName(employer);
  const [day, month, year] = issued.split('/');
  const lawName = BC_LAWS[law] ?? law;
  return {
    source: 'bc_esb',
    source_key: [simplify(employer), simplify(address), law, simplify(section), issued].join('|'),
    employer_name: name.display,
    legal_name: name.legal,
    match_names: matchNames(name.names),
    address: townFromBcAddress(address),
    violations: [`${section.replace(/^Section (\S+) /, '')} (${lawName}, section ${section.match(/^Section (\S+)/)?.[1] ?? '?'})`],
    penalty: penalty.replace(/\.00$/, '') || null,
    decision_date: year ? `${year}-${month}-${day}` : null,
    status: null,
  };
}
