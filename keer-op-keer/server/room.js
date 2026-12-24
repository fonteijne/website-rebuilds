// Kamers voor samen spelen. Per speler bewaren we alleen naam, beurtnummer en wat er wanneer vol was.
// Los van de opslag geschreven: op Vercel Redis, lokaal en in tests het geheugen.

/**
 * @typedef {{ game: number, turns: number, cols: (number | null)[], colors: (number | null)[], final: { jokers: number, stars: number } | null }} PlayerState
 * @typedef {PlayerState & { id: string, name: string, joined: number, prev?: PlayerState, gone?: boolean }} Player
 *   prev: stand uit het vorige spel, voor wie daar nog in zit. gone: weg, maar wat hij vol had blijft tellen.
 * @typedef {{
 *   read(key: string): Promise<Record<string, any> | null>,
 *   create(key: string, fields: Record<string, any>): Promise<boolean>,
 *   write(key: string, fields: Record<string, any>): Promise<void>,
 *   remove(key: string, field: string): Promise<void>,
 * }} Store
 */

export const MAX_PLAYERS = 6;
export const TTL_SECONDS = 24 * 60 * 60;
const LETTERS = 'ABCDEFGHJKLMNPRSTUVWXYZ'; // zonder I, O en Q: die lijken op 1 en 0

/** @param {unknown} v @param {number} max @returns {v is number} */
const isInt = (v, max) => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v <= max;
/** @param {unknown} v @param {number} length @returns {v is (number | null)[]} */
const isTurns = (v, length) =>
  Array.isArray(v) && v.length === length && v.every((t) => t === null || isInt(t, 999));

/** @param {any} s @returns {PlayerState | null} */
function parseState(s) {
  if (!s || !isInt(s.game, 9999) || !isInt(s.turns, 999)) return null;
  if (!isTurns(s.cols, 15) || !isTurns(s.colors, 5)) return null;
  const f = s.final;
  if (f && !(isInt(f.jokers, 8) && isInt(f.stars, 15))) return null;
  return {
    game: s.game,
    turns: s.turns,
    cols: s.cols,
    colors: s.colors,
    final: f ? { jokers: f.jokers, stars: f.stars } : null,
  };
}

/** @param {number} game @returns {PlayerState} */
const freshState = (game) => ({
  game,
  turns: 0,
  cols: Array(15).fill(null),
  colors: Array(5).fill(null),
  final: null,
});

/** @param {Record<string, any>} room @returns {Player[]} */
const playersOf = (room) =>
  Object.entries(room)
    .filter(([field]) => field.startsWith('p:'))
    .map(([, player]) => player)
    .sort((a, b) => a.joined - b.joined || (a.id < b.id ? -1 : 1));

/** De stand die een speler achterlaat als hij naar spel `game` gaat. @param {Player | undefined} me @param {number} game */
const prevOf = (me, game) => {
  const prev = me && (me.game < game ? me.turns > 0 && parseState(me) : me.prev);
  return prev ? { prev } : {};
};

/** @param {string} code @param {Record<string, any>} room */
const ok = (code, room) => ({
  status: 200,
  body: { code, game: Number(room.game), players: playersOf(room) },
});
/** @param {number} status @param {string} error */
const fail = (status, error) => ({ status, body: { error } });

const randomCode = () =>
  Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => LETTERS[n % LETTERS.length]).join('');

/**
 * @param {Store} store
 * @param {any} body
 * @returns {Promise<{ status: number, body: Record<string, unknown> }>}
 */
export async function handleRoom(store, body) {
  const id = body?.id;
  if (typeof id !== 'string' || !/^[\w-]{8,40}$/.test(id)) return fail(400, 'Ongeldige aanvraag.');
  const field = `p:${id}`;
  const name =
    typeof body.name === 'string' ? body.name.replace(/\s+/g, ' ').trim().slice(0, 12) : '';

  if (body.op === 'create') {
    if (!name) return fail(400, 'Vul je naam in.');
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = randomCode();
      const room = { game: 1, [field]: { id, name, joined: Date.now(), ...freshState(1) } };
      if (await store.create(`keer-op-keer:${code}`, room)) return ok(code, room);
    }
    return fail(503, 'Er kon geen spel worden gemaakt. Probeer het opnieuw.');
  }

  const code = body.code;
  if (typeof code !== 'string' || !/^[A-Z]{4}$/.test(code))
    return fail(400, 'Een code bestaat uit 4 letters.');
  const key = `keer-op-keer:${code}`;
  const room = await store.read(key);
  if (!room) return fail(404, 'Dit spel bestaat niet (meer). Controleer de code.');
  const game = Number(room.game);
  /** @type {Player | undefined} */
  const known = room[field];
  const me = known?.gone ? undefined : known;

  /** @param {Record<string, any>} fields */
  const save = async (fields) => {
    await store.write(key, fields);
    return ok(code, { ...room, ...fields });
  };

  switch (body.op) {
    case 'join': {
      if (!name) return fail(400, 'Vul je naam in.');
      const others = playersOf(room).filter((p) => p.id !== id && !p.gone);
      if (others.length >= MAX_PLAYERS) return fail(409, `Dit spel zit vol (${MAX_PLAYERS} spelers).`);
      // Terugkomen met het blad van dit spel mag altijd; nieuw instappen alleen vóór de eerste beurt.
      const state = parseState(body.state);
      const returning = state?.game === game ? state : null;
      if (!returning && others.some((p) => p.game === game && p.turns > 0))
        return fail(409, 'Dit spel is al begonnen. Doe mee zodra er een nieuw spel start.');
      if (state && state.turns > 0 && !returning)
        return fail(410, 'Er is een nieuw spel begonnen. Tik nog eens op Meedoen om in te stappen.');
      const joined = known?.joined ?? Date.now();
      return save({
        [field]: { id, name, joined, ...(returning ?? freshState(game)), ...prevOf(known, game) },
      });
    }
    case 'sync': {
      if (!me) return fail(403, 'Je zit niet meer in dit spel.');
      const state = parseState(body.state);
      if (!state || state.game > game) return fail(400, 'Ongeldige aanvraag.');
      const next = { id, name: me.name, joined: me.joined, ...state, ...prevOf(me, state.game) };
      const same = JSON.stringify(parseState(me)) === JSON.stringify(state);
      return same ? ok(code, room) : save({ [field]: next });
    }
    case 'newgame': {
      if (!me) return fail(403, 'Je zit niet meer in dit spel.');
      // Idempotent: drukken twee spelers tegelijk, dan komen ze in hetzelfde nieuwe spel.
      if (body.game !== game && body.game !== game + 1) return fail(409, 'Er is al een nieuwer spel.');
      const { name: myName, joined } = me;
      // Vertrokken spelers van nog oudere spellen heeft niemand meer nodig.
      for (const p of playersOf(room))
        if (p.gone && p.game < game && body.game > game) {
          await store.remove(key, `p:${p.id}`);
          delete room[`p:${p.id}`];
        }
      return save({
        game: body.game,
        [field]: { id, name: myName, joined, ...freshState(body.game), ...prevOf(me, body.game) },
      });
    }
    case 'remove': {
      if (!me) return fail(403, 'Je zit niet meer in dit spel.');
      const target = `p:${body.target}`;
      /** @type {Player | undefined} */
      const leaver = room[target];
      if (!leaver) return ok(code, room);
      // Wie zelf vertrekt, stuurt zijn laatste stand mee.
      const state = target === field ? parseState(body.state) : null;
      const last = { ...leaver, ...(state?.game === leaver.game ? state : null) };
      if (last.turns > 0 || last.prev) return save({ [target]: { ...last, gone: true } });
      await store.remove(key, target);
      const { [target]: _gone, ...rest } = room;
      return ok(code, rest);
    }
    default:
      return fail(400, 'Ongeldige aanvraag.');
  }
}

/** Opslag in het geheugen: voor tests en de lokale server. @returns {Store} */
export function memoryStore() {
  /** @type {Map<string, Record<string, any>>} */
  const rooms = new Map();
  return {
    read: async (key) => structuredClone(rooms.get(key) ?? null),
    create: async (key, fields) => {
      if (rooms.has(key)) return false;
      rooms.set(key, structuredClone(fields));
      return true;
    },
    write: async (key, fields) => {
      rooms.set(key, { ...rooms.get(key), ...structuredClone(fields) });
    },
    remove: async (key, field) => {
      const room = rooms.get(key);
      if (room) delete room[field];
    },
  };
}

/**
 * @param {Request} request
 * @param {Store} store
 */
export async function respond(request, store) {
  const headers = { 'Cache-Control': 'no-store' };
  if (request.method !== 'POST') return Response.json({ error: 'Alleen POST.' }, { status: 405, headers });
  try {
    const text = await request.text();
    if (text.length > 4000) return Response.json({ error: 'Te groot.' }, { status: 413, headers });
    let body;
    try {
      body = JSON.parse(text);
    } catch {
      return Response.json({ error: 'Ongeldige aanvraag.' }, { status: 400, headers });
    }
    const result = await handleRoom(store, body);
    return Response.json(result.body, { status: result.status, headers });
  } catch (error) {
    console.error(error);
    return Response.json({ error: 'De server is even niet bereikbaar.' }, { status: 503, headers });
  }
}
