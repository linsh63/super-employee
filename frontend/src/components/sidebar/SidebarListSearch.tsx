import { CloseBold, Search } from '@openai/apps-sdk-ui/components/Icon';

export function SidebarListSearch({
  label,
  searchLabel,
  placeholder,
  query,
  onChange,
}: {
  label: string;
  searchLabel: string;
  placeholder?: string;
  query: string | null;
  onChange: (query: string | null) => void;
}) {
  const buttonClass =
    'flex size-6 shrink-0 items-center justify-center rounded-md text-tertiary transition-colors hover:bg-[var(--se-row-hover)] hover:text-primary cursor-pointer';

  return (
    <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
      {query === null ? (
        <>
          <span className="text-[13px] font-medium text-tertiary">{label}</span>
          <button
            type="button"
            aria-label={searchLabel}
            title={searchLabel}
            onClick={() => onChange('')}
            className={buttonClass}
          >
            <Search className="size-[14px]" />
          </button>
        </>
      ) : (
        <>
          <Search className="size-[13px] shrink-0 text-tertiary" />
          <input
            autoFocus
            aria-label={searchLabel}
            value={query}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && !event.nativeEvent.isComposing) onChange(null);
            }}
            placeholder={placeholder ?? `Search ${label.toLowerCase()}s`}
            className="min-w-0 flex-1 bg-transparent text-[13px] text-primary outline-none placeholder:text-tertiary"
          />
          <button
            type="button"
            aria-label={`关闭${searchLabel}`}
            onClick={() => onChange(null)}
            className={buttonClass}
          >
            <CloseBold className="size-[12px]" />
          </button>
        </>
      )}
    </div>
  );
}
