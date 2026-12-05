// Content integrity checks. Run: npm test (Node 22+, type stripping).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { logPart1 } from '../src/content/log-part1.ts';
import { logPart2 } from '../src/content/log-part2.ts';
import * as concept from '../src/content/concept.ts';
import { demoWeek, alternativeLabels } from '../src/content/prototype.ts';

const log = [...logPart1, ...logPart2];
const ns = new Set(log.map((e) => e.n));

test('log entries are numbered 1..51 in order', () => {
  assert.equal(log.length, 51);
  log.forEach((e, i) => assert.equal(e.n, i + 1, `entry at index ${i}`));
});

test('every entry has a title, themes and content', () => {
  for (const e of log) {
    assert.ok(e.title.trim(), `#${e.n} title`);
    assert.ok(e.themes.length >= 1 && e.themes.length <= 3, `#${e.n} themes`);
    assert.ok(e.items.length + (e.open?.length ?? 0) > 0, `#${e.n} is empty`);
    for (const it of e.items) {
      assert.ok(it.text.trim(), `#${e.n} empty item`);
      assert.notEqual(it.status, 'open', `#${e.n}: open points belong in \`open\`, not in items`);
    }
  }
});

test('follow-ups point to a later, existing entry', () => {
  for (const e of log)
    for (const q of e.open ?? [])
      if (q.followUp) {
        assert.ok(ns.has(q.followUp.ref), `#${e.n} → #${q.followUp.ref} does not exist`);
        assert.ok(q.followUp.ref > e.n, `#${e.n} → #${q.followUp.ref} is not later`);
        assert.ok(q.followUp.note.trim(), `#${e.n} follow-up without note`);
      }
});

test('every reference in the narrative content points to a log entry', () => {
  const refs: number[] = [];
  const walk = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object')
      for (const [k, x] of Object.entries(v)) {
        if (k === 'refs') refs.push(...(x as number[]));
        else walk(x);
      }
  };
  walk(concept);
  assert.ok(refs.length > 50);
  for (const r of refs) assert.ok(ns.has(r), `reference #${r} does not exist`);
});

test('the leaderboard example never invents scores', () => {
  assert.deepEqual(concept.leaderboard.people, ['Carsten', 'Benno']);
  assert.ok(!/\d+\s*(xp|punten)/i.test(JSON.stringify(concept.leaderboard)));
});

test('prototype alternatives really are lighter, comparable and more challenging (log #49, #50)', () => {
  const rank = { licht: 0, gemiddeld: 1, zwaar: 2 } as const;
  assert.deepEqual([...alternativeLabels], ['Lichter', 'Vergelijkbaar', 'Uitdagender']);
  for (const slot of demoWeek) {
    const [lighter, same, harder] = slot.alternatives.map((a) => rank[a.effort]);
    const base = rank[slot.effort];
    assert.ok(lighter < base && same === base && harder > base, `slot ${slot.id}`);
  }
});
