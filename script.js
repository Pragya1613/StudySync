/* ================= TIMER ================= */

let totalSeconds = 0;
let timerInterval;

const timer = document.getElementById("timer");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");

const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const clearAllBtn = document.getElementById("clearAll");
const searchInput = document.getElementById("searchInput");

function updateTimer() {
  const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
  const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  timer.textContent = `${hrs}:${mins}:${secs}`;
}

startBtn.onclick = () => {
  if (!timerInterval) {
    timerInterval = setInterval(() => {
      totalSeconds++;
      updateTimer();
    }, 1000);
  }
};

pauseBtn.onclick = () => {
  clearInterval(timerInterval);
  timerInterval = null;
};

resetBtn.onclick = () => {
  clearInterval(timerInterval);
  timerInterval = null;
  totalSeconds = 0;
  updateTimer();
};


/* ================= TASK STORAGE ================= */

function getTasks() {
  return JSON.parse(localStorage.getItem("tasks")) || [];
}

function saveTasks(tasks) {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}


/* ================= RENDER TASKS ================= */

function renderTasks() {
  let tasks = getTasks();
  tasks.sort((a, b) => b.pinned - a.pinned);

  taskList.innerHTML = "";

  tasks.forEach(task => {

    const div = document.createElement("div");
    div.className = "task-item";
    if (task.pinned) div.classList.add("pinned");

    div.innerHTML = `
      <input type="checkbox" ${task.done ? "checked" : ""}>

      <div class="task-content">
        <strong>${task.text}</strong>

        <div class="task-extra">
          ${task.time ? `⏰ ${task.time}` : ""}
          ${task.note ? ` | 📝 ${task.note}` : ""}
        </div>
      </div>

      <div class="task-actions">
        <button class="pin">${task.pinned ? "📌" : "📍"}</button>

        <input type="time" value="${task.time || ""}" class="time-picker">

        <button class="note-btn">📝</button>
        ${task.note ? `
          <button class="edit-note">✏</button>
          <button class="delete-note">🗑</button>
        ` : ""}

        <button class="delete">❌</button>
      </div>
    `;

    /* ===== Checkbox ===== */
    div.querySelector("input[type='checkbox']").onchange = (e) => {
      let tasks = getTasks();
      const index = tasks.findIndex(t => t.id === task.id);
      tasks[index].done = e.target.checked;
      saveTasks(tasks);
    };

    /* ===== Delete Task ===== */
    div.querySelector(".delete").onclick = () => {
      let tasks = getTasks().filter(t => t.id !== task.id);
      saveTasks(tasks);
      renderTasks();
    };

    /* ===== Pin ===== */
    div.querySelector(".pin").onclick = () => {
      let tasks = getTasks();
      const index = tasks.findIndex(t => t.id === task.id);
      tasks[index].pinned = !tasks[index].pinned;
      saveTasks(tasks);
      renderTasks();
    };

    /* ===== Time Picker ===== */
    div.querySelector(".time-picker").onchange = (e) => {
      let tasks = getTasks();
      const index = tasks.findIndex(t => t.id === task.id);
      tasks[index].time = e.target.value;
      saveTasks(tasks);
      renderTasks();
    };

    /* ===== Add Note ===== */
    div.querySelector(".note-btn").onclick = () => {
      const note = prompt("Enter note:");
      if (note === null) return;

      let tasks = getTasks();
      const index = tasks.findIndex(t => t.id === task.id);
      tasks[index].note = note.trim();
      saveTasks(tasks);
      renderTasks();
    };

    /* ===== Edit Note ===== */
    const editBtn = div.querySelector(".edit-note");
    if (editBtn) {
      editBtn.onclick = () => {
        const note = prompt("Edit note:", task.note);
        if (note === null) return;

        let tasks = getTasks();
        const index = tasks.findIndex(t => t.id === task.id);
        tasks[index].note = note.trim();
        saveTasks(tasks);
        renderTasks();
      };
    }

    /* ===== Delete Note ===== */
    const deleteNoteBtn = div.querySelector(".delete-note");
    if (deleteNoteBtn) {
      deleteNoteBtn.onclick = () => {
        let tasks = getTasks();
        const index = tasks.findIndex(t => t.id === task.id);
        tasks[index].note = "";
        saveTasks(tasks);
        renderTasks();
      };
    }

    taskList.appendChild(div);
  });
}


/* ================= ADD TASK ================= */

taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const text = taskInput.value.trim();
    if (!text) return;

    const tasks = getTasks();

    tasks.push({
      id: Date.now(),
      text,
      done: false,
      pinned: false,
      time: "",
      note: ""
    });

    saveTasks(tasks);
    taskInput.value = "";
    renderTasks();
  }
});


/* ================= SEARCH ================= */

searchInput.addEventListener("input", (e) => {
  const value = e.target.value.toLowerCase();
  document.querySelectorAll(".task-item").forEach(item => {
    item.style.display =
      item.innerText.toLowerCase().includes(value)
        ? "grid"
        : "none";
  });
});


/* ================= CLEAR ALL ================= */

clearAllBtn.onclick = () => {
  if (confirm("Delete all tasks?")) {
    localStorage.removeItem("tasks");
    renderTasks();
  }
};


window.onload = renderTasks;