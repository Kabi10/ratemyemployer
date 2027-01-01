import { describe, expect, it } from 'vitest';
import {
  bcRecord, federalRecord, matchNames, normalizeEmployerName, parseBcRows, parseFederalReasons,
  splitTradingName, townFromBcAddress, townFromFederalAddress,
} from './publicRecords';

describe('matching employer names', () => {
  it('ignores case, accents, punctuation and legal endings', () => {
    for (const name of ['The Acme Foods Co. Ltd.', 'ACME FOODS INC', 'Acmé Foods, Limited']) {
      expect(normalizeEmployerName(name)).toBe('acme foods');
    }
    expect(normalizeEmployerName('A&W')).toBe('a and w');
    expect(normalizeEmployerName("Tim's Place")).toBe('tims place');
  });

  it('keeps different businesses apart', () => {
    expect(normalizeEmployerName('Acme Foods')).not.toBe(normalizeEmployerName('Acme Farms'));
  });

  it('never matches on an empty name', () => {
    expect(matchNames(['', null, 'Ltd.', '!!!'])).not.toContain('');
  });
});

describe('trading names', () => {
  it('drops a person when there is a trade name', () => {
    expect(splitTradingName('Jane Q Doe carrying on business as Doe Painting'))
      .toEqual({ display: 'Doe Painting', legal: null, names: ['Doe Painting'] });
  });
  it('keeps a company behind the trade name, even with the BC typo', () => {
    expect(splitTradingName('Tiku Design Inc. carrying onbusiness as TD Studio'))
      .toEqual({ display: 'TD Studio', legal: 'Tiku Design Inc.', names: ['TD Studio', 'Tiku Design Inc.'] });
    expect(splitTradingName('J Singh Enterprises Ltd. carrying on business previously as Husky and currently as Chevron').display).toBe('J Singh Enterprises Ltd.');
    expect(splitTradingName('Agaris Ltd. currently operating business as Root Farm').display).toBe('Root Farm');
    expect(splitTradingName('1234567 B.C. Ltd. dba Corner Cafe').display).toBe('Corner Cafe');
  });
  it('leaves ordinary names alone', () => {
    expect(splitTradingName('Obado Books Ltd').display).toBe('Obado Books Ltd');
  });
});

describe('addresses are cut down to the town', () => {
  it('reads federal addresses', () => {
    expect(townFromFederalAddress('4-150 Nipissing Road<br>Milton, ON<br>L9T 1R5')).toBe('Milton, ON');
    expect(townFromFederalAddress('Unknown')).toBeNull();
  });
  it('does not take a post box or rural route for a province', () => {
    expect(townFromFederalAddress('25 Loring Drive, PO Box 9<br>Happy Valley, NL A0P 1E0')).toBe('Happy Valley, NL');
    expect(townFromFederalAddress('496 Carleton Road, RR 2')).toBeNull();
    expect(townFromFederalAddress('82 Signet Dr. Toronto, ON')).toBe('Toronto, ON');
    expect(townFromFederalAddress('70 Mile House, BC')).toBe('70 Mile House, BC');
  });
  it('reads BC addresses and never shows a street', () => {
    expect(townFromBcAddress('Bsmt, 8985 Monroe Avenue Burnaby')).toBe('Burnaby, BC');
    expect(townFromBcAddress('Joyce Avenue Powell River')).toBe('Powell River, BC');
    expect(townFromBcAddress('Park Royal South West Vancouver')).toBe('West Vancouver, BC');
    expect(townFromBcAddress('1 Fraser Hwy Langley Twp')).toBe('Langley, BC');
    expect(townFromBcAddress('12 Some Trail NW Edmonton')).toBeNull();
    expect(townFromBcAddress('123 Something Odd')).toBeNull();
  });
});

it('reads a federal entry', () => {
  const reasons = parseFederalReasons('<ol><li id="list5">Did not come. Provision: 1</li><li id="list6">Didn&#39;t give documents.  Provision: 2</li></ol>');
  const record = federalRecord({
    bn_operating: 'Akawe', bn_legal: 'Akawe Technologies Inc.', bn_address_en: '1 St<br>Saskatoon, SK',
    reason: "<a href='#list6'>6</a>", date: '2026-12-23', penalty_en: '$10,000 and a N/A ban',
    status_en: '<strong>Ineligible - unpaid monetary penalty</strong>',
  }, reasons);
  expect(record).toMatchObject({
    employer_name: 'Akawe', legal_name: 'Akawe Technologies Inc.', address: 'Saskatoon, SK',
    violations: ["Didn't give documents."], penalty: '$10,000', decision_date: '2026-12-23',
    status: 'Ineligible: unpaid monetary penalty', match_names: ['akawe', 'akawe technologies'],
  });
});

it('reads a BC row', () => {
  const cells = ['A &amp; B Ltd.', '1 Main Street Surrey', 'ESA', 'Section 17 Paydays', '$500.00', '16/12/2026'];
  const [row] = parseBcRows(`<tr class="dataRow even">${cells.map((c) => `<td class="dataCell x" id="a">${c}</td>`).join('')}</tr>`);
  expect(bcRecord(row)).toMatchObject({
    employer_name: 'A & B Ltd.', address: 'Surrey, BC', penalty: '$500', decision_date: '2026-12-16',
    violations: ['Paydays (Employment Standards Act, section 17)'],
  });
});
