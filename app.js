// Exercice 4.1 — opérations entre deux nombres
let selectedOperation = '+';
const firstNumber = document.querySelector('#first-number');
const secondNumber = document.querySelector('#second-number');
const quickResult = document.querySelector('#quick-result');
const quickExpression = document.querySelector('#quick-expression');
const quickError = document.querySelector('#quick-error');

function formatNumber(value) {
  if (!Number.isFinite(value)) return 'Erreur';
  return Number(value.toPrecision(12)).toString();
}

document.querySelectorAll('.operation').forEach((button) => {
  button.addEventListener('click', () => {
    selectedOperation = button.dataset.operation;
    document.querySelectorAll('.operation').forEach((item) => item.classList.toggle('active', item === button));
  });
});

document.querySelector('#quick-form').addEventListener('submit', (event) => {
  event.preventDefault();
  quickError.textContent = '';
  if (firstNumber.value === '' || secondNumber.value === '') {
    quickError.textContent = 'Saisis les deux nombres pour faire le calcul.';
    return;
  }
  const a = Number(firstNumber.value);
  const b = Number(secondNumber.value);
  if (selectedOperation === '/' && b === 0) {
    quickError.textContent = 'La division par zéro est impossible.';
    quickResult.textContent = '—';
    return;
  }
  const result = ({ '+': () => a + b, '-': () => a - b, '*': () => a * b, '/': () => a / b })[selectedOperation]();
  const symbol = selectedOperation === '*' ? '×' : selectedOperation === '/' ? '÷' : selectedOperation;
  quickResult.textContent = formatNumber(result);
  quickExpression.textContent = `${formatNumber(a)} ${symbol} ${formatNumber(b)} = ${formatNumber(result)}`;
});

// Exercice 4.2 — calculatrice avec clavier et prise en charge du clavier physique
const display = document.querySelector('#calc-display');
const history = document.querySelector('#calc-history');
const calcError = document.querySelector('#calc-error');
let current = '0';
let stored = null;
let pendingOperation = null;
let replaceCurrent = false;
let finished = false;

function show() {
  display.textContent = current;
  history.textContent = stored !== null && pendingOperation ? `${formatNumber(stored)} ${displayOperator(pendingOperation)}` : '\u00a0';
}
function displayOperator(op) { return op === '*' ? '×' : op === '/' ? '÷' : op; }
function clearError() { calcError.textContent = ''; }
function inputDigit(digit) {
  clearError();
  if (replaceCurrent || finished) { current = digit; replaceCurrent = false; finished = false; }
  else if (current === '0') current = digit;
  else if (current.replace('-', '').length < 14) current += digit;
  show();
}
function chooseOperation(operation) {
  clearError();
  const value = Number(current);
  if (stored !== null && pendingOperation && !replaceCurrent) {
    const result = calculate(stored, value, pendingOperation);
    if (!Number.isFinite(result)) { calcError.textContent = 'La division par zéro est impossible.'; resetCalculator(); return; }
    current = formatNumber(result);
  }
  stored = Number(current);
  pendingOperation = operation;
  replaceCurrent = true;
  finished = false;
  document.querySelectorAll('.key.operator').forEach((button) => button.classList.toggle('selected', button.dataset.key === operation));
  show();
}
function calculate(a, b, operation) {
  if (operation === '+') return a + b;
  if (operation === '-') return a - b;
  if (operation === '*') return a * b;
  if (operation === '/') return b === 0 ? NaN : a / b;
  return b;
}
function equals() {
  if (stored === null || !pendingOperation) return;
  const a = stored;
  const b = Number(current);
  const operation = pendingOperation;
  const result = calculate(a, b, operation);
  if (!Number.isFinite(result)) {
    calcError.textContent = 'La division par zéro est impossible.';
    current = 'Erreur';
  } else {
    history.textContent = `${formatNumber(a)} ${displayOperator(operation)} ${formatNumber(b)} =`;
    current = formatNumber(result);
    finished = true;
  }
  stored = null;
  pendingOperation = null;
  replaceCurrent = true;
  document.querySelectorAll('.key.operator').forEach((button) => button.classList.remove('selected'));
  show();
}
function resetCalculator() {
  current = '0'; stored = null; pendingOperation = null; replaceCurrent = false; finished = false;
  document.querySelectorAll('.key.operator').forEach((button) => button.classList.remove('selected'));
  show();
}
function handleKey(key) {
  if (/^\d$/.test(key)) return inputDigit(key);
  if (['+', '-', '*', '/'].includes(key)) return chooseOperation(key);
  if (key === 'Enter' || key === '=') return equals();
  if (key === '.' || key === ',') {
    clearError();
    if (replaceCurrent || finished) { current = '0.'; replaceCurrent = false; finished = false; }
    else if (!current.includes('.')) current += '.';
    return show();
  }
  if (key === 'Escape') { clearError(); history.textContent = '\u00a0'; return resetCalculator(); }
  if (key === 'Backspace') {
    clearError();
    if (replaceCurrent || finished) { current = '0'; replaceCurrent = false; finished = false; }
    else current = current.length > 1 ? current.slice(0, -1) : '0';
    return show();
  }
  if (key === '%') {
    clearError(); current = formatNumber(Number(current) / 100); replaceCurrent = false; finished = false; return show();
  }
}
document.querySelector('.keypad').addEventListener('click', (event) => {
  const button = event.target.closest('.key');
  if (!button) return;
  const key = button.dataset.key;
  if (key === 'clear') { clearError(); history.textContent = '\u00a0'; resetCalculator(); }
  else if (key === 'sign') { clearError(); current = formatNumber(Number(current) * -1); show(); }
  else if (key === 'percent') handleKey('%');
  else if (key === 'delete') handleKey('Backspace');
  else if (key === 'decimal') handleKey('.');
  else if (key === 'equals') handleKey('=');
  else handleKey(key);
});
document.addEventListener('keydown', (event) => {
  if (event.target instanceof HTMLInputElement) return;
  if (/^\d$/.test(event.key) || ['+', '-', '*', '/', 'Enter', '=', '.', ',', 'Escape', 'Backspace', '%'].includes(event.key)) {
    event.preventDefault(); handleKey(event.key);
  }
});
show();
