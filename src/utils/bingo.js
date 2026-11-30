// All 12 possible winning lines on a 5x5 grid.
// The grid is a flat array of 25 cells (index 0 to 24).
// Row 0 = [0,1,2,3,4], Row 1 = [5,6,7,8,9], etc.
// Col 0 = [0,5,10,15,20], Col 1 = [1,6,11,16,21], etc.
// Diag1 = top-left to bottom-right, Diag2 = top-right to bottom-left

export const ALL_LINES = [
  // 5 rows
  [0, 1, 2, 3, 4],
  [5, 6, 7, 8, 9],
  [10, 11, 12, 13, 14],
  [15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24],
  // 5 columns
  [0, 5, 10, 15, 20],
  [1, 6, 11, 16, 21],
  [2, 7, 12, 17, 22],
  [3, 8, 13, 18, 23],
  [4, 9, 14, 19, 24],
  // 2 diagonals
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20],
]

// grid: array of 25 numbers (the player's arrangement, e.g. [7, 3, 15, ...])
// calledNumbers: Set of numbers that have been called so far
// Returns how many of the 12 lines are fully struck (all 5 numbers in that line are in calledNumbers)
export function countCompletedLines(grid, calledNumbers) {
  return ALL_LINES.filter(line =>
    // Every index in this line: look up grid[index] and check if it's been called
    line.every(idx => calledNumbers.has(grid[idx]))
  ).length
}

// Returns which specific lines are completed (array of line arrays)
// Used to highlight completed lines on the grid
export function getCompletedLines(grid, calledNumbers) {
  return ALL_LINES.filter(line =>
    line.every(idx => calledNumbers.has(grid[idx]))
  )
}

// Returns true if a cell at gridIndex is part of any completed line
// Used to visually highlight/strike cells that form a completed line
export function isCellInCompletedLine(gridIndex, completedLines) {
  return completedLines.some(line => line.includes(gridIndex))
}

// Shuffle an array using Fisher-Yates algorithm.
// Used to: randomize turn order, and optionally auto-fill a grid.
// Creates a copy so the original array is not mutated.
export function shuffle(array) {
  const arr = [...array]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

// The 5 BINGO letters. Each completed line crosses off the next letter.
// completedCount: how many lines this player has completed (0–5+)
// Returns array of booleans: [B crossed?, I crossed?, N crossed?, G crossed?, O crossed?]
export function getBingoLetterStatus(completedCount) {
  return ['B', 'I', 'N', 'G', 'O'].map((_, i) => i < completedCount)
}
