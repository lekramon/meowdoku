export function play(state, solution, action, index) {
  if (!Number.isInteger(index) || index < 0 || index >= state.cells.length || state.hearts <= 0 || solution.every(i => state.cells[i] === 1) || state.cells[index] === 1 || state.mistakes.includes(index)) return state;
  if (!['mark', 'exclude', 'cat'].includes(action)) return state;
  const cells = [...state.cells];
  if (action !== 'cat') {
    cells[index] = action === 'mark' && cells[index] === 2 ? 0 : 2;
    return {...state, cells};
  }
  if (solution.includes(index)) { cells[index] = 1; return {...state, cells}; }
  cells[index] = 2;
  return {...state, cells, hearts: state.hearts - 1, mistakes: [...state.mistakes, index]};
}
