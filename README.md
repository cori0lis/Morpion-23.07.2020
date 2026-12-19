# Morpion galactique

Two players share a 3 × 3 tic-tac-toe board in one browser. The Empire plays X and the Rebellion plays O.
The first player to complete a row, column or diagonal wins.

## Start a game

Open [index.html](index.html) directly for offline play. The game uses local scripts, styles and symbols.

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
Use Tab or Shift+Tab to reach a cell. Press Enter or Space to play. Each button identifies its row, column and mark. The status announces the next player or the result in French.

## Start another round

| Control | Effect |
| --- | --- |
| **Recommencer** | Clears the board and move count. Keeps completed rounds. |
| **Reset** | Clears the board and both counters. |

X starts each round. Only a win or draw increases the round count.
Restart twice before playing. Verify that both counters stay at zero.
After a win, try another cell. The result and both counters must stay the same.

## Files

- [index.html](index.html) defines the board, live status and counters.
- [script.js](script.js) handles turns and checks all eight winning lines after each move.
- [style.css](style.css) draws the grid and highlights keyboard focus. [stars.svg](stars.svg) provides the offline background.
- [empire.svg](empire.svg) and [rebel.svg](rebel.svg) supply the player symbols.
