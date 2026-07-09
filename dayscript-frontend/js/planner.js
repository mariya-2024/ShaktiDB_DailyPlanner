Auth.requireAuth();
renderSidebar("planner");

const rowsWrap = document.getElementById("planner-rows");
const addRowBtn = document.getElementById("add-row-btn");
const saveBtn = document.getElementById("save-planner-btn");

let rowCount = 0;
let selectedDate = null;

function addRow(time = "", task = "") {
  rowCount++;
  const row = document.createElement("div");
  row.className = "planner-row";
  row.innerHTML = `
    <span class="row-number">${rowCount}</span>
    <input type="time" value="${time}" />
    <input type="text" placeholder="What are you doing?" value="${task ? escapeHtml(task) : ""}" />
    <button class="btn-icon danger remove-row" type="button" title="Remove row">✕</button>
  `;
  rowsWrap.appendChild(row);

  row.querySelector(".remove-row").addEventListener("click", () => {
    row.remove();
    renumberRows();
  });
}

function renumberRows() {
  const rows = rowsWrap.querySelectorAll(".planner-row");
  rows.forEach((row, i) => {
    row.querySelector(".row-number").textContent = i + 1;
  });
  rowCount = rows.length;
}

addRowBtn.addEventListener("click", () => addRow());

initDateSelector((dateStr) => {
  selectedDate = dateStr;
});

// Start with two blank rows to invite input, per the brief.
addRow();
addRow();

saveBtn.addEventListener("click", async () => {
  const rows = rowsWrap.querySelectorAll(".planner-row");
  const tasks = [];

  for (const row of rows) {
    const time = row.querySelector('input[type="time"]').value;
    const task = row.querySelector('input[type="text"]').value.trim();
    if (time && task) {
      tasks.push({ time, task });
    }
  }

  if (tasks.length === 0) {
    showToast("Add a time and task to at least one row", true);
    return;
  }

  saveBtn.disabled = true;
  saveBtn.textContent = "Saving…";

  try {
    for (const t of tasks) {
      await Api.addPlannerTask(selectedDate, `${t.time}:00`, t.task);
    }
    showToast(`Saved ${tasks.length} task${tasks.length > 1 ? "s" : ""} for ${selectedDate}`);
    rowsWrap.innerHTML = "";
    rowCount = 0;
    addRow();
    addRow();
  } catch (err) {
    showToast(err.message, true);
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Save schedule";
  }
});