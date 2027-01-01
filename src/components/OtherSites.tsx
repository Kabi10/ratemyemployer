const SITES = [
  ['Glassdoor', 'https://www.glassdoor.ca/Search/results.htm?keyword='],
  ['Indeed', 'https://ca.indeed.com/companies/search?q='],
  ['Google Maps', 'https://www.google.com/maps/search/?api=1&query='],
  ['Reddit', 'https://www.reddit.com/search/?q='],
] as const;

/** Links only. Those sites do not allow their reviews to be copied here. */
export function OtherSites({ name }: { name: string }) {
  return (
    <section className="mt-10">
      <h2>Look on other sites</h2>
      <p className="hint mt-1">Each opens a search for “{name}” on that site. We do not check what is there, and Google reviews are mostly from customers.</p>
      <p className="mt-3 flex flex-wrap gap-3">
        {SITES.map(([site, url]) => (
          <a key={site} href={url + encodeURIComponent(name)} target="_blank" rel="noopener noreferrer nofollow" className="btn-plain">{site}</a>
        ))}
      </p>
    </section>
  );
}
