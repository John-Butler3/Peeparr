import { pickSuggestions } from './home-page.component';

describe('pickSuggestions', () => {
  const pool = Array.from({ length: 48 }, (_, i) => i);

  it('picks the number asked for, each once', () => {
    const picked = pickSuggestions(pool, 24);
    expect(picked).toHaveLength(24);
    expect(new Set(picked).size).toBe(24);
  });

  it('differs from one pick to the next, leaning to the best', () => {
    const picks = Array.from({ length: 200 }, () => pickSuggestions(pool, 24));
    expect(new Set(picks.map((p) => p.join(','))).size).toBeGreaterThan(1);
    const shown = (id: number) => picks.filter((p) => p.includes(id)).length;
    expect(shown(0)).toBeGreaterThan(shown(47));
  });
});
