import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Board } from './components/Board.tsx';
import {
  Bang,
  CheckIcon,
  CrossMark,
  GearIcon,
  HistoryIcon,
  NewIcon,
  SoundIcon,
} from './components/Icons.tsx';
import { Modal } from './components/Modal.tsx';
import { PointTile } from './components/PointTile.tsx';
import { SCORE_KEYS, ScorePanel, type Manual } from './components/ScorePanel.tsx';
import { COLORS, COLOR_FIRST, COLOR_LATER, COLOR_NAMES, LETTERS } from './lib/board.ts';
import {
  colComplete,
  colPoints,
  colorComplete,
  colorCount,
  colorPoints,
  confirmTurn,
  isFinished,
  isGame,
  newGame,
  passTurn,
  score,
  toggleAt,
  toggleCell,
  toggleJoker,
  undo,
  type Game,
  type Step,
} from './lib/game.ts';
import { playSound, type Sound } from './lib/sound.ts';
import { useStored } from './lib/storage.ts';
import { useWakeLock } from './lib/useWakeLock.ts';

interface Settings {
  autoScore: boolean;
  sound: boolean;
  wakeLock: boolean;
}
const defaultSettings = (): Settings => ({ autoScore: true, sound: true, wakeLock: true });
const isSettings = (v: unknown): v is Settings =>
  !!v &&
  typeof v === 'object' &&
  Object.keys(defaultSettings()).every((k) => typeof (v as Record<string, unknown>)[k] === 'boolean');

const emptyManual = (): Manual => ({ bonus: '', columns: '', jokers: '', stars: '', total: '' });
const isManual = (v: unknown): v is Manual =>
  !!v &&
  typeof v === 'object' &&
  SCORE_KEYS.every((k) => typeof (v as Record<string, unknown>)[k] === 'string');

const portraitQuery = window.matchMedia('(max-aspect-ratio: 1/1)');
const subscribePortrait = (cb: () => void) => {
  portraitQuery.addEventListener('change', cb);
  return () => portraitQuery.removeEventListener('change', cb);
};

/** Wat er door deze beurt vol raakte, als tekst om aan tafel om te roepen. */
function announce(before: Game, after: Game): string {
  const parts = [
    ...LETTERS.flatMap((letter, c) =>
      !colComplete(before, c) && colComplete(after, c)
        ? [`Kolom ${letter} is vol: +${colPoints(after, c)}`]
        : [],
    ),
    ...COLORS.flatMap((color, i) =>
      !colorComplete(before, i) && colorComplete(after, i)
        ? [`Alles ${COLOR_NAMES[color]}: +${colorPoints(after, i)}`]
        : [],
    ),
  ];
  return parts.join(' · ');
}

export function App() {
  const [game, setGame] = useStored('keer-op-keer:spel', newGame, isGame);
  const [settings, setSettings] = useStored('keer-op-keer:instellingen', defaultSettings, isSettings);
  const [manual, setManual] = useStored('keer-op-keer:eigen-score', emptyManual, isManual);
  const [dialog, setDialog] = useState<'settings' | 'new' | 'end' | null>(null);
  const [toast, setToast] = useState({ text: '', key: 0 });
  const [shake, setShake] = useState<{ cell: number; key: number } | null>(null);
  const portrait = useSyncExternalStore(subscribePortrait, () => portraitQuery.matches);
  const toastTimer = useRef(0);
  const lastPass = useRef(-Infinity);
  useWakeLock(settings.wakeLock);

  const sfx = (name: Sound) => settings.sound && playSound(name);
  const say = useCallback((text: string) => {
    clearTimeout(toastTimer.current);
    setToast((t) => ({ text, key: t.key + 1 }));
    toastTimer.current = window.setTimeout(() => setToast((t) => ({ ...t, text: '' })), 3200);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const apply = ({ game: next, error }: Step, sound: Sound) => {
    if (error) {
      say(error);
      sfx('error');
      return false;
    }
    setGame(next);
    sfx(sound);
    return true;
  };

  const onCell = (i: number) => {
    if (!apply(toggleCell(game, i), 'tap')) setShake((s) => ({ cell: i, key: (s?.key ?? 0) + 1 }));
  };

  const onConfirm = () => {
    const step = confirmTurn(game);
    const text = announce(game, step.game);
    if (!apply(step, text ? 'win' : 'confirm')) return;
    // De knop wordt nu uitgeschakeld; geef de focus terug aan het bord.
    document.querySelector<HTMLElement>('.cell[tabindex="0"]')?.focus({ preventScroll: true });
    if (text) say(text);
    if (isFinished(step.game)) setDialog('end');
  };

  const onPass = () => {
    const now = performance.now();
    if (now - lastPass.current < 500) return; // dubbeltik telt als één beurt
    if (!apply(passTurn(game), 'confirm')) return;
    lastPass.current = now;
    say('Gepast');
  };

  const claim = (key: 'colTaken' | 'colorTaken', i: number) => {
    setGame({ ...game, [key]: toggleAt(game[key], i) });
    sfx('tap');
  };

  const restart = () => {
    setGame(newGame());
    setManual(emptyManual());
    setDialog(null);
  };

  const picked = game.pending.length;
  const canUndo = game.history.length > 0 || picked > 0 || game.pendingJokers.length > 0;
  const set = (key: keyof Settings) => () => setSettings((s) => ({ ...s, [key]: !s[key] }));

  return (
    <main
      className="stage"
      onPointerDown={() => toast.text && setToast((t) => ({ ...t, text: '' }))}
    >
      <h1 className="sr-only">Keer op Keer scoreblad</h1>
      <div className="sheet">
        <Board
          game={game}
          portrait={portrait}
          shake={shake}
          onCell={onCell}
          onClaim={(c) => claim('colTaken', c)}
        />

        <section className="colors" aria-label="Kleurbonus">
          {COLORS.map((color, i) => (
            <div className="color-row" key={color}>
              <span
                className="count"
                role="img"
                aria-label={`${colorCount(game, i)} van 21 vakjes ${COLOR_NAMES[color]} afgestreept`}
              >
                {colorCount(game, i)}
              </span>
              <PointTile
                className="color-points"
                color={color}
                name={`Alles ${COLOR_NAMES[color]}`}
                first={COLOR_FIRST}
                later={COLOR_LATER}
                complete={colorComplete(game, i)}
                taken={game.colorTaken[i]}
                onToggle={() => claim('colorTaken', i)}
              />
            </div>
          ))}
        </section>

        <ScorePanel
          game={game}
          auto={settings.autoScore}
          manual={manual}
          onManual={(key, value) => setManual((m) => ({ ...m, [key]: value }))}
        />

        <section className="jokers" aria-labelledby="t-joker">
          <h2 id="t-joker">Joker</h2>
          <div className="joker-box">
            {game.jokers.map((used, i) => {
              const pending = game.pendingJokers.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  className={`joker ${used ? 'crossed' : ''} ${pending ? 'pending' : ''}`}
                  aria-pressed={used || pending}
                  aria-label={`Joker ${i + 1}${used ? ', gebruikt' : pending ? ', gekozen voor deze beurt' : ''}`}
                  onClick={() => apply(toggleJoker(game, i), 'tap')}
                >
                  <Bang />
                  {(used || pending) && <CrossMark />}
                </button>
              );
            })}
          </div>
        </section>

        <section className="progress" aria-labelledby="t-progress">
          <h2 id="t-progress">Voortgang</h2>
          <button
            type="button"
            className="tile"
            disabled={!canUndo}
            aria-label={`Beurten gespeeld: ${game.history.length}. Stap ongedaan maken`}
            onClick={() => {
              setGame(undo(game));
              sfx('undo');
            }}
          >
            <HistoryIcon />
            <span>{game.history.length}</span>
          </button>
        </section>

        <section className="turns" aria-labelledby="t-turns">
          <h2 id="t-turns">Beurten</h2>
          <div>
            {game.openings.map((done, i) => (
              <button
                key={i}
                type="button"
                className={`tile ${done ? 'crossed' : ''}`}
                aria-pressed={done}
                aria-label={`Openingsworp ${i + 1}, vrije keuze uit alle dobbelstenen`}
                onClick={() => {
                  setGame({ ...game, openings: toggleAt(game.openings, i) });
                  sfx('tap');
                }}
              >
                {i + 1}
                {done && <CrossMark />}
              </button>
            ))}
          </div>
        </section>

        <div className="tools">
          <button type="button" className="tile" aria-label="Instellingen en uitleg" onClick={() => setDialog('settings')}>
            <GearIcon />
          </button>
          <button type="button" className="tile" aria-label="Nieuw spel" onClick={() => setDialog('new')}>
            <NewIcon />
          </button>
          <button
            type="button"
            className="tile"
            aria-label="Geluid"
            aria-pressed={settings.sound}
            onClick={() => {
              if (!settings.sound) playSound('tap');
              set('sound')();
            }}
          >
            <SoundIcon on={settings.sound} />
          </button>
          <button
            type="button"
            className="tile pass"
            aria-label="Pas deze beurt"
            disabled={picked > 0 || isFinished(game)}
            onClick={onPass}
          >
            Pas
          </button>
        </div>

        <button
          type="button"
          className="confirm"
          disabled={!picked}
          aria-label={`Streep ${picked} ${picked === 1 ? 'vakje' : 'vakjes'} af`}
          onClick={onConfirm}
        >
          <CheckIcon />
          <span>{picked}</span>
        </button>

        <div className="toast" role="status">
          {toast.text && <span key={toast.key}>{toast.text}</span>}
        </div>
      </div>

      {dialog === 'settings' && (
        <Modal title="Instellingen" onClose={() => setDialog(null)}>
          {(
            [
              ['autoScore', 'Score automatisch berekenen', 'Uit: vul de scorevakken zelf in.'],
              ['sound', 'Geluid', ''],
              ['wakeLock', 'Scherm aan houden', 'Zolang het scoreblad open is.'],
            ] as const
          ).map(([key, label, hint]) => (
            <label className="setting" key={key}>
              <span>
                {label}
                {hint && <small>{hint}</small>}
              </span>
              <input type="checkbox" role="switch" checked={settings[key]} onChange={set(key)} />
            </label>
          ))}
          <h3>Zo werkt het</h3>
          <ul>
            <li>Tik 1 tot 5 aansluitende vakjes van één kleur aan en bevestig met de groene knop.</li>
            <li>Begin in kolom H, of naast een vakje dat al is afgestreept. Diagonaal telt niet.</li>
            <li>Joker gebruikt? Tik per jokersteen een uitroepteken aan vóór je bevestigt. Een getaljoker is 1 tot 5.</li>
            <li>Is een medespeler eerder klaar met een kolom of kleur? Tik dan op de hoge waarde om die door te strepen.</li>
            <li>In de eerste 3 worpen kiest iedereen uit alle dobbelstenen. Elke bevestigde of gepaste beurt streept er een af.</li>
            <li>Tik op Voortgang om een stap terug te gaan.</li>
            <li>Het spel eindigt na de worp waarin iemand een tweede kleur vol heeft.</li>
          </ul>
          <h3>Als app installeren</h3>
          <p>iPhone: Deel → Zet op beginscherm. Android: menu → App installeren. Daarna werkt het ook offline.</p>
          <div className="actions">
            <button type="button" className="primary" onClick={() => setDialog(null)}>
              Klaar
            </button>
          </div>
        </Modal>
      )}
      {dialog === 'new' && (
        <Modal title="Nieuw spel?" onClose={() => setDialog(null)}>
          <p>Je huidige scoreblad wordt gewist.</p>
          <div className="actions">
            <button type="button" onClick={() => setDialog(null)}>
              Annuleren
            </button>
            <button type="button" className="primary" onClick={restart}>
              Nieuw spel
            </button>
          </div>
        </Modal>
      )}
      {dialog === 'end' && (
        <Modal title="Tweede kleur vol!" onClose={() => setDialog(null)}>
          {settings.autoScore ? (
            <p>
              Het spel is afgelopen. Jouw score: <strong className="final">{score(game).total}</strong>
            </p>
          ) : (
            <p>Het spel is afgelopen. Tel je punten en vul ze in op het scoreblad.</p>
          )}
          <p>De andere spelers mogen deze worp nog afmaken. Bij gelijke stand wint wie de meeste jokers over heeft.</p>
          <div className="actions">
            <button type="button" className="primary" onClick={() => setDialog(null)}>
              Bekijk scoreblad
            </button>
            <button type="button" onClick={() => setDialog('new')}>
              Nieuw spel
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}
