const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const status = document.getElementById("status");

// --- Detectar URL de API ---
let API_URL;
if (location.hostname === "localhost" || location.hostname === "127.0.0.1") {
  API_URL = "http://localhost:3001";
} else if (location.hostname.includes("devtunnels.ms")) {
  API_URL = `${location.protocol}//${location.host}`;
} else {
  // Reemplaza con la IP de tu PC en la red local
  API_URL = "http://TU-IP-LOCAL:3001";
}

// Normalizar rutas para evitar doble slash
function api(path) {
  return `${API_URL.replace(/\/$/, "")}${path}`;
}

// --- Mostrar estado ---
function updateStatus() {
  status.textContent = navigator.onLine ? "En línea" : "Offline";
}

// --- Limpiar lista ---
function clearTaskList() {
  taskList.innerHTML = "";
}

// --- Cargar tareas ---
async function loadTasks() {
  updateStatus();
  clearTaskList();

  if (!navigator.onLine) {
    const li = document.createElement("li");
    li.textContent = "No hay conexión. No se pueden cargar tareas.";
    taskList.appendChild(li);
    return;
  }

  try {
    const res = await fetch(api("/tasks"));
    if (!res.ok) throw new Error("Error en la respuesta del servidor");

    const tasks = await res.json();

    if (tasks.length === 0) {
      const li = document.createElement("li");
      li.textContent = "No hay tareas disponibles.";
      taskList.appendChild(li);
    } else {
      tasks.forEach(task => {
        const li = document.createElement("li");
        li.textContent = task.description;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Eliminar";
        deleteButton.onclick = () => deleteTask(task.id);

        li.appendChild(document.createTextNode(" "));
        li.appendChild(deleteButton);
        taskList.appendChild(li);
      });
    }
  } catch (err) {
    console.error("Error cargando tareas:", err);
    const li = document.createElement("li");
    li.textContent = "Error cargando tareas.";
    taskList.appendChild(li);
  }
}

// --- Agregar tarea ---
async function addTask() {
  const task = taskInput.value.trim();
  if (!task) return;

  if (!navigator.onLine) {
    alert("No tienes conexión. Solo puedes agregar tareas estando online.");
    return;
  }

  try {
    const res = await fetch(api("/tasks"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ description: task })
    });
    if (!res.ok) throw new Error("Error agregando tarea");

    taskInput.value = "";
    loadTasks();
  } catch (err) {
    console.error("Error agregando tarea:", err);
  }
}

// --- Eliminar tarea ---
async function deleteTask(id) {
  if (!navigator.onLine) {
    alert("No tienes conexión. Solo puedes eliminar tareas estando online.");
    return;
  }

  try {
    const res = await fetch(api(`/tasks/${id}`), { method: "DELETE" });
    if (!res.ok) throw new Error("Error eliminando tarea");

    loadTasks();
  } catch (err) {
    console.error("Error eliminando tarea:", err);
  }
}

// --- Eventos de conexión ---
window.addEventListener("online", loadTasks);
window.addEventListener("offline", updateStatus);

// --- Inicial ---
clearTaskList();
loadTasks();
