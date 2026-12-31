import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Terms' };

export default function TermsPage() {
  return (
    <div className="prose-plain">
      <h1>Terms</h1>
      <p className="hint">Last changed December 31, 2026</p>
      <h2>Your reviews</h2>
      <p>You must be 16 or older to write a review. It must be about your own experience, and true as far as you know. You are responsible for what you write. You keep the rights to it, and you allow us to show it on this site until you delete it.</p>
      <h2>What we may do</h2>
      <p>We may reject or remove reviews and close accounts that break the <Link href="/about" className="link">rules</Link> or the law. We do not have to publish a review.</p>
      <h2>What you read here</h2>
      <p>Reviews are the opinions of their authors, not ours. Government penalties are copied from official lists and can be out of date or matched to the wrong business of the same name. Check the official source before you act on them. This site is not legal advice.</p>
      <h2>Our responsibility</h2>
      <p>The site is offered as it is, without guarantees. As far as the law allows, we are not responsible for losses that come from using it.</p>
      <h2>Questions and complaints</h2>
      <p><Link href="/report" className="link">Send a report</Link> and leave your email if you want an answer.</p>
    </div>
  );
}
