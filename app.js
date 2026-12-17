const runButton = document.querySelector("#run");
const functionSelect = document.querySelector("#function");
const statusMessage = document.querySelector("#status");
const resultsSection = document.querySelector("#results");
const historyList = document.querySelector("#history");

function addText(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}

function renderCard(label, input, comparison) {
  const card = document.createElement("article");
  card.className = "card";

  addText(card, "h2", label);
  addText(card, "p", `Вход: ${input}`);
  addText(card, "p", `Результат: ${comparison.result}`);
  addText(card, "p", `Вызовов: ${comparison.calls}`);

  const details = document.createElement("details");
  addText(details, "summary", "Показать ход рекурсии");
  const trace = document.createElement("pre");
  trace.textContent = comparison.trace.join("\n");
  details.append(trace);
  card.append(details);

  return card;
}

function addHistoryItem(text) {
  const item = document.createElement("li");
  item.textContent = text;
  historyList.prepend(item);
}

runButton.addEventListener("click", () => {
  const type = functionSelect.value;
  const inputs = [
    document.querySelector("#input1").value.trim(),
    document.querySelector("#input2").value.trim(),
    document.querySelector("#input3").value.trim()
  ];

  resultsSection.replaceChildren();
  statusMessage.textContent = "Вычисляю…";

  try {
    inputs.forEach((input, index) => {
      if (!input) {
        throw new Error(`Заполни поле «Значение ${index + 1}».`);
      }
      if (input.length > 80) {
        throw new Error("Слишком длинный ввод. Используй не более 80 символов.");
      }
    });

    inputs.forEach((input, index) => {
      const comparison = runComparison(type, input);
      const number = index + 1;

      resultsSection.append(
        renderCard(`Значение ${number} — обычная рекурсия`, input, comparison.plain),
        renderCard(`Значение ${number} — с кэшем`, input, comparison.memo)
      );

      addHistoryItem(
        `${type === "gcd" ? "НОД" : "Переворот"}: ${input} → ${comparison.plain.result}`
      );
    });

    statusMessage.textContent = "Готово! Результаты показаны для всех трёх значений.";
  } catch (error) {
    statusMessage.textContent = `Ошибка: ${error.message}`;
  }
});

historyList.addEventListener("click", () => {
  if (historyList.children.length === 0) {
    statusMessage.textContent = "История пока пустая.";
  }
});
