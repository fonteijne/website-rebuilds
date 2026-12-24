import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleRoom, memoryStore } from '../server/room.js';
import { CELLS } from '../src/lib/board.ts';
import { newGame, score, type Game } from '../src/lib/game.ts';
import {
  inGameState,
  isDone,
  lastTurn,
  leftovers,
  ranking,
  rollerOf,
  summarize,
  takenByOthers,
  type Player,
} from '../src/lib/match.ts';

/** Bouwt een blad op uit beurten; lege lijst = gepast. */
function sheet(turns: number[][]): Game {
  const game = newGame();
  for (const cells of turns) {
    cells.forEach((i) => (game.crossed[i] = true));
    game.history.push({ cells, jokers: [], opening: null });
  }
  return game;
}
const cellsOf = (on: (c: (typeof CELLS)[number]) => boolean) =>
  CELLS.filter(on).map((c) => c.index);
const player = (id: string, turns: number[][]): Player => {
  const s = sheet(turns);
  return { ...summarize(s, 1), id, name: id, joined: 0, final: leftovers(s) };
};
const colA = cellsOf((c) => c.col === 0);
const green = cellsOf((c) => c.color === 'g');
const blue = cellsOf((c) => c.color === 'b');

test('eerdere worp claimt de hoge waarde, dezelfde worp niet', () => {
  const early = player('a', [colA]);
  assert.equal(takenByOthers(player('b', []), [early], 'cols')[0], false); // kan nog in dezelfde worp
  assert.equal(takenByOthers(player('b', [colA]), [early], 'cols')[0], false); // tegelijk
  assert.equal(takenByOthers(player('b', [[]]), [early], 'cols')[0], true); // worp voorbij
  assert.equal(takenByOthers(player('b', [[], colA]), [early], 'cols')[0], true); // later
  assert.equal(takenByOthers(early, [player('b', [[], colA])], 'cols')[0], false);
});

test('ongedaan maken geeft de hoge waarde weer vrij', () => {
  assert.equal(takenByOthers(player('b', [[]]), [player('a', [])], 'cols')[0], false);
});

test('laatste worp is die van de eerste tweede kleur', () => {
  const a = player('a', [green, [], blue]);
  const b = player('b', [[], green]);
  assert.equal(lastTurn([a, b]), 2);
  assert.equal(isDone(a, 2), true);
  assert.equal(isDone(b, 2), false);
  assert.equal(lastTurn([b]), null);
});

test('eindstand is gelijk aan de score op het eigen blad', () => {
  const turnsB = [[], green, colA.filter((i) => !green.includes(i))];
  const a = player('a', [green, colA.filter((i) => !green.includes(i)), blue.filter((i) => !colA.includes(i))]);
  const b = player('b', turnsB);
  const own = sheet(turnsB);
  own.colTaken = takenByOthers(b, [a], 'cols');
  own.colorTaken = takenByOthers(b, [a], 'colors');
  const result = ranking([b, a]);
  assert.equal(result[0].id, 'a');
  assert.deepEqual(result.map((r) => r.winner), [true, false]);
  assert.equal(result[1].total, score(own).total);
});

test('gelijke stand: meeste jokers wint, anders gedeeld', () => {
  const base = player('a', [[]]);
  const less = { ...base, id: 'b', final: { jokers: 6, stars: 14 } };
  const more = { ...base, id: 'c', final: { jokers: 8, stars: 15 } };
  assert.deepEqual(ranking([less, more]).map((r) => [r.id, r.winner]), [['c', true], ['b', false]]);
  assert.equal(ranking([more, { ...more, id: 'd' }]).every((r) => r.winner), true);
});

test('kamer: maken, meedoen, bijwerken, nieuw spel, verlaten', async () => {
  const store = memoryStore();
  const call = (id: string, body: object) => handleRoom(store, { id: `speler-${id}`, ...body });
  const state = (turns: number, game = 1) => ({ ...summarize(newGame(), game), turns });

  assert.equal((await call('a', { op: 'create', name: '  ' })).status, 400);
  const created = await call('a', { op: 'create', name: 'Anna' });
  const code = created.body.code as string;
  assert.match(code, /^[A-Z]{4}$/);
  assert.equal((await call('b', { op: 'join', code: 'QQQQ', name: 'Bas' })).status, 404);
  const joined = await call('b', { op: 'join', code, name: 'Bas' });
  assert.deepEqual((joined.body.players as Player[]).map((p) => p.name).sort(), ['Anna', 'Bas']);

  const synced = await call('a', { op: 'sync', code, state: state(1) });
  assert.equal((synced.body.players as Player[]).find((p) => p.name === 'Anna')!.turns, 1);
  assert.equal((await call('a', { op: 'sync', code, state: { turns: -1 } })).status, 400);

  // instappen kan niet meer, terugkomen met het eigen blad wel
  assert.equal((await call('c', { op: 'join', code, name: 'Cas' })).status, 409);
  assert.equal((await call('b', { op: 'remove', code, target: 'speler-b' })).status, 200);
  assert.equal((await call('b', { op: 'sync', code, state: state(1) })).status, 403);
  assert.equal((await call('b', { op: 'join', code, name: 'Bas', state: state(1) })).status, 200);

  // twee keer tegelijk op nieuw spel geeft één nieuw spel
  assert.equal((await call('a', { op: 'newgame', code, game: 2 })).body.game, 2);
  assert.equal((await call('b', { op: 'newgame', code, game: 2 })).body.game, 2);
  assert.equal((await call('b', { op: 'newgame', code, game: 1 })).status, 409);
  assert.equal((await call('c', { op: 'join', code, name: 'Cas' })).status, 200);
});

test('kamer: maximaal 6 spelers', async () => {
  const store = memoryStore();
  const { body } = await handleRoom(store, { id: 'speler-0', op: 'create', name: 'x' });
  for (let i = 1; i < 6; i++)
    assert.equal((await handleRoom(store, { id: `speler-${i}`, op: 'join', code: body.code, name: 'x' })).status, 200);
  assert.equal((await handleRoom(store, { id: 'speler-6', op: 'join', code: body.code, name: 'x' })).status, 409);
});

/** Een kamer waarin Anna twee kleuren vol heeft en Bas nog moet. */
async function startedRoom() {
  const store = memoryStore();
  const call = (id: string, body: object) => handleRoom(store, { id: `speler-${id}`, ...body });
  const { body } = await call('a', { op: 'create', name: 'Anna' });
  const code = body.code as string;
  await call('b', { op: 'join', code, name: 'Bas' });
  const done = sheet([green, blue]);
  const state = { ...summarize(done, 1), final: leftovers(done) };
  await call('a', { op: 'sync', code, state });
  const find = (reply: Awaited<ReturnType<typeof call>>, name: string) =>
    (reply.body.players as Player[]).find((p) => p.name === name);
  return { call, code, state, find };
}

test('nieuw spel: de anderen houden de stand van het vorige spel', async () => {
  const { call, code, state, find } = await startedRoom();
  await call('a', { op: 'newgame', code, game: 2 });
  const again = await call('a', { op: 'sync', code, state: { ...summarize(newGame(), 2), turns: 1 } });
  const anna = find(again, 'Anna')!;
  assert.equal(anna.game, 2);
  assert.deepEqual(inGameState(anna, 1)!.colors, state.colors);
  assert.deepEqual(inGameState(anna, 1)!.final, state.final);
  assert.equal(inGameState(anna, 2)!.turns, 1);
  assert.equal(inGameState(anna, 3), null);
});

test('vertrekken: wat iemand vol had blijft tellen, terugkomen kan', async () => {
  const { call, code, state, find } = await startedRoom();
  await call('a', { op: 'remove', code, target: 'speler-a', state });
  const anna = find(await call('b', { op: 'sync', code, state: summarize(newGame(), 1) }), 'Anna')!;
  assert.equal(anna.gone, true);
  assert.equal(lastTurn([anna]), 1);
  assert.equal((await call('a', { op: 'sync', code, state })).status, 403);
  const back = find(await call('a', { op: 'join', code, name: 'Anna', state }), 'Anna')!;
  assert.equal(back.gone, undefined);
  assert.equal(back.joined, anna.joined);
  // weg zonder iets gespeeld te hebben laat geen spoor na
  const none = await call('a', { op: 'remove', code, target: 'speler-b' });
  assert.equal(find(none, 'Bas'), undefined);
});

test('terugkomen met een oud blad waarschuwt eerst', async () => {
  const { call, code, state } = await startedRoom();
  await call('a', { op: 'remove', code, target: 'speler-a', state });
  await call('b', { op: 'newgame', code, game: 2 });
  assert.equal((await call('a', { op: 'join', code, name: 'Anna', state })).status, 410);
  assert.equal((await call('a', { op: 'join', code, name: 'Anna' })).status, 200);
});

test('een vertrokken speler gooit niet, maar de volgorde verspringt niet', () => {
  const seats = ['a', 'b', 'c'].map((id) => player(id, []));
  assert.equal(rollerOf(seats, 4)!.id, 'b');
  seats[1].gone = true;
  assert.equal(rollerOf(seats, 4)!.id, 'c');
  assert.equal(rollerOf(seats, 3)!.id, 'a');
});

test('eindstand laat wie niet uitspeelde weg, maar telt zijn kolommen mee', () => {
  const left = { ...player('weg', [colA]), final: null, gone: true };
  const me = player('ik', [[], colA]);
  const result = ranking([me, left]);
  assert.deepEqual(result.map((r) => r.id), ['ik']);
  assert.ok(result[0].total < ranking([me])[0].total);
});
