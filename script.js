"use strict";

const board = document.querySelector("#board");
const message = document.querySelector("#status");
const promptLabel = document.querySelector("#prompt");
const symbol = document.querySelector("#player");
const notice = document.querySelector("#alert");
const icons = { X: "empire.svg", O: "rebel.svg" };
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
  cell.replaceChildren();
  if (marks[index]) {
    const icon = new Image();
    icon.src = icons[marks[index]];
    icon.alt = marks[index];
    cell.append(icon);
  }
}

function showTurn(player, announcement = "") {
  promptLabel.textContent = "C'est au tour de :";
  symbol.hidden = false;
  symbol.src = icons[player];
  symbol.alt = player;
  notice.textContent = "";
  message.textContent = announcement + "À " + player + " de jouer.";
}

function play(index) {
  if (finished) return;
  const player = turn % 2 === 0 ? "X" : "O";
  if (marks[index]) {
    notice.textContent = "La case est déjà occupée !";
    message.textContent = "Case occupée. À " + player + " de jouer.";
    return;
  }

  marks[index] = player;
  describe(cells[index], index);
  moves.textContent = String(++turn);
  const win = lines.find(line => line.every(i => marks[i] === player));
  if (!win && turn < 9) {
    showTurn(player === "X" ? "O" : "X");
    return;
  }

  finished = true;
  rounds.textContent = String(++completed);
  for (const cell of cells) {
    cell.setAttribute("aria-disabled", "true");
    cell.tabIndex = -1;
  }
  if (win) {
    promptLabel.textContent = "Victoire de";
    notice.textContent = player === "X" ? "L’Empire contre-attaque !" : "La Rébellion a gagné !";
    message.textContent = "Victoire de " + player + " en " + turn + " coups !";
  } else {
    promptLabel.textContent = "Match nul !";
    symbol.hidden = true;
    notice.textContent = "";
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

board.addEventListener("keydown", event => {
  if (finished || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const index = cells.indexOf(event.target);
  if (index < 0) return;
  const column = index % 3;
  switch (event.key) {
    case "ArrowUp": cells[index - 3]?.focus(); break;
    case "ArrowDown": cells[index + 3]?.focus(); break;
    case "ArrowLeft": if (column > 0) cells[index - 1].focus(); break;
    case "ArrowRight": if (column < 2) cells[index + 1].focus(); break;
    default: return;
  }
  event.preventDefault();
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
    cell.removeAttribute("tabindex");
    describe(cell, index);
  });
  showTurn("X", clearScore ? "Scores effacés. " : "Nouvelle manche. ");
  cells[0].focus();
}

document.querySelector("#restart").addEventListener("click", () => restart(false));
document.querySelector("#reset").addEventListener("click", () => restart(true));

const stars = document.querySelector("#stars");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let animateStars = !reducedMotion.matches;

function updateStars() {
  if (animateStars) document.body.classList.add("star-layers");
  document.body.classList.toggle("stars-moving", animateStars && !document.hidden);
  stars.setAttribute("aria-pressed", String(animateStars));
  stars.title = animateStars ? "Mettre les étoiles en pause" : "Animer les étoiles";
}

stars.disabled = false;
stars.addEventListener("click", () => {
  animateStars = !animateStars;
  updateStars();
});
reducedMotion.addEventListener("change", () => {
  animateStars = !reducedMotion.matches;
  updateStars();
});
document.addEventListener("visibilitychange", updateStars);
updateStars();
