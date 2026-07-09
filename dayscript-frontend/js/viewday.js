Auth.requireAuth();
renderSidebar("viewday");

const dayContent = document.getElementById("day-content");
const editOverlay = document.getElementById("edit-overlay");
const editTime = document.getElementById("edit-time");
const editTask = document.getElementById("edit-task");
let currentEditId = null;
let currentDate = null;

function formatTimeDisplay(t) {
  // t looks like "09:00:00"
  const [hStr, mStr] = t.split(":");
  let h = parseInt(hStr, 10);
  const suffix = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${mStr} ${suffix}`;
}

function renderTasks(tasks) {
  if (!tasks || tasks.length === 0) {
    dayContent.innerHTML = `
      <div class="card empty-state">
        <div class="icon">◇</div>
        <p>Nothing planned for this day yet.</p>
        <p style="margin-top:6px;"><a href="planner.html" class="btn-text">Go set up a schedule →</a></p>
      </div>
    `;
    return;
  }

  dayContent.innerHTML = `
    <div class="card">
      <div class="timeline">
        ${tasks.map(t => `
          <div class="timeline-item ${t.completed ? "completed" : ""}" data-id="${t.id}">
            <div class="timeline-dot">${t.completed ? "✓" : ""}</div>
            <div class="timeline-card">
              <div class="timeline-info">
                <span class="timeline-time">${formatTimeDisplay(t.task_time)}</span>
                <span class="timeline-task">${escapeHtml(t.task_name)}</span>
              </div>
              <div class="timeline-controls">
                <button class="check-circle ${t.completed ? "checked" : ""}" data-action="complete" title="Mark complete">✓</button>
                <button class="btn-icon" data-action="edit" title="Edit">✎</button>
                <button class="btn-icon danger" data-action="delete" title="Delete">✕</button>
              </div>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;

  dayContent.querySelectorAll(".timeline-item").forEach(item => {
    const id = item.dataset.id;
    const task = tasks.find(t => String(t.id) === id);

    item.querySelector('[data-action="complete"]').addEventListener("click", async () => {
      try {
        await Api.completePlannerTask(id);
        showToast("Task marked complete");
        loadDay();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    item.querySelector('[data-action="delete"]').addEventListener("click", async () => {
      if (!confirm(`Delete "${task.task_name}"?`)) return;
      try {
        await Api.deletePlannerTask(id);
        showToast("Task deleted");
        loadDay();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    item.querySelector('[data-action="edit"]').addEventListener("click", () => {
      currentEditId = id;
      editTime.value = task.task_time.slice(0, 5);
      editTask.value = task.task_name;
      editOverlay.style.display = "flex";
    });
  });
}

async function loadDay() {
  dayContent.innerHTML = `<div class="card"><p style="color:var(--muted); text-align:center; margin:20px 0;">Loading…</p></div>`;
  try {
    const tasks = await Api.getPlannerTasks(currentDate);
    renderTasks(tasks);
  } catch (err) {
    dayContent.innerHTML = `<div class="card"><p style="color:var(--danger); text-align:center;">${escapeHtml(err.message)}</p></div>`;
  }
}

initDateSelector((dateStr) => {
  currentDate = dateStr;
  loadDay();
});

document.getElementById("edit-cancel").addEventListener("click", () => {
  editOverlay.style.display = "none";
  currentEditId = null;
});

document.getElementById("edit-save").addEventListener("click", async () => {
  const time = editTime.value;
  const task = editTask.value.trim();
  if (!time || !task) {
    showToast("Time and task are both required", true);
    return;
  }
  try {
    await Api.updatePlannerTask(currentEditId, currentDate, `${time}:00`, task);
    showToast("Task updated");
    editOverlay.style.display = "none";
    loadDay();
  } catch (err) {
    showToast(err.message, true);
  }
});