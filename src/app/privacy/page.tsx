import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Privacy' };

export default function PrivacyPage() {
  return (
    <div className="prose-plain">
      <h1>Privacy</h1>
      <p className="hint">Last changed December 31, 2026</p>
      <h2>What we store</h2>
      <ul>
        <li>Your email address and an encrypted password, when you create an account.</li>
        <li>Your reviews, and which account wrote each one.</li>
        <li>Reports you send, and your email if you add it.</li>
      </ul>
      <h2>Who can see it</h2>
      <p>Published reviews are public. The site never shows who wrote one, to visitors, employers or moderators. The site owner can see it in the database. We would only hand it over if the law required it.</p>
      <p>Details in your review can still give you away, such as a rare job title or a date. Leave them out if that worries you.</p>
      <h2>Services we use</h2>
      <p>Supabase stores the data and handles sign-in. Vercel hosts the site and sees ordinary connection details, such as your IP address. We do not use advertising or tracking.</p>
      <h2>Cookies</h2>
      <p>One set of cookies keeps you signed in. There are no others.</p>
      <h2>Deleting your data</h2>
      <p>You can delete a review at any time under My reviews. To delete your account, <Link href="/report" className="link">send a request</Link> with the email you signed up with.</p>
    </div>
  );
}
