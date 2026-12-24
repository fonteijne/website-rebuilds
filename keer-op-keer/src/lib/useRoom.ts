import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Game } from './game.ts';
import {
  inGameState,
  isDone,
  lastTurn,
  leftovers,
  rollerOf,
  summarize,
  takenByOthers,
  type Player,
} from './match.ts';
import { useStored } from './storage.ts';

const POLL_MS = 2000;
const IDLE_POLL_MS = 10_000;
const IDLE_AFTER_MS = 5 * 60_000;
const TIMEOUT_MS = 8000;

interface RoomData {
  code: string;
  /** Het spel waar mijn blad bij hoort. */
  game: number;
  /** Het nieuwste spel in de kamer; hoger dan `game` als een ander opnieuw is begonnen. */
  latest: number;
  players: Player[];
}
interface Stored {
  id: string;
  name: string;
  room: RoomData | null;
  /** Kamer waar het huidige blad bij hoort nadat je hem verliet, om terug te kunnen komen. */
  left: { code: string; game: number } | null;
}

const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, '0')).join('');
const emptyStored = (): Stored => ({ id: newId(), name: '', room: null, left: null });
const isStored = (v: unknown): v is Stored => {
  const s = v as Stored | null;
  return (
    !!s &&
    typeof s.id === 'string' &&
    typeof s.name === 'string' &&
    (s.room === null || (typeof s.room?.code === 'string' && Array.isArray(s.room.players))) &&
    (s.left === null || typeof s.left?.code === 'string')
  );
};

type Reply =
  | { ok: true; code: string; game: number; players: Player[] }
  | { ok: false; status: number; error: string };

async function post(body: object, signal?: AbortSignal): Promise<Reply> {
  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), TIMEOUT_MS);
  const abort = () => timeout.abort();
  signal?.addEventListener('abort', abort);
  try {
    const res = await fetch('/api/room', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: timeout.signal,
    });
    const data = await res.json();
    return res.ok
      ? { ok: true, ...data }
      : { ok: false, status: res.status, error: String(data.error) };
  } catch {
    return { ok: false, status: 0, error: 'Geen verbinding. Controleer je internet.' };
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}

/**
 * Houdt mijn blad en dat van de medespelers gelijk via /api/room. De app werkt door zonder
 * verbinding; de volgende geslaagde ronde stuurt altijd de volledige eigen stand mee.
 */
export function useRoom(
  sheet: Game,
  /** Wis het blad; in dezelfde update als de wissel van spel, zodat een oud blad nooit meetelt. */
  clearSheet: () => void,
  onLost: (message: string) => void,
) {
  const [stored, setStored] = useStored('keer-op-keer:samen', emptyStored, isStored);
  const [online, setOnline] = useState(true);
  const { id, name, room } = stored;

  const view = useMemo(() => {
    if (!room) return null;
    const mine = summarize(sheet, room.game);
    const others = room.players.filter((p) => p.id !== id && !p.gone);
    const inGame = room.players.flatMap((p) => (p.id === id ? [] : (inGameState(p, room.game) ?? [])));
    const last = lastTurn([mine, ...inGame]);
    const over = isDone(mine, last);
    const self = room.players.find((p) => p.id === id);
    const me: Player = {
      ...mine,
      final: over ? leftovers(sheet) : null,
      id,
      name: self?.name ?? name,
      joined: self?.joined ?? 0,
    };
    const seats = room.players
      .map((p) => (p.id === id ? me : p))
      .filter((p) => !p.gone || inGameState(p, room.game));
    // Wie nog niet in dit spel zit, moet zijn eerste beurt nog doen.
    const behind = others.filter(
      (p) => p.game < room.game || (p.game === room.game && p.turns < me.turns),
    );
    return {
      code: room.code,
      me,
      others,
      players: seats.filter((p) => !p.gone),
      inGame: [me, ...inGame],
      colTaken: takenByOthers(me, inGame, 'cols'),
      colorTaken: takenByOthers(me, inGame, 'colors'),
      last,
      over,
      behind: me.turns > 0 ? behind : [],
      allDone:
        over &&
        others.every((p) => p.game > room.game || (p.game === room.game && isDone(p, last) && p.final)),
      roller: rollerOf(seats, me.turns),
      alone: others.length === 0,
      outdated: room.latest > room.game,
    };
  }, [room, sheet, id, name]);

  const accept = useCallback(
    (reply: Reply & { ok: true }) =>
      setStored((s) => {
        if (!s.room || s.room.code !== reply.code) return s;
        const next = { ...s.room, latest: reply.game, players: reply.players };
        return JSON.stringify(next) === JSON.stringify(s.room) ? s : { ...s, room: next };
      }),
    [setStored],
  );

  const lostRef = useRef(onLost);
  useEffect(() => {
    lostRef.current = onLost;
  });

  const code = room?.code;
  const state = view && {
    game: view.me.game,
    turns: view.me.turns,
    cols: view.me.cols,
    colors: view.me.colors,
    final: view.me.final,
  };
  const payload = JSON.stringify(state);
  const playersKey = JSON.stringify(room?.players);
  const changedAt = useRef(0);
  useEffect(() => {
    changedAt.current = Date.now();
  }, [payload, playersKey]);

  useEffect(() => {
    if (!code) return;
    const stop = new AbortController();
    let timer = 0;
    let busy = false;
    const tick = async () => {
      if (busy || stop.signal.aborted || document.hidden) return;
      busy = true;
      clearTimeout(timer);
      const reply = await post({ op: 'sync', id, code, state: JSON.parse(payload) }, stop.signal);
      busy = false;
      if (stop.signal.aborted) return;
      if (reply.ok) {
        setOnline(true);
        accept(reply);
      } else if (reply.status === 403 || reply.status === 404) {
        lostRef.current(
          reply.status === 403 ? 'Je zit niet meer in dit spel.' : 'Het gezamenlijke spel is verlopen.',
        );
        return;
      } else {
        setOnline(false);
      }
      const idle = Date.now() - changedAt.current > IDLE_AFTER_MS;
      timer = window.setTimeout(tick, idle ? IDLE_POLL_MS : POLL_MS);
    };
    void tick();
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('online', tick);
    return () => {
      stop.abort();
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('online', tick);
    };
  }, [code, id, payload, accept]);

  /** Kamer maken (zonder code) of meedoen. `keep` = mijn blad hoorde al bij dit spel. */
  const enter = async (playerName: string, joinCode?: string) => {
    const back = joinCode && stored.left?.code === joinCode ? stored.left : null;
    const reply = await post({
      op: joinCode ? 'join' : 'create',
      id,
      name: playerName,
      code: joinCode,
      state: back ? summarize(sheet, back.game) : undefined,
    });
    if (!reply.ok) {
      // Mijn blad hoort bij een vorig spel: vanaf nu waarschuwt het venster dat het gewist wordt.
      if (reply.status === 410) forgetSheet();
      return reply.error;
    }
    const { game, players } = reply;
    setOnline(true);
    if (back?.game !== game) clearSheet();
    setStored((s) => ({
      ...s,
      name: playerName,
      left: null,
      room: { code: reply.code, game, latest: game, players },
    }));
    return '';
  };

  /** Nieuw spel in de kamer: zelf starten, of instappen in dat van een ander. */
  const nextGame = async () => {
    if (!room) return '';
    const game = room.latest > room.game ? room.latest : room.game + 1;
    const reply = await post({ op: 'newgame', id, code: room.code, game });
    if (!reply.ok) return reply.error;
    clearSheet();
    setStored((s) => ({
      ...s,
      room: { code: reply.code, game: reply.game, latest: reply.game, players: reply.players },
    }));
    return '';
  };

  const removePlayer = async (target: string) => {
    if (!room) return '';
    const reply = await post({ op: 'remove', id, code: room.code, target });
    if (!reply.ok) return reply.error;
    accept(reply);
    return '';
  };

  const leave = () => {
    if (room) void post({ op: 'remove', id, code: room.code, target: id, state });
    forgetRoom();
  };
  const forgetRoom = () =>
    setStored((s) => ({
      ...s,
      room: null,
      left: s.room && { code: s.room.code, game: s.room.game },
    }));
  /** Het blad is gewist; er valt niets meer terug te brengen. */
  const forgetSheet = () => setStored((s) => (s.left ? { ...s, left: null } : s));

  return { name, view, online, left: stored.left, enter, nextGame, removePlayer, leave, forgetRoom, forgetSheet };
}

export type RoomApi = ReturnType<typeof useRoom>;
export type RoomView = NonNullable<RoomApi['view']>;
