import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Board } from './components/Board.tsx';
import {
  Bang,
  CheckIcon,
  CrossMark,
  EyeIcon,
  GearIcon,
  HistoryIcon,
  NewIcon,
  PeopleIcon,
} from './components/Icons.tsx';
import { Modal } from './components/Modal.tsx';
import { PointTile } from './components/PointTile.tsx';
import { Ranking, Together } from './components/Together.tsx';
import { ScorePanel } from './components/ScorePanel.tsx';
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
import { useRoom, type RoomView } from './lib/useRoom.ts';
import { useWakeLock } from './lib/useWakeLock.ts';

interface Settings {
  showScore: boolean;
  sound: boolean;
  wakeLock: boolean;
}
const defaultSettings = (): Settings => ({ showScore: true, sound: true, wakeLock: true });
const isSettings = (v: unknown): v is Settings =>
  !!v &&
  typeof v === 'object' &&
  Object.keys(defaultSettings()).every((k) => typeof (v as Record<string, unknown>)[k] === 'boolean');

const portraitQuery = window.matchMedia('(max-aspect-ratio: 1/1)');
const subscribePortrait = (cb: () => void) => {
  portraitQuery.addEventListener('change', cb);
  return () => portraitQuery.removeEventListener('change', cb);
};

/** Wat er door deze beurt vol raakte, als tekst om aan tafel om te roepen. */
function announce(before: Game, after: Game, showPoints: boolean): string {
  const points = (n: number) => (showPoints ? `: +${n}` : '');
  const parts = [
    ...LETTERS.flatMap((letter, c) =>
      !colComplete(before, c) && colComplete(after, c)
        ? [`Kolom ${letter} is vol${points(colPoints(after, c))}`]
        : [],
    ),
    ...COLORS.flatMap((color, i) =>
      !colorComplete(before, i) && colorComplete(after, i)
        ? [`Alles ${COLOR_NAMES[color]} is vol${points(colorPoints(after, i))}`]
        : [],
    ),
  ];
  return parts.join(' · ');
}

const names = (list: { name: string }[]) => list.map((p) => p.name).join(' en ');

/** De tekst op de knop voor samen spelen: wie gooit er, of op wie wachten we? */
function roomStatus(view: RoomView | null, online: boolean): { label?: string; text: string } {
  if (!view) return { text: 'Samen' };
  if (view.outdated) return { text: 'Nieuw spel' };
  if (view.alone && view.me.turns === 0) return { label: 'Code', text: view.code };
  if (view.allDone) return { text: 'Uitslag' };
  if (!online) return { text: 'Offline' };
  if (view.over || view.behind.length)
    return view.behind.length === 1
      ? { label: 'Wacht op', text: view.behind[0].name }
      : { text: 'Wachten' };
  return view.roller?.id === view.me.id
    ? { text: 'Jij gooit' }
    : { label: 'Gooit nu', text: view.roller?.name ?? '' };
}

/** Uitnodigingslink: /?spel=ABCD. */
const invite = (new URLSearchParams(location.search).get('spel') ?? '').toUpperCase();
const inviteCode = /^[A-Z]{4}$/.test(invite) ? invite : '';
if (location.search) history.replaceState(null, '', '/');

export function App() {
  const [sheet, setGame] = useStored('keer-op-keer:spel', newGame, isGame);
  const [settings, setSettings] = useStored('keer-op-keer:instellingen', defaultSettings, isSettings);
  const [dialog, setDialog] = useState<
    'settings' | 'new' | 'end' | 'together' | 'ranking' | 'invited' | null
  >(inviteCode ? 'together' : null);
  const [invite, setInvite] = useState(inviteCode);
  const [newError, setNewError] = useState('');
  const [toast, setToast] = useState({ text: '', key: 0 });
  const [shake, setShake] = useState<{ cell: number; key: number } | null>(null);
  const portrait = useSyncExternalStore(subscribePortrait, () => portraitQuery.matches);
  const toastTimer = useRef(0);
  const lastPass = useRef(-Infinity);
  const lastConfirm = useRef(-Infinity);
  useWakeLock(settings.wakeLock);

  const sfx = (name: Sound) => settings.sound && playSound(name);
  const say = useCallback((text: string) => {
    clearTimeout(toastTimer.current);
    setToast((t) => ({ text, key: t.key + 1 }));
    toastTimer.current = window.setTimeout(() => setToast((t) => ({ ...t, text: '' })), 3200);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const room = useRoom(sheet, () => setGame(newGame()), (message) => {
    keepClaims();
    room.forgetRoom();
    say(message);
  });
  const { view } = room;
  // Samen bepalen de beurten van de anderen wat er nog te halen is; alleen streep je dat zelf af.
  const game: Game = view
    ? { ...sheet, colTaken: view.colTaken, colorTaken: view.colorTaken }
    : sheet;
  const keepClaims = () => {
    if (view) setGame((g) => ({ ...g, colTaken: view.colTaken, colorTaken: view.colorTaken }));
  };

  // Meld wat er bij de anderen verandert.
  const seen = useRef<RoomView | null>(null);
  useEffect(() => {
    const before = seen.current;
    seen.current = view;
    if (!view || before?.code !== view.code || before.me.game !== view.me.game) return;
    const news = view.others.flatMap((p) => {
      const old = before.others.find((o) => o.id === p.id);
      if (!old) return [`${p.name} doet mee`];
      if (p.game !== view.me.game || old.game !== p.game) return [];
      return [
        ...p.cols.flatMap((t, c) => (t !== null && old.cols[c] === null ? [`${p.name}: kolom ${LETTERS[c]} vol`] : [])),
        ...p.colors.flatMap((t, i) =>
          t !== null && old.colors[i] === null ? [`${p.name}: alles ${COLOR_NAMES[COLORS[i]]} vol`] : [],
        ),
      ];
    });
    if (before.last === null && view.last !== null && !view.over) news.push('Dit is de laatste worp!');
    if (news.length) say(news.join(' · '));
    // Wie de uitslag nog bekijkt, gaat daarvandaan zelf naar het nieuwe spel.
    if (!before.outdated && view.outdated) setDialog((d) => (d === 'ranking' ? d : 'invited'));
    if (!before.allDone && view.allDone) setDialog('ranking');
  }, [view, say]);

  // Vakjes die al klaarstonden voor een volgende worp vervallen als het spel voorbij is.
  const over = !!view?.over;
  useEffect(() => {
    if (over)
      setGame((g) =>
        g.pending.length || g.pendingJokers.length ? { ...g, pending: [], pendingJokers: [] } : g,
      );
  }, [over, setGame]);

  /** Waarom je nu niet kunt spelen, of niets. `turn` = ook controleren of de anderen al zover zijn. */
  const blocked = (turn: boolean): string => {
    if (!view) return '';
    if (view.over) return 'Het spel is afgelopen.';
    if (!turn) return '';
    if (view.alone && view.me.turns === 0) return `Nog niemand doet mee. De code is ${view.code}.`;
    // Zonder verbinding weten we niet hoe ver de anderen zijn; dan niet tegenhouden.
    if (room.online && view.behind.length)
      return `Wacht op ${names(view.behind)}: nog bezig met worp ${view.me.turns}.`;
    return '';
  };
  const guard = (step: Step, turn = false): Step => {
    const error = blocked(turn);
    return error ? { game: sheet, error } : step;
  };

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
    if (!apply(guard(toggleCell(sheet, i)), 'tap')) setShake((s) => ({ cell: i, key: (s?.key ?? 0) + 1 }));
  };

  const onConfirm = () => {
    const step = guard(confirmTurn(sheet), true);
    const { colTaken, colorTaken } = game;
    const text = announce(game, { ...step.game, colTaken, colorTaken }, settings.showScore);
    if (!apply(step, text ? 'win' : 'confirm')) return;
    lastConfirm.current = performance.now();
    // De knop verdwijnt nu; geef de focus terug aan het bord.
    document.querySelector<HTMLElement>('.cell[tabindex="0"]')?.focus({ preventScroll: true });
    if (text) say(text);
    if (!view && isFinished(step.game)) setDialog('end');
  };

  const onPass = () => {
    const now = performance.now();
    if (now - lastPass.current < 500) return; // dubbeltik telt als één beurt
    if (!apply(guard(passTurn(sheet), true), 'confirm')) return;
    lastPass.current = now;
    say('Gepast');
  };

  const claim = (key: 'colTaken' | 'colorTaken', i: number) => {
    if (view) {
      say('Bij samen spelen gaat dit vanzelf.');
      return;
    }
    setGame({ ...sheet, [key]: toggleAt(sheet[key], i) });
    sfx('tap');
  };

  const restart = async () => {
    const error = view ? await room.nextGame() : '';
    setNewError(error);
    if (error) return;
    if (!view) {
      room.forgetSheet();
      setGame(newGame());
    }
    setDialog(null);
  };
  const open = (name: typeof dialog) => {
    setNewError('');
    setDialog(name);
  };

  const status = roomStatus(view, room.online);
  const openRoom = () => {
    // Een dubbeltik op de bevestigknop komt hier terecht.
    if (performance.now() - lastConfirm.current < 500) return;
    open(view?.outdated ? 'invited' : view?.allDone ? 'ranking' : 'together');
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
          visible={settings.showScore}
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
                  onClick={() => apply(guard(toggleJoker(sheet, i)), 'tap')}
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
              setGame(undo(sheet));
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
                  setGame({ ...sheet, openings: toggleAt(sheet.openings, i) });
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
          <button type="button" className="tile" aria-label="Nieuw spel" onClick={() => open('new')}>
            <NewIcon />
          </button>
          <button
            type="button"
            className="tile"
            aria-label="Score verbergen"
            aria-pressed={!settings.showScore}
            onClick={set('showScore')}
          >
            <EyeIcon open={settings.showScore} />
          </button>
          <button
            type="button"
            className="tile pass"
            aria-label="Pas deze beurt"
            disabled={picked > 0 || isFinished(game) || !!view?.over}
            onClick={onPass}
          >
            Pas
          </button>
        </div>

        {picked > 0 ? (
          <button
            key="confirm"
            type="button"
            className="confirm"
            aria-label={`Streep ${picked} ${picked === 1 ? 'vakje' : 'vakjes'} af`}
            onClick={onConfirm}
          >
            <CheckIcon />
            <span>{picked}</span>
          </button>
        ) : (
          <button
            key="room"
            type="button"
            className={`confirm room ${view ? 'active' : ''}`}
            aria-label={view ? `Samen spelen: ${status.label ?? ''} ${status.text}` : 'Samen spelen'}
            onClick={openRoom}
          >
            <PeopleIcon />
            <span>
              {status.label && <small>{status.label}</small>}
              {status.text}
            </span>
          </button>
        )}

        <div className="toast" role="status">
          {toast.text && <span key={toast.key}>{toast.text}</span>}
        </div>
      </div>

      {dialog === 'settings' && (
        <Modal title="Instellingen" onClose={() => setDialog(null)}>
          {(
            [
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
            <li>Of kies Samen: dan koppel je de telefoons met een code en gaat dat vanzelf. Pas ook als je een worp niet gebruikt, zodat de anderen verder kunnen.</li>
            <li>In de eerste 3 worpen kiest iedereen uit alle dobbelstenen. Elke bevestigde of gepaste beurt streept er een af.</li>
            <li>Tik op het oogje om je punten te verbergen voor wie naast je zit.</li>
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
          <p>
            Je huidige scoreblad wordt gewist.
            {view && !view.alone && ' De anderen krijgen de vraag om opnieuw mee te doen.'}
          </p>
          <p className="error" role="alert">
            {newError}
          </p>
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
          {settings.showScore ? (
            <p>
              Het spel is afgelopen. Jouw score: <strong className="final">{score(game).total}</strong>
            </p>
          ) : (
            <p>Het spel is afgelopen. Tik op het oogje op het scoreblad om je score te tonen.</p>
          )}
          <p>De andere spelers mogen deze worp nog afmaken. Bij gelijke stand wint wie de meeste jokers over heeft.</p>
          <div className="actions">
            <button type="button" className="primary" onClick={() => setDialog(null)}>
              Bekijk scoreblad
            </button>
            <button type="button" onClick={() => open('new')}>
              Nieuw spel
            </button>
          </div>
        </Modal>
      )}
      {dialog === 'together' && (
        <Together
          room={room}
          invite={invite}
          onInviteDone={() => setInvite('')}
          sheetInUse={sheet.history.length > 0}
          onLeave={() => {
            keepClaims();
            room.leave();
            // Bij overstappen blijft het venster open, met de nieuwe code ingevuld.
            if (!invite || invite === view?.code) setDialog(null);
          }}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'ranking' && view?.allDone && (
        <Ranking
          view={view}
          onNew={() => open(view.outdated ? 'invited' : 'new')}
          onPlayers={() => open('together')}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog === 'invited' && view?.outdated && (
        <Modal title="Nieuw spel gestart" onClose={() => setDialog(null)}>
          <p>Een medespeler is een nieuw spel begonnen. Doe je mee? Je huidige scoreblad wordt gewist.</p>
          <p className="error" role="alert">
            {newError}
          </p>
          <div className="actions">
            <button type="button" className="primary" onClick={restart}>
              Meedoen
            </button>
            <button type="button" onClick={() => setDialog(null)}>
              Later
            </button>
            {view.allDone && (
              <button type="button" onClick={() => open('ranking')}>
                Uitslag
              </button>
            )}
            <button type="button" onClick={() => open('together')}>
              Spelers
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}
