const API_URL = '/api/students';

// 1. Fetch and Display Students
async function fetchStudents() {
    try {
        // ADDED: { cache: 'no-store' } forces the browser to get fresh data every time
        const response = await fetch(API_URL, { cache: 'no-store' }); 
        const students = await response.json();
        
        const tbody = document.querySelector('#studentTable tbody');
        tbody.innerHTML = ''; 
        
        students.forEach(student => {
            const row = `<tr>
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td>${student.roll_number}</td>
                <td>${student.course}</td>
                <td>
                    <button class="edit-btn" onclick="editStudent(${student.id}, '${student.name}', '${student.roll_number}', '${student.course}')">Edit</button>
                    <button class="delete-btn" onclick="deleteStudent(${student.id})">Delete</button>
                </td>
            </tr>`;
            tbody.innerHTML += row;
        });
    } catch (error) {
        console.error("Error fetching students:", error);
    }
}

// 2. Handle Form Submission (Both ADD and UPDATE)
document.getElementById('studentForm').addEventListener('submit', async (e) => {
    e.preventDefault(); 
    
    const id = document.getElementById('studentId').value;
    const studentData = {
        name: document.getElementById('name').value,
        roll_number: document.getElementById('roll').value,
        course: document.getElementById('course').value
    };

    try {
        if (id) {
            await fetch(`${API_URL}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentData)
            });
        } else {
            await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(studentData)
            });
        }

        document.getElementById('studentForm').reset();
        document.getElementById('studentId').value = '';
        document.getElementById('submitBtn').innerText = 'Add Student';
        
        fetchStudents();
    } catch (error) {
        console.error("Error saving student:", error);
    }
});

// 3. Populate Form for Editing
window.editStudent = function(id, name, roll, course) {
    document.getElementById('studentId').value = id;
    document.getElementById('name').value = name;
    document.getElementById('roll').value = roll;
    document.getElementById('course').value = course;
    
    document.getElementById('submitBtn').innerText = 'Update Student';
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

// 4. Delete Student (NEW)
window.deleteStudent = async function(id) {
    // Show a confirmation popup
    if (confirm("Are you sure you want to delete this student?")) {
        try {
            await fetch(`${API_URL}/${id}`, {
                method: 'DELETE'
            });
            
            // Refresh the table after deletion
            fetchStudents();
        } catch (error) {
            console.error("Error deleting student:", error);
        }
    }
};

// 5. Initial fetch on load
fetchStudents();