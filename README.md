# Morpion galactique

Two players share a 3 × 3 tic-tac-toe board in one browser. The Empire plays X and the Rebellion plays O.
The first player to complete a row, column or diagonal wins.

## Start a game

Open [index.html](index.html) directly for offline play. The game uses local scripts, styles and symbols.

The stars drift at two speeds. Click the **red heart** next to the copyright to pause or resume them.
They start paused if your device requests reduced motion. Switching to another tab also pauses the animation.
A pause you choose with the heart stays in effect through changes to system motion settings.

To serve the game locally, run this command from the project directory with Python 3.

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
Use **Tab** to reach the board. Move with the **arrow keys** or with **Tab** and **Shift+Tab**.
Press **Enter** or **Space** to play. Each button identifies its row, column and mark.
Use **Home** or **End** to jump to the first or last cell in a row.
Hold **Ctrl** with either key to reach the first or last cell of the board.
The status announces the last move, next player or winning line in French.
The three cells on that line also have an accessible description of the win.
After a win or draw, press **Tab** to reach **Recommencer**.
Press **Shift+Tab** to return to the first cell. Use the arrow keys to review the final board without changing the score.

## Start another round

| Control | Effect |
| --- | --- |
| **Recommencer** | Clears the board and move count. Keeps completed rounds. |
| **Reset** | Clears the board and both counters. |

X starts each round. Only a win or draw increases the round count.
Restart twice before playing. Verify that both counters stay at zero.
After a win, try another cell. The result and both counters must stay the same.

## Explain the design

**X owns all four corners. O owns the four edge centers. X plays the center.
Which line does the game announce? Why would a draw rule based only on the move count fail?**

<details>
<summary>Check your reasoning</summary>

X completes both diagonals. [winningLine](rules.js) uses `find()` to return the first match,
the diagonal from top left to bottom right. This gives one announcement but omits the other line.
[play](script.js) checks for a win before declaring a draw on move nine.

Start a fresh game. Number the cells 1 through 9 from left to right, then top to bottom.
Play `1, 2, 3, 4, 7, 6, 9, 8, 5`. Expect one completed round and **diagonale descendante**.

</details>

## Run the browser tests

The [tests](tests/game.cjs) use Node.js and Playwright. They check offline play, keyboard controls, scoring, all winning lines and star motion.
Run these commands from the project directory. The first run downloads Playwright, Chromium and WebKit.

```sh
deps=$(mktemp -d)
npm install --prefix "$deps" playwright@1.66.1
"$deps/node_modules/.bin/playwright" install chromium webkit --only-shell
NODE_PATH="$deps/node_modules" node --test --test-concurrency=1 tests/*.cjs
```

The [appearance test](tests/appearance.cjs) compares nine screenshot hashes on
the matching macOS platform, Chromium build and system fonts. Other builds skip
the screenshot comparison. Set `BOARD_DIR` to an existing folder to inspect the images.
Use `RECORD_BOARD=1` only to record a reviewed reference. Star positions are fixed
for screenshots only. The game test checks live movement separately.

## Files

- [index.html](index.html) defines the board, live status and counters.
- [script.js](script.js) handles turns and controls.
- [rules.js](rules.js) checks all eight lines. Run `node --test tests/rules.cjs` to enumerate all 255,168 complete games without a browser.
- [style.css](style.css) draws the grid and highlights keyboard focus. It animates [distant stars](stars.svg) and [nearby stars](stars-near.svg).
- [empire.svg](empire.svg) and [rebel.svg](rebel.svg) supply the player symbols.
