import Link from 'next/link';

export default function NotFound() {
  return (
    <>
      <h1>This page does not exist</h1>
      <p className="mt-4">It may have been removed. <Link href="/companies" className="link">Search for a company</Link>.</p>
    </>
  );
}
