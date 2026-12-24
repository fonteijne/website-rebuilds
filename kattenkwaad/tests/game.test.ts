import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATS } from '../src/cats.ts';
import { blockedByCats, conflicts, isSolved } from '../src/game/board.ts';
import { generate, isConnected, seededRandom } from '../src/game/generator.ts';
import { getHint } from '../src/game/hint.ts';
import { award, BOWL, newRewards, pickVisitor, weekOf, type Rewards } from '../src/game/rewards.ts';
import { analyse, findSolutions } from '../src/game/solver.ts';
import { CAT, CROSS, EMPTY, type Puzzle, type TierId } from '../src/game/types.ts';

const AMOUNT: Record<TierId, number> = { makkelijk: 300, gemiddeld: 300, lastig: 120, duivels: 30 };
const levels = (Object.keys(AMOUNT) as TierId[]).flatMap((tier) =>
  Array.from({ length: AMOUNT[tier] }, (_, i) => generate(tier, i + 1)),
);
const empty = (p: Puzzle) => new Array<number>(p.n * p.n).fill(EMPTY);
const answerOf = (p: Puzzle) => {
  const cells = empty(p);
  p.solution.forEach((col, row) => (cells[row * p.n + col] = CAT));
  return cells;
};
/** Onafhankelijk van de spelcode: probeer alle opstellingen en tel de geldige. */
function bruteForce({ n, regions }: Puzzle): number {
  let count = 0;
  const visit = (cols: number[]) => {
    if (cols.length === n) {
      if (new Set(cols.map((col, row) => regions[row * n + col])).size === n) count++;
      return;
    }
    for (let col = 0; col < n; col++) {
      if (cols.includes(col) || (cols.length && Math.abs(cols.at(-1)! - col) < 2)) continue;
      visit([...cols, col]);
    }
  };
  visit([]);
  return count;
}

test('elk level is geldig, heeft één oplossing en is zonder gokken oplosbaar', () => {
  for (const p of levels) {
    const name = `${p.tier}:${p.level}`;
    assert.equal(p.regions.length, p.n * p.n, name);
    for (let region = 0; region < p.n; region++) {
      const cells = p.regions.flatMap((r, cell) => (r === region ? [cell] : []));
      assert.ok(isConnected(cells, p.n), `${name}: gebied ${region} hangt niet samen`);
    }
    assert.ok(isSolved(answerOf(p), p), name);
    assert.deepEqual(findSolutions(p, 2), [p.solution], name);
    assert.ok(analyse(p).solved, name);
  }
});

test('uniciteit klopt ook volgens een los geschreven brute-force', () => {
  for (const p of levels.filter(({ level }) => level <= 12)) assert.equal(bruteForce(p), 1, `${p.tier}:${p.level}`);
});

test('levels blijven gelijk tussen versies', () => {
  // Faalt dit na een wijziging, dan krijgen spelers onder hetzelfde nummer een ander level.
  const print = (tier: TierId) => generate(tier, 1).regions.join('');
  assert.deepEqual(
    { makkelijk: print('makkelijk'), gemiddeld: print('gemiddeld'), lastig: print('lastig'), duivels: print('duivels') },
    SNAPSHOT,
  );
});

for (const autoCross of [true, false]) {
  test(`hints lossen elk level foutloos op (automatische kruisjes: ${autoCross})`, () => {
    for (const p of levels) {
      const random = seededRandom(`hint:${p.tier}:${p.level}`);
      const answer = answerOf(p);
      // Begin halverwege: willekeurige goede kruisjes en katten staan er al.
      const cells = answer.map((state) => (random() > 0.25 ? EMPTY : state === CAT ? CAT : CROSS)) as number[];
      for (let turn = 0; !isSolved(cells, p); turn++) {
        assert.ok(turn < 200, 'hints blijven hangen');
        const hint = getHint(p, cells, autoCross);
        assert.ok(hint?.type === 'step', `${p.tier}:${p.level} heeft geen hint`);
        const { place, remove } = hint.step;
        assert.ok(place !== undefined || remove.length > 0);
        if (place !== undefined) {
          assert.equal(answer[place], CAT);
          cells[place] = CAT;
        }
        for (const cell of remove) {
          assert.notEqual(answer[cell], CAT, 'hint sluit een goed vakje uit');
          cells[cell] = CROSS;
        }
      }
    }
  });
}

test('hints wijzen fouten eerst aan', () => {
  const p = generate('makkelijk', 1);
  const wrong = answerOf(p).findIndex((state) => state !== CAT);
  const right = p.solution[2] + 2 * p.n;
  const withCat = empty(p);
  withCat[wrong] = CAT;
  withCat[right] = CROSS;
  assert.deepEqual(getHint(p, withCat, true), { type: 'wrongCat', cells: [wrong] });
  withCat[wrong] = EMPTY;
  assert.deepEqual(getHint(p, withCat, true), { type: 'wrongCross', cells: [right] });
});

test('conflicten: rij, kolom, gebied en schuin rakend, maar niet verderop schuin', () => {
  const grid = { n: 4, regions: [0, 0, 1, 1, 0, 2, 2, 1, 3, 3, 2, 2, 3, 3, 3, 2] };
  const bad = (...cats: number[]) => {
    const cells = new Array<number>(16).fill(EMPTY);
    cats.forEach((cell) => (cells[cell] = CAT));
    return [...conflicts(cells, grid)].sort((a, b) => a - b);
  };
  assert.deepEqual(bad(0, 3), [0, 3]);
  assert.deepEqual(bad(0, 12), [0, 12]);
  assert.deepEqual(bad(1, 4), [1, 4]);
  assert.deepEqual(bad(0, 5), [0, 5]);
  assert.deepEqual(bad(0, 10), []);
  const cells = new Array<number>(16).fill(EMPTY);
  cells[0] = CAT;
  assert.deepEqual([...blockedByCats(cells, grid)].sort((a, b) => a - b), [1, 2, 3, 4, 5, 8, 12]);
});

const win = { tier: 'makkelijk', seconds: 60, hints: 0, today: new Date(2026, 11, 24) } as const;

test('beloning: brokjes tellen op, de bak loopt over en levert één kat op', () => {
  const calm = () => 0.99;
  const first = award(newRewards, win, CATS, calm);
  assert.equal(first.outcome.bowlAfter, 4);
  assert.equal(first.outcome.cat, null);
  const second = award(first.rewards, { ...win, seconds: 50 }, CATS, calm);
  assert.equal(second.outcome.bowlAfter, 0);
  assert.ok(second.outcome.cat);
  assert.equal(second.rewards.cats[second.outcome.cat], 1);
  assert.deepEqual([first.outcome.record, second.outcome.record], [false, true]);
  const withHint = award(newRewards, { ...win, hints: 2 }, CATS, calm);
  assert.equal(withHint.outcome.bowlAfter, 3);
  const lucky = award({ ...newRewards, bowl: 5 }, { ...win, tier: 'duivels' }, CATS, () => 0);
  assert.ok(lucky.outcome.cat && lucky.rewards.bowl < BOWL);
  assert.deepEqual(second.rewards.fresh, [second.outcome.cat]);
  const helped = award(second.rewards, { ...win, seconds: 1, hints: 3 }, CATS, calm);
  assert.equal(helped.outcome.record, false);
  assert.equal(helped.rewards.best.makkelijk, 50);
});

test('beloning: er raken nooit brokjes kwijt, ook niet als alles tegelijk valt', () => {
  const full: Rewards = { ...newRewards, bowl: 5, days: ['2026-12-21', '2026-12-22'] };
  for (const random of [() => 0, () => 0.99]) {
    const { rewards, outcome } = award(full, { ...win, tier: 'duivels' }, CATS, random);
    const earned = outcome.treats.reduce((sum, { amount }) => sum + amount, 0);
    assert.equal(rewards.bowl, full.bowl + earned - BOWL);
    assert.ok(rewards.bowl < BOWL);
  }
});

test('album: geen dubbele kat zolang er nog onbekende zijn, daarna komen bekenden terug', () => {
  const random = seededRandom('album');
  const known: Rewards['cats'] = {};
  for (let i = 0; i < CATS.length; i++) known[pickVisitor(known, CATS, random)] = 1;
  assert.equal(Object.keys(known).length, CATS.length);
  assert.equal(new Set(CATS.map(({ id }) => id)).size, CATS.length);
  assert.ok(known[pickVisitor(known, CATS, random)]);
});

test('speeldagen: extraatje op de derde dag van de week, week begint op maandag', () => {
  assert.deepEqual([weekOf(win.today)[0], weekOf(win.today)[6]], ['2026-12-21', '2026-12-27']);
  assert.equal(weekOf(new Date(2026, 11, 27))[0], '2026-12-21');
  let rewards: Rewards = { ...newRewards, days: ['2026-12-20'] };
  const reasons = [21, 21, 23, 24, 25].map((day) => {
    const result = award(rewards, { ...win, today: new Date(2026, 11, day) }, CATS, () => 0.99);
    rewards = result.rewards;
    return result.outcome.treats.some(({ reason }) => reason === 'week');
  });
  assert.deepEqual(reasons, [false, false, false, true, false]);
  assert.deepEqual(rewards.days, ['2026-12-21', '2026-12-23', '2026-12-24', '2026-12-25']);
});

const SNAPSHOT = {
  makkelijk: '222244223344222344215355115555155550',
  gemiddeld: '1133000411000511100551610225666022566662556666222',
  lastig: '5567444455677244556772335666623355666630166666301616666011166000',
  duivels: '331111166311111166311111166331111064331771066381777766888877777588277777552227777',
};
