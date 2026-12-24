import { useRef, useState, type FormEvent } from 'react';
import { ranking } from '../lib/match.ts';
import type { RoomApi, RoomView } from '../lib/useRoom.ts';
import { Modal } from './Modal.tsx';

interface Props {
  room: RoomApi;
  /** Code uit een uitnodigingslink, tot daar iets mee gedaan is. */
  invite: string;
  onInviteDone: () => void;
  sheetInUse: boolean;
  onLeave: () => void;
  onClose: () => void;
}

/** Venster "Samen spelen": kamer maken, meedoen, en zien wie er meedoet. */
export function Together(props: Props) {
  const { invite, room } = props;
  const switching = !!room.view && !!invite && invite !== room.view.code;
  return (
    <Modal title="Samen spelen" onClose={props.onClose}>
      {switching ? (
        <Switch {...props} code={room.view!.code} />
      ) : room.view ? (
        <InRoom {...props} view={room.view} />
      ) : (
        <Enter {...props} />
      )}
    </Modal>
  );
}

/** Een uitnodiging geopend terwijl je nog in een andere kamer zit. */
function Switch({ code, invite, onLeave, onInviteDone }: Props & { code: string }) {
  return (
    <>
      <p>
        Je zit nog in spel <strong>{code}</strong>. Wil je overstappen naar <strong>{invite}</strong>?
      </p>
      <div className="actions">
        <button type="button" onClick={onInviteDone}>
          Blijven
        </button>
        <button type="button" className="primary" onClick={onLeave}>
          Overstappen
        </button>
      </div>
    </>
  );
}

function Enter({ room, invite, onInviteDone, sheetInUse }: Props) {
  const [name, setName] = useState(room.name);
  const [code, setCode] = useState(invite || room.left?.code || '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const enter = async (joinCode?: string) => {
    if (busy) return;
    if (!name.trim()) return setError('Vul eerst je naam in.');
    if (joinCode !== undefined && joinCode.length !== 4)
      return setError('Een code bestaat uit 4 letters.');
    setBusy(true);
    setError('');
    const failure = await room.enter(name.trim(), joinCode);
    setBusy(false);
    setError(failure);
    if (!failure) onInviteDone();
  };
  const returning = sheetInUse && !!code && code === room.left?.code;

  return (
    <form
      noValidate
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        void enter(code || undefined);
      }}
    >
      <p>
        Iedereen houdt een eigen blad bij op de eigen telefoon. Wie als eerste een kolom of kleur vol
        heeft, wordt overal vanzelf verwerkt. Gooien doe je gewoon met de echte dobbelstenen.
      </p>
      <label className="field">
        Jouw naam
        <input value={name} maxLength={12} autoComplete="given-name" onChange={(e) => setName(e.target.value)} />
      </label>
      <div className="choice">
        <label className="field">
          Code van een medespeler
          <input
            className="code-input"
            value={code}
            autoCapitalize="characters"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4))}
          />
        </label>
        <button type="submit" className={code ? 'primary' : ''} disabled={busy || !code}>
          Meedoen
        </button>
      </div>
      <button type="button" className={`wide ${code ? '' : 'primary'}`} disabled={busy} onClick={() => enter()}>
        Nieuw spel met code maken
      </button>
      {sheetInUse && !returning && <p className="note">Let op: je huidige scoreblad wordt dan gewist.</p>}
      <p className="error" role="alert">
        {error}
      </p>
    </form>
  );
}

/** Verwijderen vraagt twee losse tikken, zodat een dubbeltik nooit iemand (of twee) verwijdert. */
function RemoveButton({ name, onRemove }: { name: string; onRemove: () => void }) {
  const [sure, setSure] = useState(false);
  const askedAt = useRef(0);
  return (
    <button
      type="button"
      aria-label={sure ? `${name} echt verwijderen` : `${name} verwijderen`}
      onBlur={() => setSure(false)}
      onClick={() => {
        if (!sure) {
          askedAt.current = performance.now();
          setSure(true);
        } else if (performance.now() - askedAt.current > 400) {
          setSure(false);
          onRemove();
        }
      }}
    >
      {sure ? 'Zeker?' : 'Verwijder'}
    </button>
  );
}

function InRoom({ room, view, onLeave, onClose }: Props & { view: RoomView }) {
  const [message, setMessage] = useState('');
  const share = async () => {
    const url = `${location.origin}/?spel=${view.code}`;
    try {
      if (navigator.share) await navigator.share({ title: 'Keer op Keer', text: `Doe mee met code ${view.code}`, url });
      else {
        await navigator.clipboard.writeText(url);
        setMessage('Link gekopieerd.');
      }
    } catch {
      // geannuleerd of niet toegestaan; de code staat in beeld
    }
  };
  return (
    <>
      <p>Laat je medespelers deze code invullen:</p>
      <p className="code">{view.code}</p>
      <ul className="players">
        {view.players.map((p) => (
          <li key={p.id}>
            <span>
              <strong>{p.name}</strong>
              {p.id === view.me.id && ' (jij)'}
              <small>
                {p.game > view.me.game
                  ? 'Al in het nieuwe spel'
                  : p.game < view.me.game
                    ? 'Nog niet in dit spel'
                    : `${p.turns} ${p.turns === 1 ? 'worp' : 'worpen'} gespeeld`}
              </small>
            </span>
            {p.id !== view.me.id && (
              <RemoveButton name={p.name} onRemove={async () => setMessage(await room.removePlayer(p.id))} />
            )}
          </li>
        ))}
      </ul>
      {!room.online && <p className="note">Geen verbinding. Je kunt doorspelen; later wordt alles bijgewerkt.</p>}
      <p className="error" role="alert">
        {message}
      </p>
      <div className="actions">
        <button type="button" onClick={onLeave}>
          Verlaten
        </button>
        <button type="button" onClick={share}>
          Deel link
        </button>
        <button type="button" className="primary" onClick={onClose}>
          Klaar
        </button>
      </div>
    </>
  );
}

interface RankingProps {
  view: RoomView;
  onNew: () => void;
  onPlayers: () => void;
  onClose: () => void;
}
export function Ranking({ view, onNew, onPlayers, onClose }: RankingProps) {
  const results = ranking(view.inGame);
  const winners = results.filter((r) => r.winner);
  const title =
    winners.length > 1
      ? 'Gelijkspel!'
      : winners[0].id === view.me.id
        ? 'Jij wint!'
        : `${winners[0].name} wint!`;
  return (
    <Modal title={title} onClose={onClose}>
      <ol className="players">
        {results.map((r) => (
          <li key={r.id}>
            <span>
              <strong>{r.name}</strong>
              {r.id === view.me.id && ' (jij)'}
              <small>
                {r.jokers} {r.jokers === 1 ? 'joker' : 'jokers'} over
              </small>
            </span>
            <strong className="final">{r.total}</strong>
          </li>
        ))}
      </ol>
      <div className="actions">
        <button type="button" className="primary" onClick={onClose}>
          Bekijk scoreblad
        </button>
        <button type="button" onClick={onNew}>
          Nieuw spel
        </button>
        <button type="button" onClick={onPlayers}>
          Spelers
        </button>
      </div>
    </Modal>
  );
}
