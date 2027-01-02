// Puzzle state is deliberately independent of both the stamps and the project IDs.
export const moves = ['charge', 'turn', 'pair'];
export const skies = ['luna', 'snow', 'sun', 'aurora', 'night', 'dusk'];

// The star and the atlas are separate locks. Once the first is solved, a
// mistake with the scenery can never send a reader back to the home page.
export function constellation(step, source, choice) {
  const start = step < 3 ? 0 : 3;
  if (step === skies.length || source !== (start ? 'paper' : 'spell')) return step;
  if (choice === skies[step]) return step + 1;
  return choice === skies[start] ? start + 1 : start;
}

// Clockwise ports numbered from north. Each tile connects its rotation to
// either the adjacent port (elbow) or opposite port (straight).
export const bends = [2, 1, 1, 1, 1, 2, 1, 2, 1];
export const setup = [1, 0, 2, 3, 1, 1, 1, 0, 2];

export function trace(tiles) {
  const path = [];
  let cell = 0, from = 3;
  while (cell >= 0 && cell < 9 && !path.includes(cell)) {
    const a = tiles[cell] % 4, b = (a + bends[cell]) % 4;
    if (a !== from && b !== from) break;
    const next = a === from ? b : a;
    path.push(cell);
    if (cell === 2 && next === 1) return { path, solved: path.length === 9 };
    if ((next === 1 && cell % 3 === 2) || (next === 3 && cell % 3 === 0)) break;
    from = (next + 2) % 4;
    cell += [-3, 1, 3, -1][next];
  }
  return { path, solved: false };
}

// Two visual patterns. Mirror the first, then read the mirror backwards.
// There is no timing gate, so the same puzzle works without motion or sound.
export const patterns = ['LRLL', 'RLLRL'];
export function mirror(round) {
  const beats = [...patterns[round]];
  if (round === 1) beats.reverse();
  return beats.map(beat => beat === 'L' ? 'R' : 'L').join('');
}

export function restorePuzzle(id, saved) {
  const replay = saved?.replay === true;
  const { step, round, cells, actions, taps } = saved || {};
  switch (id) {
    case 'fire':
      return { replay, step: Number.isInteger(step) && step >= 0 && step <= skies.length ? step : 0 };
    case 'spire':
      return { replay, actions: moves.filter(name => Array.isArray(actions) && actions.includes(name)) };
    case 'portal':
      return { replay, cells: Array.isArray(cells) && cells.length === bends.length &&
        cells.every(value => Number.isInteger(value) && value >= 0 && value < 4) ? cells.slice() : setup.slice() };
    case 'rhythm': {
      const level = round === 1 ? 1 : 0;
      return { replay, round: level, taps: typeof taps === 'string' && mirror(level).startsWith(taps) ? taps : '' };
    }
  }
}
