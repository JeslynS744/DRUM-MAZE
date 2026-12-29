/**
 * Predefined 2D grid maps for Drum Maze levels.
 * Cell values:
 *   0 = PATH
 *   1 = WALL
 *   2 = START
 *   3 = EXIT
 */
window.DrumMaze = window.DrumMaze || {};

window.DrumMaze.CELL = {
  PATH: 0,
  WALL: 1,
  START: 2,
  EXIT: 3,
};

window.DrumMaze.LEVELS = {
  1: {
    id: 1,
    name: "Level 1 - Rhythm Training",
    bpm: 90,
    // 12 cols x 9 rows — valid route from (1,1) to (10,7)
    grid: [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 2, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1],
      [1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1],
      [1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1],
      [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
  },
  2: {
    id: 2,
    name: "Level 2 - Rhythm Challenge",
    bpm: 120,
    // 16 cols x 11 rows — valid route from (1,1) to (14,9)
    grid: [
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 2, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1],
      [1, 0, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1],
      [1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1],
      [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1],
      [1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    ],
    // Predefined fair & predictable ping-pong patrol paths on open path cells
    blockers: [
      {
        id: "b1",
        path: [
          { col: 1, row: 3 },
          { col: 6, row: 3 },
        ],
        speed: 1.6, // cells per second
      },
      {
        id: "b2",
        path: [
          { col: 5, row: 5 },
          { col: 8, row: 5 },
        ],
        speed: 1.4,
      },
      {
        id: "b3",
        path: [
          { col: 12, row: 7 },
          { col: 12, row: 9 },
        ],
        speed: 1.2,
      },
    ],
  },
};
