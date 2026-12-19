"use strict";

const board = document.querySelector("#board");
const message = document.querySelector("#status");
const moves = document.querySelector("#moves");
const rounds = document.querySelector("#rounds");
const lines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6]
];
const marks = Array(9).fill("");
let turn = 0;
let finished = false;
let completed = 0;

function describe(cell, index) {
  const position = "Ligne " + (Math.floor(index / 3) + 1) + ", colonne " + (index % 3 + 1);
  cell.setAttribute("aria-label", position + ", " + (marks[index] || "vide"));
  cell.textContent = marks[index];
  cell.dataset.mark = marks[index];
}

function play(index) {
  if (finished) return;
  const player = turn % 2 === 0 ? "X" : "O";
  if (marks[index]) {
    message.textContent = "Case occupée. À " + player + " de jouer.";
    return;
  }

  marks[index] = player;
  describe(cells[index], index);
  moves.textContent = String(++turn);
  const win = lines.find(line => line.every(i => marks[i] === player));
  if (!win && turn < 9) {
    message.textContent = "À " + (player === "X" ? "O" : "X") + " de jouer.";
    return;
  }

  finished = true;
  rounds.textContent = String(++completed);
  for (const cell of cells) cell.setAttribute("aria-disabled", "true");
  if (win) {
    for (const i of win) cells[i].classList.add("win");
    message.textContent = "Victoire de " + player + " en " + turn + " coups !";
  } else {
    message.textContent = "Match nul !";
  }
}

const cells = marks.map((_, index) => {
  const cell = document.createElement("button");
  cell.type = "button";
  describe(cell, index);
  cell.addEventListener("click", () => play(index));
  board.append(cell);
  return cell;
});

function restart(clearScore) {
  finished = false;
  turn = 0;
  if (clearScore) completed = 0;
  moves.textContent = "0";
  rounds.textContent = String(completed);
  marks.fill("");
  cells.forEach((cell, index) => {
    cell.removeAttribute("aria-disabled");
    cell.classList.remove("win");
    describe(cell, index);
  });
  message.textContent = clearScore ? "Scores effacés. À X de jouer." : "Nouvelle manche. À X de jouer.";
  cells[0].focus();
}

document.querySelector("#restart").addEventListener("click", () => restart(false));
document.querySelector("#reset").addEventListener("click", () => restart(true));
