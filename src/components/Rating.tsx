const STAR = 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.2L5.8 21 7 14.2 2 9.3l6.9-1z';

/** Five stars, filled to the score. */
export function Rating({ value, size = 'md' }: { value: number; size?: 'md' | 'lg' }) {
  const box = size === 'lg' ? 'h-7 w-7' : 'h-5 w-5';
  return (
    <span role="img" aria-label={`${value.toFixed(value % 1 ? 1 : 0)} out of 5`} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((step) => {
        const empty = 100 - Math.max(0, Math.min(1, value - step + 1)) * 100;
        return (
          <svg key={step} viewBox="0 0 24 24" className={`${box} text-amber-500 dark:text-amber-400`} strokeWidth="1.5" strokeLinejoin="round">
            <path d={STAR} fill="none" stroke="currentColor" />
            {empty < 100 && <path d={STAR} fill="currentColor" stroke="currentColor" style={{ clipPath: `inset(0 ${empty}% 0 0)` }} />}
          </svg>
        );
      })}
    </span>
  );
}
