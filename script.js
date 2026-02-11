document.addEventListener('DOMContentLoaded', function() {

    const addbutton = document.getElementById('addtask');
    const input = document.getElementById('task');
    const task = document.getElementById('tasks');
    const clearall = document.getElementById("Clear");
    const searchInput = document.getElementById("search");

    // Array of task objects { text: string, completed: boolean }
    let task_array = JSON.parse(localStorage.getItem("tasks")) || [];

    // Display tasks
    function display_UI(searchTerm = "") {
        task.innerHTML = '';

        if (task_array.length === 0) {
            task.innerHTML = '<li>Not tasks added yet</li>';
            return;
        }

        task_array.forEach((item, index) => {

            let displayText = item.text;

            // Highlight search term
            if (searchTerm) {
                const regex = new RegExp(`(${searchTerm})`, "gi");
                displayText = displayText.replace(regex, `<mark>$1</mark>`);
            }

            const completedClass = item.completed ? "completed" : "";

            task.innerHTML += `
                <li draggable="true" data-index="${index}">
                    <div class="left">
                        <span class="drag-handle">☰</span>
                        <input type="checkbox" class="complete-checkbox" data-index="${index}" ${item.completed ? "checked" : ""}>
                        <span class="task-title ${completedClass}">${displayText}</span>
                        <div class="buttons">
                            <button class="Edit" data-index="${index}">Edit</button>
                            <button class="delete" data-index="${index}">Delete</button>
                        </div>
                    </div>
                </li>
            `;
        });
    }

    display_UI();

    // Add task
    addbutton.addEventListener('click', function() {
        const text = input.value.trim();
        if (text === '') {
            alert('Please enter a task');
            return;
        }

        task_array.push({ text: text, completed: false });
        localStorage.setItem('tasks', JSON.stringify(task_array));
        display_UI();
        input.value = '';
    });

    // Edit / Delete
    task.addEventListener('click', function(e) {
        const index = e.target.dataset.index;

        // Delete
        if (e.target.classList.contains('delete')) {
            task_array.splice(index, 1);
            localStorage.setItem('tasks', JSON.stringify(task_array));
            display_UI();
            alert('Task Deleted');
            return;
        }

        // Edit
        if (e.target.classList.contains('Edit')) {
            let oldtask = task_array[index].text;
            let newtask = prompt('Enter new task:', oldtask);

            if (newtask === null) return;
            newtask = newtask.trim();
            if (newtask === '') {
                alert("Task can't be empty");
                return;
            }

            task_array[index].text = newtask;
            localStorage.setItem('tasks', JSON.stringify(task_array));
            display_UI();
        }
    });

    // Complete checkbox
    task.addEventListener("change", function(e) {
        if (e.target.classList.contains("complete-checkbox")) {
            const index = e.target.dataset.index;
            task_array[index].completed = e.target.checked;
            localStorage.setItem('tasks', JSON.stringify(task_array));
            display_UI();
        }
    });

    // Clear all
    clearall.addEventListener('click', function() {
        if (confirm("Are you sure you want to clear all tasks?")) {
            localStorage.clear();
            task_array = [];
            display_UI();
        }
    });

    // Search tasks
    searchInput.addEventListener("input", function() {
        const term = this.value.trim();
        display_UI(term);
    });

    // Drag & Drop
    let draggedIndex = null;

    task.addEventListener("dragstart", function(e) {
        if (e.target.tagName === "LI") {
            draggedIndex = Number(e.target.dataset.index);
            e.dataTransfer.effectAllowed = "move";
        }
    });

    task.addEventListener("dragover", function(e) {
        e.preventDefault(); // allow drop
    });

    task.addEventListener("drop", function(e) {
        e.preventDefault();
        const target = e.target.closest("li");
        if (!target) return;

        const droppedIndex = Number(target.dataset.index);

        // Move the dragged task to new position
        const draggedTask = task_array[draggedIndex];
        task_array.splice(draggedIndex, 1); // remove from old
        task_array.splice(droppedIndex, 0, draggedTask); // insert at new

        localStorage.setItem("tasks", JSON.stringify(task_array));
        display_UI();
    });

});
