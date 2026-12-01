import { ArrowLeft } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';

export function ReturnBanner() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const returnTo = searchParams.get('returnTo');

  if (!returnTo) return null;

  return (
    <div
      style={{
        backgroundColor: 'var(--bg-subtle)',
        borderColor: 'var(--border-subtle)',
        color: 'var(--ink-secondary)',
      }}
      className="flex items-center justify-between border-b px-5 py-2 text-xs"
    >
      <div className="flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--accent-primary)' }} />
        <span>已通过引用定位至站内出处</span>
      </div>
      <button
        type="button"
        onClick={() => navigate(decodeURIComponent(returnTo))}
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--border-default)',
          color: 'var(--ink-primary)',
        }}
        className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-[var(--bg-hover)] cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        返回会话
      </button>
    </div>
  );
}
