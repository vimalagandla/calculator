const display = document.querySelector("#display");
const history = document.querySelector("#history");
const keys = document.querySelector(".keys");
const themeToggle = document.querySelector("#theme-toggle");

let current = "0";
let previous = null;
let operator = null;
let shouldResetDisplay = false;

const symbols = { "/": "÷", "*": "×", "-": "−", "+": "+", "%": "%" };

function updateDisplay() {
  display.textContent = current;
  history.textContent = previous !== null && operator ? `${previous} ${symbols[operator]}` : "\u00A0";
}

function inputNumber(number) {
  if (current === "Error" || shouldResetDisplay) {
    current = number;
    shouldResetDisplay = false;
  } else if (current === "0") {
    current = number;
  } else if (current.length < 14) {
    current += number;
  }
}

function inputDecimal() {
  if (current === "Error" || shouldResetDisplay) {
    current = "0.";
    shouldResetDisplay = false;
  } else if (!current.includes(".")) {
    current += ".";
  }
}

function calculate() {
  const first = Number(previous);
  const second = Number(current);
  let result;

  if (operator === "+") result = first + second;
  if (operator === "-") result = first - second;
  if (operator === "*") result = first * second;
  if (operator === "/") result = second === 0 ? NaN : first / second;
  if (operator === "%") result = second === 0 ? NaN : first % second;

  return Number.isFinite(result) ? String(Number(result.toFixed(10))) : "Error";
}

function chooseOperator(nextOperator) {
  if (current === "Error") return;
  if (operator && !shouldResetDisplay) {
    current = calculate();
    previous = current;
  } else {
    previous = current;
  }
  operator = nextOperator;
  shouldResetDisplay = true;
}

function equals() {
  if (!operator || previous === null || current === "Error") return;
  const expression = `${previous} ${symbols[operator]} ${current} =`;
  current = calculate();
  history.textContent = expression;
  previous = null;
  operator = null;
  shouldResetDisplay = true;
}

function clear() {
  current = "0";
  previous = null;
  operator = null;
  shouldResetDisplay = false;
}

function removeLast() {
  if (shouldResetDisplay || current === "Error") {
    current = "0";
    shouldResetDisplay = false;
  } else {
    current = current.length > 1 ? current.slice(0, -1) : "0";
  }
}

function handleAction(action, value) {
  if (action === "number") inputNumber(value);
  if (action === "decimal") inputDecimal();
  if (action === "operator") chooseOperator(value);
  if (action === "equals") equals();
  if (action === "clear") clear();
  if (action === "delete") removeLast();
  updateDisplay();
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (button) handleAction(button.dataset.action, button.dataset.value);
});

document.addEventListener("keydown", (event) => {
  const { key } = event;
  if (/^\d$/.test(key)) handleAction("number", key);
  else if (key === ".") handleAction("decimal");
  else if (["+", "-", "*", "/", "%"].includes(key)) handleAction("operator", key);
  else if (key === "Enter" || key === "=") { event.preventDefault(); handleAction("equals"); }
  else if (key === "Backspace") handleAction("delete");
  else if (key === "Escape") handleAction("clear");
});

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light");
  themeToggle.setAttribute("aria-label", document.body.classList.contains("light") ? "Use dark color theme" : "Use light color theme");
});

updateDisplay();
