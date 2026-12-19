# Morpion galactique

Two players share a 3 × 3 tic-tac-toe board in one browser. The Empire plays X and the Rebellion plays O.
The first player to complete a row, column or diagonal wins.

## Start a game

The game loads jQuery 3.5.1 from an external server. It needs a network connection for that script.
The star background also comes from an external server.

Run this command from the project directory with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the game](http://127.0.0.1:8000/). Press **Ctrl+C** in the terminal to stop the server.

## Try a five-move win

1. Reload the page. X starts.
2. Click the top-left cell. Click it again to see the occupied-cell warning. The move count stays at one.
3. Click the middle-left cell, then the top-middle cell.
4. Click the center cell, then the top-right cell. X wins the top row on move five.

The game declares a draw when all nine cells are full and neither player has a line.
The board currently requires a pointer.

## Start another round

| Control | Effect |
| --- | --- |
| **Recommencer** | Clears the board and move count. Increases the game count even if the round was incomplete. |
| **Reset** | Clears the board and both counters. |

Both buttons keep the next player. Reload the page to start with X and zero counters.

## Files

- [index.html](index.html) defines the nine cells, status messages and counters.
- [script.js](script.js) handles turns and checks all eight winning lines from move five onward.
- [style.css](style.css) draws the grid and highlights cells under the pointer.
- [empire.svg](empire.svg) and [rebel.svg](rebel.svg) supply the player symbols.
