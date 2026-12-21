

"use strict";

// Sample student records
const sampleStudents = [
    {
        id: 1,
        name: "Asha",
        subject: "Computer Science",
        mark: 92
    },
    {
        id: 2,
        name: "Ravi",
        subject: "Mathematics",
        mark: 84
    },
    {
        id: 3,
        name: "Priya",
        subject: "English",
        mark: 76
    },
    {
        id: 4,
        name: "Arun",
        subject: "Computer Science",
        mark: 88
    }
];

// Store student objects in an array
let students = [...sampleStudents];

// Get grade using mark
function getGrade(mark) {
    if (mark >= 90) return "A+";
    if (mark >= 80) return "A";
    if (mark >= 70) return "B";
    if (mark >= 60) return "C";
    if (mark >= 50) return "D";

    return "Needs practice";
}

// Calculate average mark
function getAverage() {
    if (students.length === 0) return 0;

    const total = students.reduce(
        (sum, student) => sum + student.mark,
        0
    );

    return total / students.length;
}

// Find highest mark
function getHighestMark() {
    if (students.length === 0) return 0;

    const marks = students.map(student => student.mark);

    return Math.max(...marks);
}

// Display messages
function showMessage(message) {
    document.getElementById("message").textContent = message;
}

// Create a table cell safely
function createCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value;
    return cell;
}

// Display student records
function displayStudents(records = students) {
    const table = document.getElementById("studentTable");
    const emptyMessage = document.getElementById("emptyMessage");

    table.innerHTML = "";

    if (records.length === 0) {
        emptyMessage.textContent = "No student records found.";
        return;
    }

    emptyMessage.textContent = "";

    records.forEach(student => {
        const row = document.createElement("tr");

        row.appendChild(createCell(student.id));
        row.appendChild(createCell(student.name));
        row.appendChild(createCell(student.subject));
        row.appendChild(createCell(student.mark));

        const gradeCell = document.createElement("td");
        const grade = document.createElement("span");

        grade.className = "grade";
        grade.textContent = getGrade(student.mark);

        gradeCell.appendChild(grade);
        row.appendChild(gradeCell);

        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteStudent(student.id);
        });

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        table.appendChild(row);
    });
}

// Update dashboard statistics
function updateStatistics() {
    document.getElementById("totalStudents").textContent =
        students.length;

    document.getElementById("averageMark").textContent =
        getAverage().toFixed(2);

    document.getElementById("highestMark").textContent =
        getHighestMark();
}

// Refresh the complete display
function refreshView() {
    updateStatistics();
    displayStudents();
}

// Add a new student
document.getElementById("studentForm").addEventListener(
    "submit",
    function(event) {
        event.preventDefault();

        const name = document.getElementById("studentName").value.trim();
        const subject = document.getElementById("studentSubject").value.trim();
        const markInput = document.getElementById("studentMark").value;
        const mark = Number(markInput);

        if (!name || !subject || markInput.trim() === "") {
            showMessage("Please fill in all fields.");
            return;
        }

        if (!Number.isFinite(mark) || mark < 0 || mark > 100) {
            showMessage("Enter a mark between 0 and 100.");
            return;
        }

        const newStudent = {
            id: students.length
                ? Math.max(...students.map(student => student.id)) + 1
                : 1,
            name: name,
            subject: subject,
            mark: mark
        };

        students.push(newStudent);

        refreshView();

        this.reset();

        showMessage("Student added successfully!");
    }
);

// Search student by name or subject
document.getElementById("searchInput").addEventListener(
    "input",
    function() {
        const searchText = this.value.trim().toLowerCase();

        const foundStudents = students.filter(student =>
            student.name.toLowerCase().includes(searchText) ||
            student.subject.toLowerCase().includes(searchText)
        );

        displayStudents(foundStudents);
    }
);

// Delete student record
function deleteStudent(id) {
    students = students.filter(student => student.id !== id);

    refreshView();

    showMessage("Student record deleted successfully!");
}

// Export student records as JSON
function exportData() {
    const jsonText = JSON.stringify(students, null, 2);

    const blob = new Blob([jsonText], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "student-records.json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    showMessage("Student records exported successfully!");
}

// Validate imported student records
function validateRecords(records) {
    if (!Array.isArray(records)) {
        return false;
    }

    const ids = new Set();

    return records.every(student => {
        if (
            !student ||
            !Number.isInteger(student.id) ||
            student.id < 1 ||
            typeof student.name !== "string" ||
            !student.name.trim() ||
            typeof student.subject !== "string" ||
            !student.subject.trim() ||
            typeof student.mark !== "number" ||
            !Number.isFinite(student.mark) ||
            student.mark < 0 ||
            student.mark > 100 ||
            ids.has(student.id)
        ) {
            return false;
        }

        ids.add(student.id);
        return true;
    });
}

// Import student records from JSON
document.getElementById("importFile").addEventListener(
    "change",
    async function(event) {
        const file = event.target.files[0];

        if (!file) return;

        try {
            const text = await file.text();

            const importedStudents = JSON.parse(text);

            if (!validateRecords(importedStudents)) {
                throw new Error("Invalid student records");
            }

            students = importedStudents;

            refreshView();

            showMessage("Student records imported successfully!");

        } catch (error) {
            showMessage(
                "Invalid JSON file. Please select a valid student records file."
            );
        } finally {
            event.target.value = "";
        }
    }
);

// Reset sample student data
document.getElementById("resetBtn").addEventListener(
    "click",
    function() {
        const confirmReset = confirm(
            "Do you want to restore the sample student records?"
        );

        if (!confirmReset) return;

        students = [...sampleStudents];

        document.getElementById("studentForm").reset();
        document.getElementById("searchInput").value = "";

        refreshView();

        showMessage("Sample student data restored successfully!");
    }
);

// Export button
document.getElementById("exportBtn").addEventListener(
    "click",
    exportData
);

// Display initial records
refreshView();
