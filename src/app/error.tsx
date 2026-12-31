'use client';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <>
      <h1>This page could not load</h1>
      <p className="mb-6 mt-4">The reviews database did not answer. Wait a moment, then try again.</p>
      <button type="button" onClick={reset} className="btn">Try again</button>
    </>
  );
}
