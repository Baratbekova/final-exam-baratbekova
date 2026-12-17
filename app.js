const SUPABASE_URL = "https://klazcpgimbopkavwesig.supabase.co";
const SUPABASE_KEY = "sb_publishable_kF6i9ioX6O_tINrPMeNqTw_9YQreSSX";
const runButton = document.querySelector("#run");
const functionSelect = document.querySelector("#function");
const statusMessage = document.querySelector("#status");
const resultsSection = document.querySelector("#results");
const historyList = document.querySelector("#history");

const runsUrl = `${SUPABASE_URL}/rest/v1/runs`;

function addText(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  parent.append(element);
  return element;
}

function renderCard(title, input, comparison) {
  const card = document.createElement("article");
  card.className = "card";

  addText(card, "h2", title);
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

async function saveRuns(rows) {
  const response = await fetch(runsUrl, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal"
    },
    body: JSON.stringify(rows)
  });

  if (!response.ok) {
    throw new Error(`Не удалось сохранить записи: ${await response.text()}`);
  }
}

async function loadHistory() {
  const url =
    `${runsUrl}?select=function_name,input_value,plain_result,created_at` +
    "&order=created_at.desc&limit=10";

  const response = await fetch(url, {
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`
    }
  });

  if (!response.ok) {
    throw new Error(`Не удалось загрузить историю: ${await response.text()}`);
  }

  const rows = await response.json();
  historyList.replaceChildren();

  rows.forEach(row => {
    const item = document.createElement("li");
    const functionName = row.function_name === "gcd" ? "НОД" : "Переворот";
    item.textContent = `${functionName}: ${row.input_value} → ${row.plain_result}`;
    historyList.append(item);
  });
}

runButton.addEventListener("click", async () => {
  const type = functionSelect.value;
  const inputs = [
    document.querySelector("#input1").value.trim(),
    document.querySelector("#input2").value.trim(),
    document.querySelector("#input3").value.trim()
  ];

  resultsSection.replaceChildren();

  try {
    inputs.forEach((input, index) => {
      if (!input) throw new Error(`Заполни поле «Значение ${index + 1}».`);
      if (input.length > 80) throw new Error("Ввод должен быть не длиннее 80 символов.");
    });

    const rows = inputs.map((input, index) => {
      const comparison = runComparison(type, input);
      const number = index + 1;

      resultsSection.append(
        renderCard(`Значение ${number} — обычная рекурсия`, input, comparison.plain),
        renderCard(`Значение ${number} — с кэшем`, input, comparison.memo)
      );

      return {
        function_name: type,
        input_value: input,
        plain_result: String(comparison.plain.result),
        memo_result: String(comparison.memo.result),
        plain_calls: comparison.plain.calls,
        memo_calls: comparison.memo.calls
      };
    });

    statusMessage.textContent = "Сохраняю результаты…";
    await saveRuns(rows);
    await loadHistory();
    statusMessage.textContent = "Готово! Результаты сохранены в истории.";
  } catch (error) {
    statusMessage.textContent = `Ошибка: ${error.message}`;
  }
});

loadHistory().catch(error => {
  statusMessage.textContent = error.message;
});
