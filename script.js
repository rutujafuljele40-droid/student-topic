// BACKEND URL (your Apps Script deployment URL)
const BACKEND = "https://script.google.com/macros/s/AKfycbzb8dqPdYzTwrQwJXTRcpCne2yA7jFNXYlKkHigt1JbjCvNK5B-Drc9yahT7rmmwcVg8g/exec";

// ------------------ API CALLS ------------------ //

async function apiGet(params) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${BACKEND}?${query}`);
  return res.json();
}

async function apiGetText(params) {
  const query = new URLSearchParams(params).toString();
  const res = await fetch(`${BACKEND}?${query}`);
  return res.text();
}

async function apiPost(action, data) {
  const res = await fetch(`${BACKEND}?action=${action}`, {
    method: "POST",
    body: JSON.stringify(data)
  });
  return res.text();
}

// ------------------ EMAIL VALIDATION ------------------ //

async function validateFacultyEmail() {
  const email = document.getElementById("facultyEmail").value.trim();

  const res = await apiGetText({
    action: "validateEmail",
    email: email
  });

  if (res === "true") {
    loadBatches();
  } else {
    alert("❌ Email not registered!");
  }
}

// ------------------ LOAD BATCHES ------------------ //

async function loadBatches() {
  const batches = await apiGet({ action: "getBatches" });

  window.batchList = batches;
  window.batchIndex = 0;

  document.getElementById("batch").value = batches[0];
  loadPreviousTopic();
  loadStudents();
}

// ------------------ LOAD STUDENTS ------------------ //

async function loadStudents() {
  const batch = document.getElementById("batch").value.split(" ")[0];
  const students = await apiGet({
    action: "getStudents",
    batch: batch
  });

  const s = document.getElementById("studentList");
  s.innerHTML = "";
  students.forEach(v => {
    s.innerHTML += `<option value="${v}">${v}</option>`;
  });
}

// ------------------ LOAD PREVIOUS TOPIC ------------------ //

async function loadPreviousTopic() {
  const batch = document.getElementById("batch").value.split(" ")[0];

  const topic = await apiGetText({
    action: "getPreviousTopic",
    batch: batch
  });

  document.getElementById("previousTopic").value = topic || "";
}

// ------------------ SUBMIT FORM ------------------ //

async function submitForm() {
  const data = {
    batch: document.getElementById("batch").value.split(" ")[0],
    type: document.getElementById("studentType").value,
    student: document.getElementById("studentList").value,
    newStudent: document.getElementById("newStudentName").value,
    topic: document.getElementById("topic").value
  };

  await apiPost("submitTopic", data);
  goNext();
}

function skipTopic() { goNext(); }

// ------------------ NEXT BATCH ------------------ //

function goNext() {
  batchIndex++;
  if (batchIndex < batchList.length) {
    document.getElementById("batch").value = batchList[batchIndex];
    loadStudents();
    loadPreviousTopic();
    document.getElementById("topic").value = "";
    document.getElementById("newStudentName").value = "";
  } else {
    alert("All batches complete!");
  }
}
