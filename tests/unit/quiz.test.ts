/// <reference types="jest" />
/**
 * The riddles of the release set are never empty (docs/FEEDBACK.md 3, the validator's quizIssues in
 * tools/scenarios/build-index.mjs): docs/E2E.md E2E-QUIZ-01…05. Checked on the generated (normalised) scenarios.
 */
import SET from '../../content/release-1.0.json';
import type { CanonScenario, CanonStep } from '@/story/types';

const rel = (SET as { animals: Record<string, string[]> }).animals;
const load = (id: string) => require(`../../src/story/generated/scenarios/${id}.json`) as CanonScenario;
const cases: [string, string, CanonStep[], CanonScenario][] = Object.entries(rel).flatMap(([id, vs]) => {
  const s = load(id);
  return vs.map((v) => [id, v, s.variants.find((x) => x.id === v)!.steps, s] as [string, string, CanonStep[], CanonScenario]);
});

describe.each(cases)('%s.%s', (id, _v, steps, s) => {
  it('sort: no basket is one of the things to sort, both baskets get something (E2E-QUIZ-01)', () => {
    for (const st of steps.filter((x) => x.mechanic === 'sort')) {
      const baskets = (st.groups ?? []).map((g) => g.pic?.slug ?? g.key);
      for (const it of st.items ?? []) expect(baskets).not.toContain(it.slug ?? it.key);
      for (let g = 0; g < (st.groups ?? []).length; g++) expect((st.items ?? []).some((it) => it.group === g)).toBe(true);
    }
  });
  it('match: no pair is a picture with itself (E2E-QUIZ-02)', () => {
    for (const st of steps.filter((x) => x.mechanic === 'match'))
      for (const [a, b] of st.pairs ?? []) expect(a.slug ?? a.key).not.toBe(b.slug ?? b.key);
  });
  it('find/hide: one right answer among 2–4, and the answer is not the home standing beside (E2E-QUIZ-03)', () => {
    for (const st of steps.filter((x) => x.mechanic === 'find' || x.mechanic === 'hide')) {
      const opts = st.options ?? [];
      expect(opts.length).toBeGreaterThanOrEqual(2);
      expect(opts.length).toBeLessThanOrEqual(4);
      const right = opts.filter((o) => (st.answers ?? []).includes(o.key));
      expect(right.length).toBeGreaterThanOrEqual(1);
      if (s.home) for (const o of right) expect(o.slug).not.toBe(s.home);
    }
  });
  it('choose: 2–4 options (E2E-QUIZ-04)', () => {
    for (const st of steps.filter((x) => x.mechanic === 'choose')) {
      expect((st.options ?? []).length).toBeGreaterThanOrEqual(2);
      expect((st.options ?? []).length).toBeLessThanOrEqual(4);
    }
  });
  it('count/lights: 1–10 things (E2E-QUIZ-05)', () => {
    for (const st of steps.filter((x) => x.mechanic === 'count' || x.mechanic === 'lights')) {
      const n = st.n ?? 3;
      expect(n).toBeGreaterThanOrEqual(1);
      expect(n).toBeLessThanOrEqual(10);
    }
    expect(id).toBeTruthy();
  });
});
