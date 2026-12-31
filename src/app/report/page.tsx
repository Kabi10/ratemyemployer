import type { Metadata } from 'next';
import { ReportForm } from '@/components/ReportForm';

export const metadata: Metadata = { title: 'Report a problem' };
const ABOUT = {
  review: 'You are reporting a review. Say which part is false, or breaks the rules, and why.',
  company: 'You are reporting a company page. Say what should change.',
  record: 'You are reporting a government penalty. If the official list itself is wrong, only the government can correct it; we copy it again after they do.',
  other: 'Use this for mistakes, unfair reviews, privacy requests or anything else.',
};

export default async function ReportPage(props: { searchParams: Promise<{ about?: string; id?: string }> }) {
  const searchParams = await props.searchParams;
  const about = searchParams.about && searchParams.about in ABOUT ? (searchParams.about as keyof typeof ABOUT) : 'other';
  const id = /^\d{1,15}$/.test(searchParams.id ?? '') ? Number(searchParams.id) : null;
  return (
    <>
      <h1>Report a problem</h1>
      <p className="mb-8 mt-3 max-w-prose">{ABOUT[about]}</p>
      <ReportForm about={about} targetId={id} />
    </>
  );
}
