import type { ItemStatus } from '../../content/types';
import { statusMeta } from '../../content/meta';

const styles: Record<ItemStatus, string> = {
  besloten: 'bg-ok-soft text-ok',
  voorstel: 'bg-prop-soft text-prop',
  idee: 'bg-idea-soft text-idea',
  open: 'bg-transparent text-ink-2 border border-dashed border-ink-3',
  later: 'bg-later-soft text-later',
};

const dots: Record<ItemStatus, string> = {
  besloten: 'bg-ok',
  voorstel: 'bg-prop',
  idee: 'bg-idea',
  open: 'border border-dashed border-ink-2 bg-transparent',
  later: 'bg-later',
};

export function StatusDot({ status, className = '' }: { status: ItemStatus; className?: string }) {
  return <span aria-hidden="true" data-dot={status} className={`inline-block size-2.5 shrink-0 rounded-full ${dots[status]} ${className}`} />;
}

export default function StatusChip({
  status,
  label,
  className = '',
}: {
  status: ItemStatus;
  label?: string;
  className?: string;
}) {
  const meta = statusMeta[status];
  return (
    <span
      title={meta.hint}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.75rem] font-semibold leading-none whitespace-nowrap ${styles[status]} ${className}`}
    >
      <StatusDot status={status} className={status === 'open' ? '' : 'opacity-80'} />
      {label ?? meta.short}
    </span>
  );
}
