import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CELLS, COLORS, COLS, LETTERS } from '../src/lib/board.ts';
import {
  canAdd,
  confirmTurn,
  isFinished,
  isGame,
  newGame,
  passTurn,
  score,
  toggleCell,
  toggleJoker,
  undo,
  type Game,
} from '../src/lib/game.ts';

/** 'H1' -> index */
const at = (name: string) => LETTERS.indexOf(name[0]) + (Number(name[1]) - 1) * COLS;
const ats = (names: string) => names.split(' ').map(at);

function pick(game: Game, names: string): Game {
  for (const i of ats(names)) {
    const step = toggleCell(game, i);
    assert.equal(step.error, undefined, `${names}: ${step.error}`);
    game = step.game;
  }
  return game;
}
const turn = (game: Game, names: string) => confirmTurn(pick(game, names)).game;
const cross = (game: Game, on: (c: (typeof CELLS)[number]) => boolean): Game => ({
  ...game,
  crossed: game.crossed.map((v, i) => v || on(CELLS[i])),
});

test('het blad klopt: 21 vakjes en 3 sterren per kleur, elke kleur in elke kolom', () => {
  for (const color of COLORS) {
    const cells = CELLS.filter((c) => c.color === color);
    assert.equal(cells.length, 21);
    assert.equal(cells.filter((c) => c.star).length, 3);
    assert.equal(new Set(cells.map((c) => c.col)).size, COLS);
  }
  for (let col = 0; col < COLS; col++)
    assert.equal(CELLS.filter((c) => c.star && c.col === col).length, 1);
});

test('beginstand telt -22, zoals op het voorbeeld', () => {
  assert.deepEqual(score(newGame()), { bonus: 0, columns: 0, jokers: 8, stars: 30, total: -22 });
});

test('eerste beurt moet in kolom H beginnen', () => {
  assert.ok(toggleCell(newGame(), at('A1')).error);
  assert.ok(toggleCell(newGame(), at('G1')).error);
  assert.equal(toggleCell(newGame(), at('H1')).error, undefined);
});

test('voorbeeld uit de spelregels: 5 gele vakjes H6 I6 H7 I7 J7', () => {
  const game = turn(newGame(), 'H6 I6 H7 I7 J7');
  assert.equal(game.crossed.filter(Boolean).length, 5);
  assert.deepEqual(game.openings, [true, false, false]);
});

test('niet meer dan 5 vakjes per beurt', () => {
  // H3 I3 J3 I2 zijn rood; maak een blok van 6: rood D6 E6 F6 G6 G7 F5
  let game = cross(newGame(), (c) => c.index === at('E5'));
  game = pick(game, 'E6 D6 F6 G6 G7');
  const step = toggleCell(game, at('F5'));
  assert.match(step.error!, /Maximaal 5/);
  assert.equal(step.game.pending.length, 5);
});

test('diagonaal en andere kleur sluiten niet aan', () => {
  const game = turn(newGame(), 'H4 H5');
  assert.equal(canAdd(game, at('G4')), true);
  assert.equal(canAdd(game, at('G3')), false); // diagonaal van H4
  const picking = pick(game, 'G4');
  assert.equal(canAdd(picking, at('G3')), false); // groen naast blauw
  assert.equal(canAdd(picking, at('G5')), true);
});

test('nieuwe vakjes mogen aan kruisjes van een andere kleur grenzen', () => {
  assert.equal(toggleCell(turn(newGame(), 'H4 H5'), at('I4')).error, undefined);
});

test('ander geldig beginvakje start een nieuwe keuze', () => {
  assert.deepEqual(pick(newGame(), 'H4 G4 H6').pending, [at('H6')]);
});

test('weghalen laat nooit een ongeldige keuze achter', () => {
  const game = pick(newGame(), 'H6 I6 I7 J7');
  const step = toggleCell(game, at('I6')); // H6 los van I7-J7, alleen H6 is verankerd
  assert.deepEqual(step.game.pending, [at('H6')]);
});

test('jokers: maximaal 2 per beurt, alleen met vakjes, kosten 1 punt', () => {
  let game = toggleJoker(toggleJoker(newGame(), 0).game, 5).game;
  assert.ok(toggleJoker(game, 1).error);
  assert.ok(confirmTurn(game).error);
  assert.ok(passTurn(game).error);
  game = turn(game, 'H2');
  assert.equal(score(game).jokers, 6);
  assert.ok(toggleJoker(game, 0).error);
});

test('passen telt als beurt', () => {
  let game = newGame();
  for (let i = 0; i < 4; i++) game = passTurn(game).game;
  assert.deepEqual(game.openings, [true, true, true]);
  assert.equal(game.history.length, 4);
});

test('ongedaan maken zet de beurt weer open en behoudt claims van anderen', () => {
  let game = turn(toggleJoker(newGame(), 0).game, 'H4 H5');
  game = { ...game, colTaken: game.colTaken.map((_, i) => i === 3) };
  game = undo(game);
  assert.deepEqual(game.pending, ats('H4 H5'));
  assert.deepEqual(game.pendingJokers, [0]);
  assert.equal(game.openings[0], false);
  assert.equal(game.colTaken[3], true);
  assert.equal(score(game).total, -22);
  game = undo(game);
  assert.deepEqual(game.pending, []);
  assert.equal(undo(game), game);
});

test('kolompunten: eerste krijgt hoog, latere laag', () => {
  const game = cross(newGame(), (c) => c.col === 0 || c.col === 7);
  assert.equal(score(game).columns, 6);
  assert.equal(score(game).stars, 26);
  const later = { ...game, colTaken: game.colTaken.map(() => true) };
  assert.equal(score(later).columns, 3);
});

test('kleurbonus 5 of 3 en einde bij tweede kleur', () => {
  const one = cross(newGame(), (c) => c.color === 'g');
  assert.equal(score(one).bonus, 5);
  assert.equal(isFinished(one), false);
  const two = { ...cross(one, (c) => c.color === 'b'), colorTaken: [false, false, true, false, false] };
  assert.equal(score(two).bonus, 8);
  assert.equal(isFinished(two), true);
  assert.ok(toggleCell(two, at('H2')).error);
  assert.ok(passTurn(two).error);
});

test('maximale score is 5x5 + kolommen + 8 jokers', () => {
  const s = score(cross(newGame(), () => true));
  assert.equal(s.total, 25 + 41 + 8);
});

test('opgeslagen data wordt gevalideerd', () => {
  assert.equal(isGame(JSON.parse(JSON.stringify(turn(newGame(), 'H4 H5')))), true);
  assert.equal(isGame(null), false);
  assert.equal(isGame({ ...newGame(), crossed: [] }), false);
  assert.equal(isGame({ ...newGame(), pending: [999] }), false);
  assert.equal(isGame({ ...newGame(), history: [{}] }), false);
});
