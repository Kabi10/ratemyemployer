import { z } from 'zod';

/** Everything about a review that the public may see. The author is never included. */
export const REVIEW_COLUMNS =
  'id, company_id, rating, title, pros, cons, content, position, employment_status, is_current_employee, recommend, status, created_at';

export const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Intern'] as const;

export const INDUSTRIES = [
  'Agriculture', 'Construction', 'Education', 'Finance', 'Government', 'Healthcare', 'Hospitality',
  'Manufacturing', 'Non-profit', 'Retail', 'Services', 'Technology', 'Transportation', 'Other',
] as const;

export interface PublicReview {
  id: number;
  company_id: number;
  rating: number;
  title: string;
  pros: string | null;
  cons: string | null;
  content: string | null;
  position: string | null;
  employment_status: string | null;
  is_current_employee: boolean;
  recommend: boolean | null;
  status: string;
  created_at: string;
}

const text = (label: string, min: number, max: number) =>
  z.string().trim()
    .min(min, `${label} needs at least ${min} characters`)
    .max(max, `${label} can have at most ${max} characters`);

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Choose a rating from 1 to 5').max(5),
  title: text('The title', 5, 100),
  position: text('Your job title', 2, 100),
  employment_status: z.enum(EMPLOYMENT_TYPES),
  is_current_employee: z.boolean(),
  recommend: z.boolean(),
  pros: text('What was good', 10, 2000),
  cons: text('What was bad', 10, 2000),
});
export type ReviewInput = z.infer<typeof reviewSchema>;

export const companySchema = z.object({
  name: text('The company name', 2, 100),
  industry: z.enum(INDUSTRIES),
  location: text('The location', 2, 100),
  website: z.string().trim()
    .transform((v) => (v && !/^https?:\/\//i.test(v) ? `https://${v}` : v))
    .pipe(z.union([z.literal(''), z.string().url('Enter a full web address, such as example.com').max(255)]))
    .transform((v) => v || null),
});
export type CompanyInput = z.infer<typeof companySchema>;

export const fieldErrors = (error: z.ZodError): Record<string, string> =>
  Object.fromEntries(error.issues.map((issue) => [String(issue.path[0]), issue.message]).reverse());
