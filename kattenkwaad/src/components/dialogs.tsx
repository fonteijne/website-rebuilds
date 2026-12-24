import { CONTROLS, RULES } from '../content.ts';
import { isApple } from '../lib/pwa.ts';
import { canVibrate } from '../lib/sound.ts';
import { update, useStore, type Settings } from '../lib/store.ts';
import { Dialog } from './Dialog.tsx';

export type DialogName = 'rules' | 'settings' | 'install';

function Rules({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="Zo werkt het" onClose={onClose}>
      <ul className="space-y-2">
        {RULES.map((rule) => <li key={rule} className="paw-item">{rule}</li>)}
      </ul>
      <h3 className="mt-5 mb-2 font-bold">Bediening</h3>
      <ul className="space-y-2">
        {CONTROLS.map((line) => <li key={line} className="paw-item">{line}</li>)}
      </ul>
      <p className="mt-5">Elk level heeft precies één oplossing. Gokken hoeft nooit.</p>
      <p className="mt-3">Met elk level verdien je brokjes. Is de bak vol, dan komt er een kat langs voor je album.</p>
    </Dialog>
  );
}

const OPTIONS: { key: keyof Settings; label: string; help: string }[] = [
  { key: 'sound', label: 'Geluid', help: 'Miauwtjes en deuntjes. Je eigen muziek speelt gewoon door.' },
  { key: 'autoCross', label: 'Automatische kruisjes', help: 'Zet je een kat neer, dan worden de vakjes die daardoor afvallen vanzelf gemarkeerd.' },
  { key: 'patterns', label: 'Patronen in de kleuren', help: 'Handig als je kleuren lastig uit elkaar houdt.' },
  { key: 'clock', label: 'Klok tonen', help: 'Laat zien hoelang je bezig bent.' },
  ...(canVibrate ? [{ key: 'vibrate' as const, label: 'Trillen', help: 'Een tikje bij elke kat.' }] : []),
];

function SettingsDialog({ onClose }: { onClose: () => void }) {
  const settings = useStore((store) => store.settings);
  return (
    <Dialog title="Instellingen" onClose={onClose}>
      <div className="space-y-4">
        {OPTIONS.map(({ key, label, help }) => (
          <label key={key} className="flex cursor-pointer items-start justify-between gap-4">
            <span>
              <span className="block font-bold">{label}</span>
              <span className="block text-sm" id={`help-${key}`}>{help}</span>
            </span>
            <input
              type="checkbox"
              role="switch"
              className="switch"
              aria-label={label}
              aria-describedby={`help-${key}`}
              checked={settings[key]}
              onChange={(event) => {
                const { checked } = event.target;
                update((store) => ({ settings: { ...store.settings, [key]: checked } }));
              }}
            />
          </label>
        ))}
      </div>
    </Dialog>
  );
}

function Install({ onClose }: { onClose: () => void }) {
  return (
    <Dialog title="Op je beginscherm" onClose={onClose}>
      <ol className="list-decimal space-y-2 pl-5">
        {isApple ? (
          <>
            <li>Tik op de deelknop van je browser: het vierkantje met de pijl omhoog.</li>
            <li>Kies <strong>Zet op beginscherm</strong>. Zie je het niet, scrol dan omlaag.</li>
            <li>Tik op <strong>Voeg toe</strong>.</li>
          </>
        ) : (
          <>
            <li>Open het menu van je browser.</li>
            <li>Kies <strong>App installeren</strong> of <strong>Toevoegen aan startscherm</strong>.</li>
          </>
        )}
      </ol>
      {isApple && (
        <p className="mt-4 rounded-xl bg-paper-deep p-3 text-sm">
          Doe dit het liefst voordat je begint: de app op je beginscherm bewaart je voortgang apart van Safari.
        </p>
      )}
    </Dialog>
  );
}

export function Dialogs({ open, onClose }: { open: DialogName | null; onClose: () => void }) {
  if (open === 'rules') return <Rules onClose={onClose} />;
  if (open === 'settings') return <SettingsDialog onClose={onClose} />;
  if (open === 'install') return <Install onClose={onClose} />;
  return null;
}
