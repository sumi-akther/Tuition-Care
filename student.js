// Tuition Care — Simple Student Dashboard Script (Vanilla JavaScript)

// 1. Sample Student Profile Data
const studentProfile = {
  "Student ID": "STU-2026-0418",
  "Full Name": "Ayesha Rahman",
  "Class / Level": "Class 11 (HSC Science)",
  "Institution": "Viqarunnisa Noon College",
  "Email": "ayesha.rahman@student.edu",
  "Phone": "+880 1712-458901",
  "Location": "Uttara Sector 7, Dhaka",
  "Target Subjects": "Physics, Higher Mathematics, Chemistry"
};

// 2. Sample Available Tutors Data
const tutors = [
  {
    id: 1,
    name: "Dr. Tariqul Islam",
    qualification: "Ph.D. in Physics, University of Dhaka",
    subjects: "Physics, Higher Mathematics",
    experience: "9 years",
    mode: "Online & Home Tuition",
    location: "Uttara, Dhaka",
    fee: "BDT 7,500 / month",
    bio: "Specializes in HSC Physics mechanics, electricity, and structured exam preparation."
  },
  {
    id: 2,
    name: "Nusrat Jahan",
    qualification: "M.Sc. in Applied Mathematics, BUET",
    subjects: "Mathematics, Higher Mathematics",
    experience: "6 years",
    mode: "Online & Home Tuition",
    location: "Dhanmondi, Dhaka",
    fee: "BDT 6,500 / month",
    bio: "Focuses on calculus, geometry, and weekly mock tests for SSC and HSC students."
  },
  {
    id: 3,
    name: "Mahmudul Hasan",
    qualification: "B.Sc. in CSE, BUET",
    subjects: "Computer Science, Mathematics",
    experience: "5 years",
    mode: "Online",
    location: "Mirpur, Dhaka",
    fee: "BDT 6,000 / month",
    bio: "Teaches HSC ICT, C programming, logic gates, and database fundamentals."
  },
  {
    id: 4,
    name: "Farhana Akter",
    qualification: "M.Sc. in Chemistry, Jahangirnagar University",
    subjects: "Chemistry, Biology",
    experience: "7 years",
    mode: "Online & Home Tuition",
    location: "Uttara Sector 11, Dhaka",
    fee: "BDT 6,500 / month",
    bio: "Helps students master organic reaction mechanisms and numerical chemistry."
  },
  {
    id: 5,
    name: "Rafiqul Ahmed",
    qualification: "M.A. in English Literature, University of Dhaka",
    subjects: "English",
    experience: "8 years",
    mode: "Online & Home Tuition",
    location: "Banani, Dhaka",
    fee: "BDT 5,500 / month",
    bio: "Guides students in academic writing, grammar accuracy, and comprehension skills."
  },
  {
    id: 6,
    name: "Sadia Chowdhury",
    qualification: "MBBS, Dhaka Medical College",
    subjects: "Biology, Chemistry",
    experience: "4 years",
    mode: "Online",
    location: "Shahbagh, Dhaka",
    fee: "BDT 6,000 / month",
    bio: "Covers human physiology, genetics, and chapter-wise MCQ practice."
  }
];

// 3. Sample Student Request History Data
let requests = [
  {
    id: "REQ-1038",
    tutorId: 2,
    tutorName: "Nusrat Jahan",
    subject: "Higher Mathematics",
    dateSent: "2026-11-18",
    status: "Accepted"
  },
  {
    id: "REQ-1041",
    tutorId: 4,
    tutorName: "Farhana Akter",
    subject: "Chemistry",
    dateSent: "2026-12-01",
    status: "Pending"
  },
  {
    id: "REQ-1032",
    tutorId: 3,
    tutorName: "Mahmudul Hasan",
    subject: "Computer Science",
    dateSent: "2026-11-04",
    status: "Rejected"
  }
];

// DOM Elements
const dashboardContent = document.getElementById("dashboardContent");
const loggedOutSection = document.getElementById("loggedOutSection");
const subjectSearch = document.getElementById("subjectSearch");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const tutorGrid = document.getElementById("tutorGrid");
const noTutorsMsg = document.getElementById("noTutorsMsg");
const tutorCount = document.getElementById("tutorCount");
const requestTableBody = document.getElementById("requestTableBody");
const requestCount = document.getElementById("requestCount");
const profileDetails = document.getElementById("profileDetails");
const totalTutorsEl = document.getElementById("totalTutors");
const pendingRequestsEl = document.getElementById("pendingRequests");
const acceptedRequestsEl = document.getElementById("acceptedRequests");

// Modal Elements
const tutorModal = document.getElementById("tutorModal");
const modalTutorName = document.getElementById("modalTutorName");
const modalBody = document.getElementById("modalBody");
const modalRequestBtn = document.getElementById("modalRequestBtn");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalCloseFooter = document.getElementById("modalCloseFooter");
const toastMsg = document.getElementById("toastMsg");

let selectedTutorId = null;
let nextRequestNum = 1042;

// Show brief notification message
function showToast(message) {
  toastMsg.textContent = message;
  toastMsg.hidden = false;
  setTimeout(function () {
    toastMsg.hidden = true;
  }, 2800);
}

// Check if a tutor already has a Pending or Accepted request
function hasActiveRequest(tutorId) {
  return requests.some(function (req) {
    return req.tutorId === tutorId && (req.status === "Pending" || req.status === "Accepted");
  });
}

// Render Student Profile
function renderProfile() {
  profileDetails.innerHTML = Object.entries(studentProfile)
    .map(function (entry) {
      return (
        '<div class="profile-item">' +
        "<span>" + entry[0] + "</span>" +
        "<strong>" + entry[1] + "</strong>" +
        "</div>"
      );
    })
    .join("");
}

// Render Dashboard Summary Numbers
function renderStats() {
  const pending = requests.filter(function (r) {
    return r.status === "Pending";
  }).length;
  const accepted = requests.filter(function (r) {
    return r.status === "Accepted";
  }).length;

  totalTutorsEl.textContent = tutors.length;
  pendingRequestsEl.textContent = pending;
  acceptedRequestsEl.textContent = accepted;
}

// Render Available Tutors (filtered by subject search)
function renderTutors() {
  const query = subjectSearch.value.trim().toLowerCase();

  const filtered = tutors.filter(function (tutor) {
    return tutor.subjects.toLowerCase().includes(query);
  });

  tutorCount.textContent = filtered.length + " tutors";

  if (filtered.length === 0) {
    tutorGrid.innerHTML = "";
    noTutorsMsg.hidden = false;
    return;
  }

  noTutorsMsg.hidden = true;

  tutorGrid.innerHTML = filtered
    .map(function (tutor) {
      const requested = hasActiveRequest(tutor.id);
      const btnText = requested ? "Request Sent" : "Send Request";
      const disabledAttr = requested ? "disabled" : "";

      return (
        '<article class="tutor-card">' +
          "<div>" +
            "<h3>" + tutor.name + "</h3>" +
            '<p class="tutor-qual">' + tutor.qualification + "</p>" +
            '<ul class="tutor-info">' +
              "<li><strong>Subjects:</strong> " + tutor.subjects + "</li>" +
              "<li><strong>Experience:</strong> " + tutor.experience + "</li>" +
              "<li><strong>Mode:</strong> " + tutor.mode + "</li>" +
              "<li><strong>Fee:</strong> " + tutor.fee + "</li>" +
            "</ul>" +
          "</div>" +
          '<div class="card-actions">' +
            '<button type="button" class="btn btn-secondary" onclick="openDetails(' + tutor.id + ')">View Details</button>' +
            '<button type="button" class="btn btn-primary" ' + disabledAttr + ' onclick="sendRequest(' + tutor.id + ')">' + btnText + "</button>" +
          "</div>" +
        "</article>"
      );
    })
    .join("");
}

// Render Student Tutor Request History
function renderRequests() {
  requestCount.textContent = requests.length + " requests";

  requestTableBody.innerHTML = requests
    .map(function (req) {
      const statusClass = "status-" + req.status.toLowerCase();
      const cancelButton =
        req.status === "Pending"
          ? '<button type="button" class="btn-cancel" onclick="cancelRequest(\'' + req.id + "')\">Cancel</button>"
          : "—";

      return (
        "<tr>" +
          "<td>#" + req.id + "</td>" +
          "<td>" + req.tutorName + "</td>" +
          "<td>" + req.subject + "</td>" +
          "<td>" + req.dateSent + "</td>" +
          '<td><span class="status ' + statusClass + '">' + req.status + "</span></td>" +
          "<td>" + cancelButton + "</td>" +
        "</tr>"
      );
    })
    .join("");
}

// Open Tutor Details Modal
function openDetails(tutorId) {
  const tutor = tutors.find(function (t) {
    return t.id === tutorId;
  });
  if (!tutor) return;

  selectedTutorId = tutor.id;
  modalTutorName.textContent = tutor.name;
  modalBody.innerHTML =
    "<p><strong>Qualification:</strong> " + tutor.qualification + "</p>" +
    "<p><strong>Subjects:</strong> " + tutor.subjects + "</p>" +
    "<p><strong>Experience:</strong> " + tutor.experience + "</p>" +
    "<p><strong>Teaching Mode:</strong> " + tutor.mode + "</p>" +
    "<p><strong>Location:</strong> " + tutor.location + "</p>" +
    "<p><strong>Monthly Fee:</strong> " + tutor.fee + "</p>" +
    "<p><strong>About:</strong> " + tutor.bio + "</p>";

  const requested = hasActiveRequest(tutor.id);
  modalRequestBtn.disabled = requested;
  modalRequestBtn.textContent = requested ? "Request Sent" : "Send Request";

  tutorModal.hidden = false;
}

function closeDetails() {
  tutorModal.hidden = true;
}

// Send Request to a Tutor
function sendRequest(tutorId) {
  const tutor = tutors.find(function (t) {
    return t.id === tutorId;
  });
  if (!tutor || hasActiveRequest(tutorId)) return;

  const newId = "REQ-" + nextRequestNum++;
  const today = new Date().toISOString().slice(0, 10);
  const primarySubject = tutor.subjects.split(",")[0].trim();

  requests.unshift({
    id: newId,
    tutorId: tutor.id,
    tutorName: tutor.name,
    subject: primarySubject,
    dateSent: today,
    status: "Pending"
  });

  renderStats();
  renderTutors();
  renderRequests();
  closeDetails();
  showToast("Tuition request sent to " + tutor.name + ".");
}

// Cancel a Pending Request
function cancelRequest(requestId) {
  requests = requests.filter(function (req) {
    return req.id !== requestId;
  });
  renderStats();
  renderTutors();
  renderRequests();
  showToast("Request #" + requestId + " cancelled.");
}

// Event Listeners
subjectSearch.addEventListener("input", renderTutors);

clearSearchBtn.addEventListener("click", function () {
  subjectSearch.value = "";
  renderTutors();
});

closeModalBtn.addEventListener("click", closeDetails);
modalCloseFooter.addEventListener("click", closeDetails);

modalRequestBtn.addEventListener("click", function () {
  if (selectedTutorId !== null) {
    sendRequest(selectedTutorId);
  }
});

tutorModal.addEventListener("click", function (event) {
  if (event.target === tutorModal) {
    closeDetails();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeDetails();
  }
});

// Logout & Reopen Demo
document.getElementById("logoutBtn").addEventListener("click", function () {
  dashboardContent.hidden = true;
  loggedOutSection.hidden = false;
});

document.getElementById("reopenDemoBtn").addEventListener("click", function () {
  loggedOutSection.hidden = true;
  dashboardContent.hidden = false;
});

// Initial Page Load
renderProfile();
renderStats();
renderTutors();
renderRequests();
