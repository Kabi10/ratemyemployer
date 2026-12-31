import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'About' };

export default function AboutPage() {
  return (
    <div className="prose-plain">
      <h1>About</h1>
      <p>Rate My Employer helps you find out what a job is like before you take it. It shows two different things, and keeps them apart.</p>
      <h2>Reviews</h2>
      <p>People who worked somewhere write about it here. Reviews are their opinions and experiences. We do not verify where they worked, and we never copy reviews from other sites or write them ourselves.</p>
      <h2>Government penalties</h2>
      <p>These come from official lists published by the Government of Canada and BC Employment Standards. We copy the employer, city, reason, penalty and date, and link to the source. When an entry is removed from the official list, it goes from here the next time we copy it.</p>
      <h2>Rules for reviews</h2>
      <ul>
        <li>Write only about a place where you have worked.</li>
        <li>Say what happened to you, truthfully.</li>
        <li>Do not name or describe individual people.</li>
        <li>Do not share confidential information.</li>
        <li>No threats, hate or advertising.</li>
        <li>Do not review your own business.</li>
      </ul>
      <h2>How moderation works</h2>
      <p>A person reads every review before it is published. Rejected reviews show the reason to their author. An edited review is read again.</p>
      <p>If a review about your business is false or breaks these rules, <Link href="/report" className="link">report it</Link> and explain why.</p>
    </div>
  );
}
