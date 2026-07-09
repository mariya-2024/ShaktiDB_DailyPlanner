// ============================================
// DayScript — API helper
// ============================================
// Change this if your backend runs on a different host/port.
const API_BASE = "http://localhost:3000/api";

const Auth = {
  getToken() {
    return localStorage.getItem("dayscript_token");
  },
  getUser() {
    const raw = localStorage.getItem("dayscript_user");
    return raw ? JSON.parse(raw) : null;
  },
  setSession(token, user) {
    localStorage.setItem("dayscript_token", token);
    localStorage.setItem("dayscript_user", JSON.stringify(user));
  },
  clearSession() {
    localStorage.removeItem("dayscript_token");
    localStorage.removeItem("dayscript_user");
  },
  isLoggedIn() {
    return !!this.getToken();
  },
  // Call at the top of every protected page.
  requireAuth() {
    if (!this.isLoggedIn()) {
      window.location.href = "index.html";
    }
  },
  logout() {
    this.clearSession();
    window.location.href = "index.html";
  }
};

// Core request wrapper. Adds JWT header automatically when present.
// On 401, clears session and bounces to login.
async function apiRequest(path, { method = "GET", body } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = Auth.getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
  } catch (networkError) {
    throw new Error("Can't reach the server. Is the backend running?");
  }

  if (response.status === 401) {
    Auth.clearSession();
    window.location.href = "index.html";
    throw new Error("Session expired. Please log in again.");
  }

  let data = null;
  const text = await response.text();
  if (text) {
    try { data = JSON.parse(text); } catch (_) { data = null; }
  }

  if (!response.ok) {
    const message = (data && data.message) || "Something went wrong";
    throw new Error(message);
  }

  return data;
}

const Api = {
  register: (name, email, password) =>
    apiRequest("/auth/register", { method: "POST", body: { name, email, password } }),

  login: (email, password) =>
    apiRequest("/auth/login", { method: "POST", body: { email, password } }),

  addPlannerTask: (plan_date, task_time, task_name) =>
    apiRequest("/planner", { method: "POST", body: { plan_date, task_time, task_name } }),

  getPlannerTasks: (date) =>
    apiRequest(`/planner/${date}`),

  updatePlannerTask: (id, plan_date, task_time, task_name) =>
    apiRequest(`/planner/${id}`, { method: "PUT", body: { plan_date, task_time, task_name } }),

  completePlannerTask: (id) =>
    apiRequest(`/planner/${id}/complete`, { method: "PUT" }),

  deletePlannerTask: (id) =>
    apiRequest(`/planner/${id}`, { method: "DELETE" }),

  getReflection: (date) =>
    apiRequest(`/reflections/${date}`),

  saveReflection: (reflection_date, reflection) =>
    apiRequest("/reflections", { method: "POST", body: { reflection_date, reflection } }),

  addTodo: (task_name) =>
    apiRequest("/todos", { method: "POST", body: { task_name } }),

  getTodos: () =>
    apiRequest("/todos"),

  updateTodo: (id, task_name) =>
    apiRequest(`/todos/${id}`, { method: "PUT", body: { task_name } }),

  completeTodo: (id) =>
    apiRequest(`/todos/${id}/complete`, { method: "PUT" }),

  deleteTodo: (id) =>
    apiRequest(`/todos/${id}`, { method: "DELETE" })
};

// Small toast helper reused across pages.
function showToast(message, isError = false) {
  let toast = document.getElementById("global-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "global-toast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = "toast show" + (isError ? " error" : "");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.className = "toast" + (isError ? " error" : "");
  }, 2600);
}