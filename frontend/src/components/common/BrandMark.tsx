export function BrandMark({ size = 30 }: { size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: Math.max(7, Math.round(size * 0.26)),
        backgroundColor: 'var(--ink-primary)',
        color: 'var(--ink-inverse)',
      }}
      className="flex items-center justify-center shrink-0 select-none"
      aria-label="Super Employee"
    >
      <svg
        width={Math.round(size * 0.56)}
        height={Math.round(size * 0.56)}
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="2.5" y="2.5" width="6.5" height="6.5" rx="1.4" fill="currentColor" />
        <rect x="11" y="2.5" width="6.5" height="6.5" rx="1.4" fill="currentColor" opacity="0.38" />
        <rect x="2.5" y="11" width="6.5" height="6.5" rx="1.4" fill="currentColor" opacity="0.38" />
        <rect x="11" y="11" width="6.5" height="6.5" rx="1.4" fill="currentColor" />
      </svg>
    </div>
  );
}
