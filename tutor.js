// Sample Student Tutor Requests (Frontend Demonstration)
const studentRequests = [
  {
    id: 1,
    studentName: "Nusrat Jahan",
    className: "Class 11 (HSC)",
    subject: "Higher Mathematics",
    schedule: "3 Days/Week · Uttara Sector 7",
    fee: "BDT 6,500/month",
    status: "pending"
  },
  {
    id: 2,
    studentName: "Mehedi Hasan",
    className: "O-Level",
    subject: "Physics",
    schedule: "4 Days/Week · Online",
    fee: "BDT 7,000/month",
    status: "pending"
  },
  {
    id: 3,
    studentName: "Sadia Afrin",
    className: "Class 10 (SSC)",
    subject: "General Mathematics",
    schedule: "3 Days/Week · Uttara Sector 11",
    fee: "BDT 5,500/month",
    status: "pending"
  },
  {
    id: 4,
    studentName: "Tanvir Ahmed",
    className: "Class 12 (HSC)",
    subject: "ICT & Programming",
    schedule: "2 Days/Week · Online",
    fee: "BDT 4,500/month",
    status: "accepted"
  }
];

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
    } else {
      actions.appendChild(
        createButton("Reset", "btn btn-outline", () => updateStatus(req.id, "pending"))
      );
    }

    item.appendChild(info);
    item.appendChild(actions);
    requestsList.appendChild(item);
  });

  updateCounts();
}

// Accept, Reject, or Reset a request
function updateStatus(id, newStatus) {
  const request = studentRequests.find((r) => r.id === id);
  if (!request) return;

  request.status = newStatus;
  renderRequests();

  if (newStatus === "accepted") {
    showMessage(`Accepted request from ${request.studentName}.`);
  } else if (newStatus === "rejected") {
    showMessage(`Rejected request from ${request.studentName}.`);
  } else {
    showMessage(`Reset request from ${request.studentName} to pending.`);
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
renderRequests();
