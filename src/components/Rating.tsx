/** Five segments of safety tape, filled to the score. */
export function Rating({ value, size = 'md' }: { value: number; size?: 'md' | 'lg' }) {
  const box = size === 'lg' ? 'h-5 w-9' : 'h-3 w-6';
  return (
    <span role="img" aria-label={`${value.toFixed(value % 1 ? 1 : 0)} out of 5`} className="inline-flex gap-[3px]">
      {[1, 2, 3, 4, 5].map((step) => {
        const fill = Math.max(0, Math.min(1, value - step + 1)) * 100;
        return (
          <span
            key={step}
            className={`${box} border border-ink`}
            style={{ background: `linear-gradient(90deg, #FFD60A ${fill}%, #fff ${fill}%)` }}
          />
        );
      })}
    </span>
  );
}
