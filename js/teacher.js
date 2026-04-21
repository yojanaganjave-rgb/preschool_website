// Mock Authentication Configuration
const TEACHER_EMAIL = "teacher@amrutpreschool.com";
const TEACHER_PASS = "admin123";

// Initialization
function initTeacherApp() {
    // 1. Check if we are on a protected page
    const isLoginPage = window.location.pathname.includes('teacher-login.html');
    const isTeacherPage = window.location.pathname.includes('teacher-') && !isLoginPage;

    if (isTeacherPage && !isLoggedIn()) {
        window.location.href = 'teacher-login.html';
        return;
    }

    if (isLoginPage && isLoggedIn()) {
        window.location.href = 'teacher-dashboard.html';
        return;
    }

    // 2. Setup Login Form
    const loginForm = document.getElementById('teacherLoginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value.trim();

            if (email === TEACHER_EMAIL && password === TEACHER_PASS) {
                localStorage.setItem('teacherLoggedIn', 'true');
                window.location.href = 'teacher-dashboard.html';
            } else {
                const errorAlert = document.getElementById('loginError');
                errorAlert.classList.remove('d-none');
            }
        });
    }

    // 3. Setup Logout
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('teacherLoggedIn');
            window.location.href = 'teacher-login.html';
        });
    }

    // Initialize mock data if not present
    initializeMockData();

    // Module specific initializations
    if (window.location.pathname.includes('teacher-dashboard.html')) {
        renderDashboardStats();
    }
    if (window.location.pathname.includes('teacher-students.html')) {
        renderStudentsTable();
        setupStudentForm();
    }
    if (window.location.pathname.includes('teacher-attendance.html')) {
        renderAttendanceTable();
        setupAttendanceForm();
    }
    if (window.location.pathname.includes('teacher-homework.html')) {
        renderHomeworkTable();
        setupHomeworkForm();
    }
    if (window.location.pathname.includes('teacher-notices.html')) {
        renderNoticesTable();
        setupNoticeForm();
    }
}

if (document.readyState !== 'loading') {
    initTeacherApp();
} else {
    document.addEventListener('DOMContentLoaded', initTeacherApp);
}

function isLoggedIn() {
    return localStorage.getItem('teacherLoggedIn') === 'true';
}

function initializeMockData() {
    if (!localStorage.getItem('students')) {
        localStorage.setItem('students', JSON.stringify([
            { id: 1, name: "Aarav Sharma", class: "Nursery", parentContact: "9876543210" },
            { id: 2, name: "Diya Patil", class: "Jr.KG", parentContact: "9876543211" },
            { id: 3, name: "Rohan Deshmukh", class: "Sr.KG", parentContact: "9876543212" }
        ]));
    }
    if (!localStorage.getItem('notices')) {
        localStorage.setItem('notices', JSON.stringify([
            { id: 1, date: "2023-10-25", title: "Diwali Holidays", audience: "All" }
        ]));
    }
    if (!localStorage.getItem('homeworks')) {
        localStorage.setItem('homeworks', JSON.stringify([]));
    }
    if (!localStorage.getItem('attendance')) {
        localStorage.setItem('attendance', JSON.stringify({})); // format { date: { studentId: 'Present/Absent' } }
    }
}

// Data Getters
function getStudents() { return JSON.parse(localStorage.getItem('students')); }
function getNotices() { return JSON.parse(localStorage.getItem('notices')); }
function getHomeworks() { return JSON.parse(localStorage.getItem('homeworks')); }
function getAttendance() { return JSON.parse(localStorage.getItem('attendance')); }

// --- DASHBOARD ---
function renderDashboardStats() {
    const students = getStudents();
    const notices = getNotices();
    const homeworks = getHomeworks();
    
    document.getElementById('totalStudents').textContent = students.length;
    document.getElementById('totalNotices').textContent = notices.length;
    document.getElementById('totalHomeworks').textContent = homeworks.length;
}

// --- STUDENTS ---
function renderStudentsTable() {
    const students = getStudents();
    const tbody = document.getElementById('studentsTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    students.forEach(student => {
        tbody.innerHTML += `
            <tr>
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.class}</td>
                <td>${student.parentContact}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="deleteStudent(${student.id})"><i class="fa fa-trash"></i></button>
                </td>
            </tr>
        `;
    });
}

function setupStudentForm() {
    const form = document.getElementById('addStudentForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const students = getStudents();
        const newStudent = {
            id: students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1,
            name: document.getElementById('studentName').value,
            class: document.getElementById('studentClass').value,
            parentContact: document.getElementById('parentContact').value
        };
        students.push(newStudent);
        localStorage.setItem('students', JSON.stringify(students));
        form.reset();
        renderStudentsTable();
        
        // Hide modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('addStudentModal'));
        if (modal) modal.hide();
    });
}

window.deleteStudent = function(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        let students = getStudents();
        students = students.filter(s => s.id !== id);
        localStorage.setItem('students', JSON.stringify(students));
        renderStudentsTable();
    }
};

// --- ATTENDANCE ---
function renderAttendanceTable() {
    const students = getStudents();
    const tbody = document.getElementById('attendanceTableBody');
    if (!tbody) return;

    const dateInput = document.getElementById('attendanceDate').value;
    const records = getAttendance();
    const todayRecords = records[dateInput] || {};

    tbody.innerHTML = '';
    students.forEach(student => {
        const isPresent = todayRecords[student.id] === 'Present';
        const isAbsent = todayRecords[student.id] === 'Absent';
        
        tbody.innerHTML += `
            <tr>
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.class}</td>
                <td>
                    <div class="form-check form-check-inline">
                        <input class="form-check-input" type="radio" name="attendance_${student.id}" id="present_${student.id}" value="Present" ${isPresent ? 'checked' : ''}>
                        <label class="form-check-label text-success" for="present_${student.id}">Present</label>
                    </div>
                    <div class="form-check form-check-inline">
                        <input class="form-check-input" type="radio" name="attendance_${student.id}" id="absent_${student.id}" value="Absent" ${isAbsent ? 'checked' : ''}>
                        <label class="form-check-label text-danger" for="absent_${student.id}">Absent</label>
                    </div>
                </td>
            </tr>
        `;
    });
}

function setupAttendanceForm() {
    const form = document.getElementById('attendanceForm');
    const dateInput = document.getElementById('attendanceDate');
    if (!form || !dateInput) return;
    
    // Set default date to today
    if (!dateInput.value) {
        dateInput.value = new Date().toISOString().split('T')[0];
    }

    dateInput.addEventListener('change', renderAttendanceTable);
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const date = dateInput.value;
        const students = getStudents();
        const records = getAttendance();
        
        if (!records[date]) {
            records[date] = {};
        }

        students.forEach(student => {
            const selected = document.querySelector(`input[name="attendance_${student.id}"]:checked`);
            if (selected) {
                records[date][student.id] = selected.value;
            }
        });

        localStorage.setItem('attendance', JSON.stringify(records));
        
        // Show success alert inline
        const alertBox = document.getElementById('attendanceSuccess');
        if (alertBox) {
            alertBox.classList.remove('d-none');
            setTimeout(() => {
                alertBox.classList.add('d-none');
            }, 3000);
        } else {
            alert('Attendance saved for ' + date);
        }
    });
}

// --- HOMEWORK ---
function renderHomeworkTable() {
    const homeworks = getHomeworks();
    const tbody = document.getElementById('homeworkTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    homeworks.forEach(hw => {
        tbody.innerHTML += `
            <tr>
                <td>${hw.date}</td>
                <td>${hw.class}</td>
                <td>${hw.title}</td>
                <td>${hw.description}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="deleteHomework(${hw.id})"><i class="fa fa-trash"></i></button>
                </td>
            </tr>
        `;
    });
}

function setupHomeworkForm() {
    const form = document.getElementById('addHomeworkForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const homeworks = getHomeworks();
        const newHomework = {
            id: homeworks.length > 0 ? Math.max(...homeworks.map(h => h.id)) + 1 : 1,
            class: document.getElementById('hwClass').value,
            title: document.getElementById('hwTitle').value,
            description: document.getElementById('hwDescription').value,
            date: new Date().toISOString().split('T')[0]
        };
        homeworks.push(newHomework);
        localStorage.setItem('homeworks', JSON.stringify(homeworks));
        form.reset();
        renderHomeworkTable();
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('addHomeworkModal'));
        if (modal) modal.hide();
    });
}

window.deleteHomework = function(id) {
    if (confirm('Are you sure you want to delete this homework?')) {
        let homeworks = getHomeworks();
        homeworks = homeworks.filter(h => h.id !== id);
        localStorage.setItem('homeworks', JSON.stringify(homeworks));
        renderHomeworkTable();
    }
};

// --- NOTICES ---
function renderNoticesTable() {
    const notices = getNotices();
    const tbody = document.getElementById('noticesTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    notices.forEach(notice => {
        tbody.innerHTML += `
            <tr>
                <td>${notice.date}</td>
                <td>${notice.title}</td>
                <td>${notice.audience}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="deleteNotice(${notice.id})"><i class="fa fa-trash"></i></button>
                </td>
            </tr>
        `;
    });
}

function setupNoticeForm() {
    const form = document.getElementById('addNoticeForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const notices = getNotices();
        const newNotice = {
            id: notices.length > 0 ? Math.max(...notices.map(n => n.id)) + 1 : 1,
            title: document.getElementById('noticeTitle').value,
            audience: document.getElementById('noticeAudience').value,
            date: new Date().toISOString().split('T')[0]
        };
        notices.push(newNotice);
        localStorage.setItem('notices', JSON.stringify(notices));
        form.reset();
        renderNoticesTable();
        
        const modal = bootstrap.Modal.getInstance(document.getElementById('addNoticeModal'));
        if (modal) modal.hide();
    });
}

window.deleteNotice = function(id) {
    if (confirm('Are you sure you want to delete this notice?')) {
        let notices = getNotices();
        notices = notices.filter(n => n.id !== id);
        localStorage.setItem('notices', JSON.stringify(notices));
        renderNoticesTable();
    }
};
