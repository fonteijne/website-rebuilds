import type { FollowUp } from '../../content/types';
import { focusLog, logAnchor } from '../../lib/logFocus';

const kindLabel: Record<FollowUp['kind'], string> = {
  beantwoord: 'Beantwoord in',
  deels: 'Deels beantwoord in',
  vervangen: 'Vervangen door',
};

const kindTone: Record<FollowUp['kind'], string> = {
  beantwoord: 'bg-ok-soft text-ok',
  deels: 'bg-prop-soft text-prop',
  vervangen: 'bg-later-soft text-later',
};

export default function FollowUpLink({ f, className = '' }: { f: FollowUp; className?: string }) {
  return (
    <p className={`text-[0.875rem] ${className}`}>
      <a
        href={`#${logAnchor(f.ref)}`}
        onClick={(e) => {
          e.preventDefault();
          focusLog(f.ref);
        }}
        className={`mr-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.75rem] font-semibold whitespace-nowrap underline-offset-2 hover:underline ${kindTone[f.kind]}`}
      >
        {kindLabel[f.kind]} #{f.ref} <span aria-hidden="true">→</span>
      </a>
      <span className="text-ink-2">{f.note}</span>
    </p>
  );
}
