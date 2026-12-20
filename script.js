"use strict";

const board = document.querySelector("#board");
const message = document.querySelector("#status");
const promptLabel = document.querySelector("#prompt");
const symbol = document.querySelector("#player");
const notice = document.querySelector("#alert");
const icons = { X: "empire.svg", O: "rebel.svg" };
const moves = document.querySelector("#moves");
const rounds = document.querySelector("#rounds");
const marks = Array(9).fill("");
let finished = false;
let completed = 0;

function position(index) {
  return "Ligne " + (Math.floor(index / 3) + 1) + ", colonne " + (index % 3 + 1);
}

function describe(cell, index) {
  cell.setAttribute("aria-label", position(index) + ", " + (marks[index] || "vide"));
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
  const played = marks.filter(Boolean).length;
  const player = played % 2 === 0 ? "X" : "O";
  if (marks[index]) {
    notice.textContent = "La case est déjà occupée !";
    message.textContent = "Case occupée. À " + player + " de jouer.";
    return;
  }

  marks[index] = player;
  describe(cells[index], index);
  const turn = played + 1;
  moves.textContent = String(turn);
  const move = player + ", " + position(index) + ". ";
  const win = winningLine(marks);
  if (!win && turn < 9) {
    showTurn(player === "X" ? "O" : "X", move);
    return;
  }

  finished = true;
  rounds.textContent = String(++completed);
  // Keep one tab stop for reviewing the final board with the arrow keys.
  for (const cell of cells) {
    cell.setAttribute("aria-disabled", "true");
    if (cell !== cells[0]) cell.tabIndex = -1;
  }
  if (win) {
    promptLabel.textContent = "Victoire de";
    notice.textContent = player === "X" ? "L’Empire contre-attaque !" : "La Rébellion a gagné !";
    for (const index of win) {
      cells[index].setAttribute("aria-description", "Alignement gagnant de " + player + ".");
    }
    const [a, b] = win;
    const direction = b - a === 1 ? "ligne " + (a / 3 + 1)
      : b - a === 3 ? "colonne " + (a + 1)
      : a === 0 ? "diagonale descendante" : "diagonale montante";
    message.textContent = move + "Victoire de " + player + " en " + turn + " coups, " + direction + ".";
  } else {
    promptLabel.textContent = "Match nul !";
    symbol.hidden = true;
    notice.textContent = "";
    message.textContent = move + "Match nul !";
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
  if (event.altKey || event.metaKey || event.shiftKey) return;
  if (event.ctrlKey && event.key !== "Home" && event.key !== "End") return;
  if (event.repeat && event.key === "Enter") {
    event.preventDefault();
    return;
  }
  const index = cells.indexOf(event.target);
  if (index < 0) return;
  const column = index % 3;
  switch (event.key) {
    case "Home": cells[event.ctrlKey ? 0 : index - column].focus(); break;
    case "End": cells[event.ctrlKey ? 8 : index - column + 2].focus(); break;
    case "ArrowUp": cells[index - 3]?.focus(); break;
    case "ArrowDown": cells[index + 3]?.focus(); break;
    case "ArrowLeft": if (column > 0) cells[index - 1].focus(); break;
    case "ArrowRight": if (column < 2) cells[index + 1].focus(); break;
    default: return;
  }
  event.preventDefault();
});

function restart(clearScore) {
  if (clearScore) completed = 0;
  moves.textContent = "0";
  rounds.textContent = String(completed);
  cells.forEach((cell, index) => {
    if (finished) {
      cell.removeAttribute("aria-disabled");
      cell.removeAttribute("aria-description");
      cell.removeAttribute("tabindex");
    }
    if (marks[index]) {
      marks[index] = "";
      describe(cell, index);
    }
  });
  finished = false;
  showTurn("X", clearScore ? "Scores effacés. " : "Nouvelle manche. ");
  cells[0].focus();
}

document.querySelector("#restart").addEventListener("click", () => restart(false));
document.querySelector("#reset").addEventListener("click", () => restart(true));

const stars = document.querySelector("#stars");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let animateStars = !reducedMotion.matches;
let pausedByPlayer = false;

function updateStars() {
  if (animateStars) document.body.classList.add("star-layers");
  document.body.classList.toggle("stars-moving", animateStars && !document.hidden);
  stars.setAttribute("aria-pressed", String(animateStars));
  stars.title = animateStars ? "Mettre les étoiles en pause" : "Animer les étoiles";
}

stars.disabled = false;
stars.addEventListener("click", () => {
  animateStars = !animateStars;
  pausedByPlayer = !animateStars;
  updateStars();
});
reducedMotion.addEventListener("change", () => {
  animateStars = !pausedByPlayer && !reducedMotion.matches;
  updateStars();
});
document.addEventListener("visibilitychange", updateStars);
updateStars();
