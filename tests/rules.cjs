const assert = require("node:assert/strict");
const { test } = require("node:test");
const { winningLine } = require("../rules.js");

test("all complete games stop at the first win or draw", () => {
  const board = Array(9).fill("");
  const results = { X: 0, O: 0, draw: 0 };
  function visit(turn) {
    const win = winningLine(board);
    if (win) {
      const winner = turn % 2 ? "X" : "O";
      assert.ok(win.every(i => board[i] === winner));
      results[winner]++;
      return;
    }
    if (turn === 9) {
      results.draw++;
      return;
    }
    for (let i = 0; i < board.length; i++) {
      if (board[i]) continue;
      board[i] = turn % 2 ? "O" : "X";
      visit(turn + 1);
      board[i] = "";
    }
  }
  visit(0);
  assert.deepEqual(results, { X: 131184, O: 77904, draw: 46080 });
});
