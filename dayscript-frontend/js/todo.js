Auth.requireAuth();
renderSidebar("todo");

const todoListEl = document.getElementById("todo-list");
const newTodoInput = document.getElementById("new-todo-input");
const addTodoBtn = document.getElementById("add-todo-btn");

function renderTodos(todos) {
  if (!todos || todos.length === 0) {
    todoListEl.innerHTML = `
      <div class="empty-state">
        <div class="icon">✓</div>
        <p>Your list is empty. Add the first thing above.</p>
      </div>
    `;
    return;
  }

  todoListEl.innerHTML = todos.map(t => `
    <div class="todo-item ${t.completed ? "completed" : ""}" data-id="${t.id}">
      <button class="check-circle ${t.completed ? "checked" : ""}" data-action="complete" title="Mark complete">✓</button>
      <span class="todo-text" data-role="text">${escapeHtml(t.task_name)}</span>
      <input class="todo-edit-input field-hidden" data-role="edit-input" type="text" value="${escapeHtml(t.task_name)}" style="display:none; flex:1; padding:8px 10px; border:1.5px solid var(--sage); border-radius:8px; font-family:inherit; font-size:15px;" />
      <div class="todo-controls">
        <button class="btn-icon" data-action="edit" title="Edit">✎</button>
        <button class="btn-icon danger" data-action="delete" title="Delete">✕</button>
      </div>
    </div>
  `).join("");

  todoListEl.querySelectorAll(".todo-item").forEach(item => {
    const id = item.dataset.id;
    const textEl = item.querySelector('[data-role="text"]');
    const inputEl = item.querySelector('[data-role="edit-input"]');

    item.querySelector('[data-action="complete"]').addEventListener("click", async () => {
      try {
        await Api.completeTodo(id);
        loadTodos();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    item.querySelector('[data-action="delete"]').addEventListener("click", async () => {
      if (!confirm("Delete this item?")) return;
      try {
        await Api.deleteTodo(id);
        showToast("Item deleted");
        loadTodos();
      } catch (err) {
        showToast(err.message, true);
      }
    });

    item.querySelector('[data-action="edit"]').addEventListener("click", () => {
      const isEditing = inputEl.style.display !== "none";
      if (isEditing) {
        saveEdit();
      } else {
        textEl.style.display = "none";
        inputEl.style.display = "block";
        inputEl.focus();
        inputEl.select();
      }
    });

    inputEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") saveEdit();
      if (e.key === "Escape") {
        inputEl.value = textEl.textContent;
        inputEl.style.display = "none";
        textEl.style.display = "block";
      }
    });

    async function saveEdit() {
      const newVal = inputEl.value.trim();
      if (!newVal) {
        showToast("Task can't be empty", true);
        return;
      }
      try {
        await Api.updateTodo(id, newVal);
        loadTodos();
      } catch (err) {
        showToast(err.message, true);
      }
    }
  });
}

async function loadTodos() {
  try {
    const todos = await Api.getTodos();
    renderTodos(todos);
  } catch (err) {
    todoListEl.innerHTML = `<p style="color:var(--danger); text-align:center; padding:20px 0;">${escapeHtml(err.message)}</p>`;
  }
}

async function addTodo() {
  const val = newTodoInput.value.trim();
  if (!val) return;
  addTodoBtn.disabled = true;
  try {
    await Api.addTodo(val);
    newTodoInput.value = "";
    loadTodos();
  } catch (err) {
    showToast(err.message, true);
  } finally {
    addTodoBtn.disabled = false;
    newTodoInput.focus();
  }
}

addTodoBtn.addEventListener("click", addTodo);
newTodoInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTodo();
});

loadTodos();