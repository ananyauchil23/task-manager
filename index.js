const express = require('express');
const app = express();

// In-memory tasks array for data storage
let tasks = [];
let nextId = 1;

// Middleware: Logger
function logger(req, res, next) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  next();
}

// Middleware: Validation for POST & PUT
function validateTask(req, res, next) {
  const { title, description } = req.body;
  if (!title || !description) {
    return res.status(400).json({ success: false, message: "Title and description are required." });
  }
  next();
}

// Express built-in middleware for JSON parsing
app.use(express.json());
app.use(logger);

// ---- API ROUTES ----

// Create Task
app.post('/tasks', validateTask, (req, res) => {
  const { title, description, status } = req.body;
  const validStatus = ['pending', 'in-progress', 'completed'];
  const tStatus = status && validStatus.includes(status) ? status : 'pending';
  
  const newTask = {
    id: nextId++,
    title,
    description,
    status: tStatus,
    createdAt: new Date().toISOString()
  };
  tasks.push(newTask);
  res.status(201).json({
    success: true,
    message: "Task created successfully.",
    data: newTask
  });
});

// Get All Tasks + Optional Filtering & Sorting
app.get('/tasks', (req, res) => {
  let filteredTasks = [...tasks];

  // Filtering by status
  if (req.query.status) {
    filteredTasks = filteredTasks.filter(task => task.status === req.query.status);
  }
  // Sorting 
  if (req.query.sort === 'createdAt') {
    filteredTasks.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  }

  res.status(200).json({
    success: true,
    message: "Tasks retrieved successfully.",
    data: filteredTasks
  });
});

// Get Single Task by ID
app.get('/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const task = tasks.find(task => task.id === id);
  if (!task) {
    return res.status(404).json({ success: false, message: "Task not found." });
  }
  res.status(200).json({
    success: true,
    message: "Task found.",
    data: task
  });
});

// Update Task
app.put('/tasks/:id', validateTask, (req, res) => {
  const id = parseInt(req.params.id);
  const { title, description, status } = req.body;
  const validStatus = ['pending', 'in-progress', 'completed'];

  const task = tasks.find(task => task.id === id);
  if (!task) {
    return res.status(404).json({ success: false, message: "Task not found." });
  }

  if (status && !validStatus.includes(status)) {
    return res.status(400).json({ success: false, message: "Invalid status value." });
  }

  task.title = title;
  task.description = description;
  if (status) task.status = status;

  res.status(200).json({
    success: true,
    message: "Task updated successfully.",
    data: task
  });
});

// Delete Task
app.delete('/tasks/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const idx = tasks.findIndex(task => task.id === id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: "Task not found." });
  }
  tasks.splice(idx, 1);
  res.status(200).json({
    success: true,
    message: "Task deleted successfully."
  });
});

// ---- Error Handling Middleware ----
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Internal server error."
  });
});

// creating a server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Task Manager API listening at http://localhost:${PORT}`);
});
