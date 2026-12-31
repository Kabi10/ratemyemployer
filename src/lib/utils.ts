export const formatDate = (value: string | null): string =>
  value
    ? new Date(value.length === 10 ? `${value}T12:00:00Z` : value).toLocaleDateString('en-CA', {
        year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Vancouver',
      })
    : 'Date not published';

export const plural = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString('en-CA')} ${count === 1 ? one : many}`;

export const pageNumber = (value: string | undefined) => Math.min(Math.max(Number.parseInt(value ?? '1', 10) || 1, 1), 1000);

/** Text typed by a visitor, made safe to put in a database "contains" filter. */
export const searchPattern = (value: string) =>
  `%${value.trim().slice(0, 80).replace(/[\\%_]/g, (c) => `\\${c}`).replace(/[,()"]/g, ' ')}%`;

/** Only paths on this site are allowed after signing in. */
export const safePath = (value: string | null | undefined) =>
  value && /^\/(?![/\\])/.test(value) ? value : '/account';
