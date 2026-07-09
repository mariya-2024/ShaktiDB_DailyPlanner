Auth.requireAuth();
renderSidebar("reflection");

const journalTextarea = document.getElementById("journal-textarea");
const journalStatus = document.getElementById("journal-status");
const journalDateLabel = document.getElementById("journal-date-label");
const saveBtn = document.getElementById("save-reflection-btn");

let currentDate = null;

function formatDateLabel(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
}

async function loadReflection() {
  journalDateLabel.textContent = formatDateLabel(currentDate);
  journalTextarea.value = "";
  journalStatus.textContent = "Loading…";
  journalTextarea.disabled = true;

  try {
    const entry = await Api.getReflection(currentDate);
    if (entry && entry.reflection) {
      journalTextarea.value = entry.reflection;
      journalStatus.textContent = "Saved entry loaded";
    } else {
      journalStatus.textContent = "A blank page — write whenever you're ready";
    }
  } catch (err) {
    journalStatus.textContent = "";
    showToast(err.message, true);
  } finally {
    journalTextarea.disabled = false;
  }
}

initDateSelector((dateStr) => {
  currentDate = dateStr;
  loadReflection();
});

saveBtn.addEventListener("click", async () => {
  const text = journalTextarea.value.trim();
  if (!text) {
    showToast("Write something before saving", true);
    return;
  }
  saveBtn.disabled = true;
  saveBtn.textContent = "Saving…";
  try {
    await Api.saveReflection(currentDate, text);
    journalStatus.textContent = "Saved";
    showToast("Reflection saved");
  } catch (err) {
    showToast(err.message, true);
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = "Save entry";
  }
});