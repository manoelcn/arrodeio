export interface RandomSource {
  next(): number;
}

export const defaultRandomSource: RandomSource = {
  next: () => Math.random(),
};

export function createSequenceRandomSource(sequence: readonly number[]): RandomSource {
  if (sequence.length === 0) {
    throw new Error('Random sequence must contain at least one value.');
  }

  let index = 0;
  return {
    next(): number {
      const value = sequence[index % sequence.length];
      index += 1;
      return value;
    },
  };
}

export function pickRandomIndex(length: number, random: RandomSource): number {
  if (length <= 0) {
    throw new Error('Cannot pick an index from an empty collection.');
  }
  const raw = random.next();
  const clamped = Math.min(Math.max(raw, 0), 0.999999999999);
  return Math.floor(clamped * length);
}

export function shuffleItems<T>(items: readonly T[], random: RandomSource): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = pickRandomIndex(i + 1, random);
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}
