import {
  createSequenceRandomSource,
  defaultRandomSource,
  pickRandomIndex,
  type RandomSource,
} from './randomSource';

describe('RandomSource boundary', () => {
  it('replays deterministic values in sequence and wraps around', () => {
    const random: RandomSource = createSequenceRandomSource([0.1, 0.75]);

    expect(random.next()).toBe(0.1);
    expect(random.next()).toBe(0.75);
    expect(random.next()).toBe(0.1);
  });

  it('picks deterministic indices within bounds', () => {
    const random = createSequenceRandomSource([0, 0.5, 0.9999]);

    expect(pickRandomIndex(4, random)).toBe(0);
    expect(pickRandomIndex(4, random)).toBe(2);
    expect(pickRandomIndex(4, random)).toBe(3);
  });

  it('defaultRandomSource returns values in [0, 1)', () => {
    const value = defaultRandomSource.next();
    expect(value).toBeGreaterThanOrEqual(0);
    expect(value).toBeLessThan(1);
  });
});
