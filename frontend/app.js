const API_URL = "/api";

const studentForm = document.getElementById("studentForm");
const studentTableBody = document.getElementById("studentTableBody");
const emptyMessage = document.getElementById("emptyMessage");
const message = document.getElementById("message");

const studentId = document.getElementById("studentId");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const courseInput = document.getElementById("course");

const formTitle = document.getElementById("formTitle");
const cancelButton = document.getElementById("cancelButton");


// Load students when page opens

document.addEventListener("DOMContentLoaded", () => {
    loadStudents();
});


// Get students

async function loadStudents() {

    try {

        const response = await fetch(`${API_URL}/students`);

        if (!response.ok) {
            throw new Error("Failed to load students");
        }

        const students = await response.json();

        displayStudents(students);

    } catch (error) {

        console.error(error);

        showMessage(
            "Cannot connect to backend.",
            "error"
        );
    }
}


// Display students

function displayStudents(students) {

    studentTableBody.innerHTML = "";

    if (students.length === 0) {

        emptyMessage.style.display = "block";

        return;
    }

    emptyMessage.style.display = "none";

    students.forEach(student => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${student.id}</td>

            <td>${escapeHtml(student.name)}</td>

            <td>${escapeHtml(student.email)}</td>

            <td>${escapeHtml(student.course)}</td>

            <td>
                <button
                    class="btn-edit"
                    onclick="editStudent(
                        ${student.id},
                        '${escapeJs(student.name)}',
                        '${escapeJs(student.email)}',
                        '${escapeJs(student.course)}'
                    )"
                >
                    Edit
                </button>

                <button
                    class="btn-delete"
                    onclick="deleteStudent(${student.id})"
                >
                    Delete
                </button>
            </td>
        `;

        studentTableBody.appendChild(row);
    });
}


// Add / Update student

studentForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const data = {
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        course: courseInput.value.trim()
    };

    try {

        let response;

        if (studentId.value) {

            // UPDATE

            response = await fetch(
                `${API_URL}/students/${studentId.value}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(data)
                }
            );

        } else {

            // CREATE

            response = await fetch(
                `${API_URL}/students`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(data)
                }
            );
        }

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        showMessage(
            result.message,
            "success"
        );

        resetForm();

        loadStudents();

    } catch (error) {

        console.error(error);

        showMessage(
            error.message,
            "error"
        );
    }
});


// Edit student

function editStudent(id, name, email, course) {

    studentId.value = id;

    nameInput.value = name;
    emailInput.value = email;
    courseInput.value = course;

    formTitle.textContent = "Edit Student";

    cancelButton.classList.remove("hidden");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// Cancel edit

cancelButton.addEventListener("click", () => {

    resetForm();

});


// Reset form

function resetForm() {

    studentForm.reset();

    studentId.value = "";

    formTitle.textContent = "Add New Student";

    cancelButton.classList.add("hidden");
}


// Delete student

async function deleteStudent(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this student?"
    );

    if (!confirmed) {
        return;
    }

    try {

        const response = await fetch(
            `${API_URL}/students/${id}`,
            {
                method: "DELETE"
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        showMessage(
            result.message,
            "success"
        );

        loadStudents();

    } catch (error) {

        console.error(error);

        showMessage(
            error.message,
            "error"
        );
    }
}


// Show message

function showMessage(text, type) {

    message.textContent = text;

    message.className = type;

    setTimeout(() => {
        message.textContent = "";
        message.className = "";
    }, 3000);
}


// Security helper

function escapeHtml(text) {

    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}


// Escape JavaScript string

function escapeJs(text) {

    return String(text)
        .replaceAll("\\", "\\\\")
        .replaceAll("'", "\\'")
        .replaceAll("\n", "\\n")
        .replaceAll("\r", "\\r");
}