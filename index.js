// Находим элементы на странице
const display = document.getElementById("display");
const history = document.getElementById("history");
const buttons = document.getElementById("buttons");

// Как показывать операторы на экране
const signs = { "+": "+", "-": "−", "*": "×", "/": "÷" };

// Состояние калькулятора
let current = "0";      // число, которое вводим сейчас
let previous = null;    // первое число
let operator = null;    // выбранная операция
let startNew = false;   // true — следующая цифра начнёт новое число

// Обновить экран
function render() {
  display.textContent = current;
  display.classList.toggle("small", current.length > 12);
  history.textContent = operator ? `${previous} ${signs[operator]}` : "";
}

// Ввод цифры или точки
function inputNumber(value) {
  if (startNew) {
    current = "0";
    startNew = false;
  }
  if (value === "." && current.includes(".")) return; // вторая точка не нужна
  if (current.length >= 15) return;                   // ограничение длины

  if (current === "0" && value !== ".") {
    current = value;
  } else {
    current += value;
  }
}

// Посчитать результат двух чисел
function calculate(a, b, op) {
  if (op === "+") return a + b;
  if (op === "-") return a - b;
  if (op === "*") return a * b;
  if (op === "/") return a / b;
}

// Убираем погрешность, чтобы 0.1 + 0.2 было 0.3
function format(number) {
  return String(Number(number.toPrecision(12)));
}

// Нажали =
function equals() {
  if (operator === null) return;

  const result = calculate(Number(previous), Number(current), operator);
  current = Number.isFinite(result) ? format(result) : "Ошибка";
  previous = null;
  operator = null;
  startNew = true;
}

// Нажали + − × ÷
function chooseOperator(op) {
  // Если уже есть операция и второе число, сначала считаем: 2 + 3 + ...
  if (operator !== null && !startNew) equals();
  if (current === "Ошибка") return;

  previous = format(Number(current));
  operator = op;
  startNew = true;
}

// Кнопка C
function clearAll() {
  current = "0";
  previous = null;
  operator = null;
  startNew = false;
}

// Стереть последнюю цифру
function deleteLast() {
  if (startNew) {
    // Готовый результат стираем целиком, а после выбора операции ничего не делаем
    if (operator === null) clearAll();
    return;
  }
  current = current.slice(0, -1) || "0";
}

// Процент: 50 -> 0.5
function percent() {
  if (current === "Ошибка") return;
  current = format(Number(current) / 100);
  startNew = false;
}

const actions = {
  clear: clearAll,
  delete: deleteLast,
  percent: percent,
  equals: equals,
};

// Клики по кнопкам
buttons.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const { number, operator: op, action } = button.dataset;
  if (number) inputNumber(number);
  if (op) chooseOperator(op);
  if (action) actions[action]();
  render();
});

// Управление с клавиатуры
document.addEventListener("keydown", (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key;

  if (/^[0-9]$/.test(key)) inputNumber(key);
  else if (key === "." || key === ",") inputNumber(".");
  else if (key in signs) chooseOperator(key);
  else if (key === "Enter" || key === "=") equals();
  else if (key === "Backspace") deleteLast();
  else if (key === "Escape") clearAll();
  else if (key === "%") percent();
  else return;

  event.preventDefault();
  render();
});

render();