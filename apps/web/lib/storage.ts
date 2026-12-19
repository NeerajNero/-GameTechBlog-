// Whole GB inputs. Keep the reserve arithmetic in hundredths of a GB so
// exact fits don't lose a slot to floating-point rounding.
export function planStorage(capacity: number, used: number, games: number, size: number, reserve: number) {
  const library = games * size;
  const budget = capacity * (100 - reserve) - used * 100;
  const buffer = capacity * reserve / 100;
  const scale = Math.max(capacity, used + library + buffer);
  return {
    library,
    buffer,
    margin: (budget - library * 100) / 100,
    slots: Math.max(0, Math.floor(budget / (size * 100))),
    minimum: Math.ceil((used + library) * 100 / (100 - reserve)),
    reservePercent: buffer / scale * 100,
    usedPercent: used / scale * 100,
    gamePercent: library / scale * 100
  };
}
