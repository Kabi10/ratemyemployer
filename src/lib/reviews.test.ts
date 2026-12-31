import { describe, expect, it } from 'vitest';
import { companySchema, fieldErrors, reviewSchema } from './reviews';
import { safePath, searchPattern } from './utils';

const review = {
  rating: 4, title: 'Fair place', position: 'Clerk', employment_status: 'Full-time',
  is_current_employee: false, recommend: true, pros: 'Friendly people', cons: 'Low starting pay',
};

describe('reviews', () => {
  it('accepts a complete review', () => expect(reviewSchema.safeParse(review).success).toBe(true));
  it('says which fields are wrong', () => {
    const result = reviewSchema.safeParse({ ...review, rating: 0, pros: 'ok' });
    expect(Object.keys(fieldErrors(result.error!)).sort()).toEqual(['pros', 'rating']);
  });
  it('drops fields a visitor must not set', () => {
    expect(reviewSchema.parse({ ...review, status: 'approved', user_id: 'x' })).not.toHaveProperty('status');
  });
});

describe('companies', () => {
  const company = { name: 'Acme', industry: 'Retail', location: 'Burnaby' };
  it('completes a web address', () => expect(companySchema.parse({ ...company, website: 'acme.ca' }).website).toBe('https://acme.ca'));
  it('allows no website', () => expect(companySchema.parse({ ...company, website: '' }).website).toBeNull());
  it('refuses script links', () => {
    expect(companySchema.parse({ ...company, website: 'https://acme.ca' }).website).toMatch(/^https:/);
    expect(companySchema.safeParse({ ...company, website: 'javascript:alert(1)' }).data?.website ?? '').not.toMatch(/^javascript/);
  });
});

it('only returns to paths on this site after signing in', () => {
  expect(safePath('/companies/3/review')).toBe('/companies/3/review');
  for (const bad of ['//evil.com', '/\\evil.com', 'https://evil.com', '', null]) expect(safePath(bad)).toBe('/account');
});

it('treats search wildcards as ordinary text', () => expect(searchPattern('100%_a')).toBe('%100\\%\\_a%'));
