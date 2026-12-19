// ─── INITIAL DATA SETUP ───────────────────────────────────────────────
const INITIAL_STUDENTS = [
  { id: 1, name: "Jashwanth",      reg: "2023004260", dept: "CSE", year: 3, sem: 6, email: "jashwanth@gitam.edu",   phone: "9876543210", password: "2023004260" },
  { id: 2, name: "Lateesh",        reg: "2023004144", dept: "CSE", year: 3, sem: 6, email: "lateesh@gitam.edu",     phone: "9876543211", password: "2023004144" },
  { id: 3, name: "Partha Saradhi", reg: "2023004267", dept: "CSE", year: 3, sem: 6, email: "partha@gitam.edu",      phone: "9876543212", password: "2023004267" },
  { id: 4, name: "Arun",           reg: "2023004836", dept: "CSE", year: 3, sem: 6, email: "arun@gitam.edu",        phone: "9876543213", password: "2023004836" },
  { id: 5, name: "Manoj",          reg: "2023002323", dept: "CSE", year: 3, sem: 6, email: "manoj@gitam.edu",       phone: "9876543214", password: "2023002323" },
];

const SUBJECTS = [
  "Web Technologies",
  "Data Structures",
  "Python Programming",
  "Mathematics – III",
  "Computer Networks"
];

// Pre-generate 30 days of attendance data
function generateInitialAttendance() {
  const records = [];
  const today = new Date();
  let id = 1;
  for (let d = 29; d >= 0; d--) {
    const date = new Date(today);
    date.setDate(today.getDate() - d);
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) continue; // skip weekends
    const dateStr = date.toISOString().split("T")[0];
    SUBJECTS.forEach(subject => {
      INITIAL_STUDENTS.forEach(student => {
        // ~85% attendance rate, with some variation per student
        const rand = Math.random();
        let threshold = 0.85;
        if (student.id === 4) threshold = 0.75; // Arun slightly lower
        if (student.id === 2) threshold = 0.92; // Lateesh slightly higher
        const status = rand < threshold ? "Present" : "Absent";
        records.push({ id: id++, studentId: student.id, subject, date: dateStr, status });
      });
    });
  }
  return records;
}

// ─── LOCAL STORAGE HELPERS ────────────────────────────────────────────
function initData() {
  if (!localStorage.getItem("sams_students")) {
    localStorage.setItem("sams_students", JSON.stringify(INITIAL_STUDENTS));
  }
  if (!localStorage.getItem("sams_attendance")) {
    localStorage.setItem("sams_attendance", JSON.stringify(generateInitialAttendance()));
  }
  if (!localStorage.getItem("sams_next_student_id")) {
    localStorage.setItem("sams_next_student_id", "6");
  }
  if (!localStorage.getItem("sams_next_att_id")) {
    const att = getAttendance();
    localStorage.setItem("sams_next_att_id", String(att.length + 1));
  }
}

function getStudents()    { return JSON.parse(localStorage.getItem("sams_students") || "[]"); }
function getAttendance()  { return JSON.parse(localStorage.getItem("sams_attendance") || "[]"); }
function saveStudents(s)  { localStorage.setItem("sams_students", JSON.stringify(s)); }
function saveAttendance(a){ localStorage.setItem("sams_attendance", JSON.stringify(a)); }

function nextStudentId() {
  const n = parseInt(localStorage.getItem("sams_next_student_id") || "6");
  localStorage.setItem("sams_next_student_id", String(n + 1));
  return n;
}
function nextAttId() {
  const n = parseInt(localStorage.getItem("sams_next_att_id") || "1");
  localStorage.setItem("sams_next_att_id", String(n + 1));
  return n;
}

// ─── AUTH ─────────────────────────────────────────────────────────────
function adminLogin(user, pass) {
  return user === "admin" && pass === "admin123";
}
function studentLogin(reg, pass) {
  const students = getStudents();
  return students.find(s => s.reg === reg && s.password === pass) || null;
}
function setSession(role, data) {
  sessionStorage.setItem("sams_role", role);
  sessionStorage.setItem("sams_user", JSON.stringify(data));
}
function getSession() {
  return { role: sessionStorage.getItem("sams_role"), user: JSON.parse(sessionStorage.getItem("sams_user") || "null") };
}
function logout() {
  sessionStorage.clear();
  window.location.href = "index.html";
}
function requireAdmin() {
  const { role } = getSession();
  if (role !== "admin") { window.location.href = "index.html"; }
}
function requireStudent() {
  const { role } = getSession();
  if (role !== "student") { window.location.href = "index.html"; }
}

// ─── STATS HELPERS ────────────────────────────────────────────────────
function getStudentAttendance(studentId, subject = null) {
  const att = getAttendance();
  const filtered = att.filter(a => a.studentId === studentId && (subject ? a.subject === subject : true));
  const present = filtered.filter(a => a.status === "Present").length;
  return { total: filtered.length, present, percent: filtered.length ? Math.round((present / filtered.length) * 100) : 0 };
}

function getTodayStr() {
  return new Date().toISOString().split("T")[0];
}

function getTodayAttendance() {
  return getAttendance().filter(a => a.date === getTodayStr());
}

// ─── EXPORT CSV ───────────────────────────────────────────────────────
function exportCSV(data, filename) {
  if (!data.length) return alert("No data to export!");
  const headers = Object.keys(data[0]);
  const rows = data.map(r => headers.map(h => `"${r[h]}"`).join(","));
  const csv = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
}

// ─── TOAST NOTIFICATION ───────────────────────────────────────────────
function showToast(msg, type = "success") {
  const colors = { success: "#10b981", error: "#ef4444", info: "#0ea5e9" };
  const toast = document.createElement("div");
  toast.style.cssText = `position:fixed;bottom:24px;right:24px;background:${colors[type]};color:#fff;padding:12px 20px;border-radius:10px;font-weight:600;font-size:14px;z-index:9999;box-shadow:0 4px 20px rgba(0,0,0,0.3);animation:slideIn 0.3s ease;`;
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = "0"; toast.style.transition = "opacity 0.4s"; setTimeout(() => toast.remove(), 400); }, 2800);
}

// Init on every page load
initData();
