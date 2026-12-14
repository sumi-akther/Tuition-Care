// Sample Student Tutor Requests (Frontend Demonstration)
let studentRequests=[];

let activeFilter = "all";

const requestsList = document.getElementById("requestsList");
const pendingCount = document.getElementById("pendingCount");
const acceptedCount = document.getElementById("acceptedCount");
const messageBox = document.getElementById("messageBox");
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
const logoutBtn = document.getElementById("logoutBtn");

// Show a short feedback message
function showMessage(text) {
  messageBox.textContent = text;
  messageBox.classList.remove("hidden");
}

// Update summary counts
function updateCounts() {
  pendingCount.textContent = String(studentRequests.filter((r) => r.status === "pending").length);
  acceptedCount.textContent = String(studentRequests.filter((r) => r.status === "accepted").length);
}

// Create a button with a click handler
function createButton(label, className, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
}

async function loadTutorRequests() {
  try {
    const response = await fetch("/api/tutor/requests");

    if (!response.ok) {
      throw new Error("Failed to load tutor requests");
    }

    const data = await response.json();

    studentRequests = data.requests.map(function (req) {
      return {
        id: req.id,
        studentName: req.student_name,
        className: "Student ID: " + req.student_id,
        subject: req.subject,
        schedule: "Requested on: " + req.date,
        fee: "Not provided",
        status: req.status.toLowerCase()
      };
    });

    renderRequests();

  } catch (error) {
    showMessage("Could not load student requests.");
    console.error(error);
  }
}

// Render student requests on the page
function renderRequests() {
  requestsList.innerHTML = "";

  const filtered = studentRequests.filter(
    (req) => activeFilter === "all" || req.status === activeFilter
  );

  if (filtered.length === 0) {
    const emptyText = document.createElement("p");
    emptyText.className = "small-text";
    emptyText.textContent = "No requests in this category.";
    requestsList.appendChild(emptyText);
    updateCounts();
    return;
  }

  filtered.forEach((req) => {
    const item = document.createElement("div");
    item.className = "request-item";

    const info = document.createElement("div");
    info.className = "request-info";

    const title = document.createElement("h3");
    title.textContent = `${req.studentName} · ${req.className}`;

    const details = document.createElement("p");
    details.textContent = `${req.subject} · ${req.schedule} · ${req.fee}`;

    info.appendChild(title);
    info.appendChild(details);

    const actions = document.createElement("div");
    actions.className = "request-actions";

    const statusBadge = document.createElement("span");
    statusBadge.className = `status status-${req.status}`;
    statusBadge.textContent = req.status;
    actions.appendChild(statusBadge);

    if (req.status === "pending") {
      actions.appendChild(
        createButton("Accept", "btn btn-accept", () => updateStatus(req.id, "accepted"))
      );
      actions.appendChild(
        createButton("Reject", "btn btn-reject", () => updateStatus(req.id, "rejected"))
      );
    } 

    item.appendChild(info);
    item.appendChild(actions);
    requestsList.appendChild(item);
  });

  updateCounts();
}

// Accept, Reject, or Reset a request

async function updateStatus(id, newStatus) {
  try {
    const response = await fetch(`/api/tutor/requests/${id}/status`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ status: newStatus })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Update failed");
    }

    await loadTutorRequests();
    showMessage(data.message);

  } catch (error) {
    showMessage(error.message);
    console.error(error);
  }
}


// Filter buttons
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.status || "all";
    renderRequests();
  });
});

// Mobile menu toggle
menuBtn.addEventListener("click", () => {
  navLinks.classList.toggle("open");
});

// Demo logout button
logoutBtn.addEventListener("click", () => {
  showMessage("Demo mode: Log Out will redirect to login.html when connected.");
});

// Initial render
loadTutorRequests();
