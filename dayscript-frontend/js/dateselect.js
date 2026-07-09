// ============================================
// DayScript — shared Month / Day / Year selector
// Expects #sel-month, #sel-day, #sel-year in the page.
// Call initDateSelector(onChange) once; onChange(dateStr)
// fires on load and whenever the user changes any selector.
// dateStr is always "YYYY-MM-DD".
// ============================================
const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

function daysInMonth(month, year) {
  return new Date(year, month, 0).getDate();
}

function pad2(n) { return String(n).padStart(2, "0"); }

function initDateSelector(onChange) {
  const monthEl = document.getElementById("sel-month");
  const dayEl = document.getElementById("sel-day");
  const yearEl = document.getElementById("sel-year");

  const today = new Date();
  const state = {
    month: today.getMonth() + 1,
    day: today.getDate(),
    year: today.getFullYear()
  };

  monthEl.innerHTML = MONTH_NAMES
    .map((name, i) => `<option value="${i + 1}">${name}</option>`)
    .join("");

  const yearStart = today.getFullYear() - 5;
  const yearEnd = today.getFullYear() + 5;
  let yearOptions = "";
  for (let y = yearStart; y <= yearEnd; y++) {
    yearOptions += `<option value="${y}">${y}</option>`;
  }
  yearEl.innerHTML = yearOptions;

  function rebuildDays() {
    const total = daysInMonth(state.month, state.year);
    if (state.day > total) state.day = total;
    let opts = "";
    for (let d = 1; d <= total; d++) {
      opts += `<option value="${d}">${d}</option>`;
    }
    dayEl.innerHTML = opts;
    dayEl.value = state.day;
  }

  function currentDateStr() {
    return `${state.year}-${pad2(state.month)}-${pad2(state.day)}`;
  }

  rebuildDays();
  monthEl.value = state.month;
  yearEl.value = state.year;

  monthEl.addEventListener("change", () => {
    state.month = parseInt(monthEl.value, 10);
    rebuildDays();
    onChange(currentDateStr());
  });
  yearEl.addEventListener("change", () => {
    state.year = parseInt(yearEl.value, 10);
    rebuildDays();
    onChange(currentDateStr());
  });
  dayEl.addEventListener("change", () => {
    state.day = parseInt(dayEl.value, 10);
    onChange(currentDateStr());
  });

  onChange(currentDateStr());

  return { getDate: currentDateStr };
}