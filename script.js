
const tasks = [
  { name: "Excel / Word / PowerPoint", start: "20:00", end: "21:00" },
  { name: "Accounting Practice", start: "21:00", end: "22:00" },
  { name: "English Practice", start: "23:00", end: "00:00" },
  { name: "Trading Education", start: "02:00", end: "04:00" }
];

const STORAGE = "disciplineAI_v2";
const LOGS = "disciplineAI_weekly";

function today() {
  const d = new Date();
  return d.getFullYear() + "-" +
    String(d.getMonth() + 1).padStart(2, "0") + "-" +
    String(d.getDate()).padStart(2, "0");
}

let saved = JSON.parse(localStorage.getItem(STORAGE) || "{}");
let logs = JSON.parse(localStorage.getItem(LOGS) || "[]");

if (saved.date && saved.date !== today()) {
  logs.push({
    date: saved.date,
    completed: (saved.completed || []).length,
    score: Math.round((saved.completed || []).length / tasks.length * 100)
  });
  logs = logs.slice(-30);
}

if (saved.date !== today()) {
  saved = { date: today(), completed: [], warned: [], notified: [] };
}

saved.completed = saved.completed || [];
saved.warned = saved.warned || [];
saved.notified = saved.notified || [];

function save() {
  localStorage.setItem(STORAGE, JSON.stringify(saved));
  localStorage.setItem(LOGS, JSON.stringify(logs));
}

function score() {
  return Math.round(saved.completed.length / tasks.length * 100);
}

const taskList = document.getElementById("taskList");
const progressFill = document.getElementById("progressFill");
const progressText = document.getElementById("progressText");
const coachMessage = document.getElementById("coachMessage");

// Add notification and report areas
document.querySelector(".tasks").insertAdjacentHTML("afterend", `
  <section>
    <h3>Daily Discipline Score</h3>
    <h2 id="dailyScore">0 / 100</h2>
    <button id="notifyButton">Enable Reminders</button>
    <p id="reminderStatus">Reminders are not enabled yet.</p>
  </section>

  <section>
    <h3>Weekly Performance</h3>
    <p id="weeklyReport">Complete tasks to build your report.</p>
  </section>
`);

function renderTasks() {
  taskList.innerHTML = "";

  tasks.forEach((task, index) => {
    const done = saved.completed.includes(index);

    const div = document.createElement("div");
    div.className = "task" + (done ? " done" : "");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = done;

    const span = document.createElement("span");
    span.textContent = task.name + " (" +
      task.start + "–" + task.end + ")";

    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        saved.completed.push(index);
      } else {
        saved.completed = saved.completed.filter(i => i !== index);
      }

      save();
      renderTasks();
      updateCoach();
    });

    div.append(checkbox, span);
    taskList.appendChild(div);
  });

  updateProgress();
  updateReport();
}

function updateProgress() {
  const percentage = score();

  progressFill.style.width = percentage + "%";
  progressText.textContent = percentage + "% Completed";
  document.getElementById("dailyScore").textContent =
    percentage + " / 100";
}

function updateCoach() {
  const percentage = score();
  const now = new Date();
  const current = now.getHours() * 60 + now.getMinutes();

  const missed = tasks.some((task, index) => {
    const [h, m] = task.end.split(":").map(Number);
    const end = h * 60 + m;
    return current >= end &&
      !saved.completed.includes(index);
  });

  if (percentage === 100) {
    coachMessage.textContent =
      "Excellent! You completed every task. Discipline wins!";
  } else if (missed) {
    coachMessage.textContent =
      "You missed a scheduled task. Stop delaying. Make a recovery plan and complete what you can.";
  } else {
    coachMessage.textContent =
      "You have completed " + saved.completed.length +
      " of 4 tasks. Focus on your next task. No unnecessary delays!";
  }
}

function updateReport() {
  const lastSeven = logs.filter(log => {
    const days = (Date.now() - new Date(log.date + "T00:00:00").getTime())
      / 86400000;
    return days >= 0 && days < 7;
  });

  const total = lastSeven.reduce((sum, log) => sum + log.score, 0)
    + score();

  const count = lastSeven.length + 1;
  const average = Math.round(total / count);

  document.getElementById("weeklyReport").textContent =
    "Recorded days: " + count +
    " | Average discipline score: " + average + "/100";
}

function sendNotice(title, message) {
  if ("Notification" in window &&
      Notification.permission === "granted") {
    new Notification(title, { body: message });
  }
}

document.getElementById("notifyButton").addEventListener("click",
  async () => {
    if (!("Notification" in window)) {
      document.getElementById("reminderStatus").textContent =
        "Notifications are not supported in this browser.";
      return;
    }

    const permission = await Notification.requestPermission();

    document.getElementById("reminderStatus").textContent =
      permission === "granted"
        ? "Notifications enabled. Keep the app open for reminders."
        : "Notifications were not allowed. Enable them in browser settings.";
  }
);

function checkReminders() {
  const now = new Date();
  const current = now.getHours() * 60 + now.getMinutes();

  tasks.forEach((task, index) => {
    const [h, m] = task.start.split(":").map(Number);
    const start = h * 60 + m;

    if (current === start &&
        !saved.notified.includes(index) &&
        !saved.completed.includes(index)) {
      saved.notified.push(index);
      save();
      sendNotice("DISCIPLINE AI", "Time to start: " + task.name);
    }

    const [eh, em] = task.end.split(":").map(Number);
    const end = (eh === 0 && em === 0) ? 1440 : eh * 60 + em;

    const taskEnded = end === 1440
  ? current === 0
  : current >= end;

if (taskEnded &&
        !saved.completed.includes(index) &&
        !saved.warned.includes(index)) {
      saved.warned.push(index);
      save();
      sendNotice("Missed task warning", task.name +
        " was not marked complete. Make a recovery plan.");
    }
  });

  updateCoach();
}

renderTasks();
updateCoach();
checkReminders();

// Check the schedule every minute while the app is open
setInterval(() => {
  if (saved.date !== today()) {
    location.reload();
    return;
  }
  checkReminders();
}, 30000);
