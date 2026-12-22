#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");

const TASKS_FILE = path.join(process.cwd(), "tasks.json");
const VALID_STATUSES = new Set(["todo", "in-progress", "done"]);

function fail(message) {
  console.error(`Error: ${message}`);
  process.exitCode = 1;
}

function loadTasks() {
  if (!fs.existsSync(TASKS_FILE)) {
    return [];
  }

  let raw;
  try {
    raw = fs.readFileSync(TASKS_FILE, "utf8");
  } catch (err) {
    throw new Error(`Unable to read ${TASKS_FILE}: ${err.message}`);
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(
      `${TASKS_FILE} contains invalid JSON. Fix or remove the file before continuing.`
    );
  }

  if (!Array.isArray(parsed)) {
    throw new Error(`${TASKS_FILE} must contain a JSON array of tasks.`);
  }

  return parsed;
}

function saveTasks(tasks) {
  const tempFile = `${TASKS_FILE}.tmp`;
  try {
    fs.writeFileSync(tempFile, JSON.stringify(tasks, null, 2) + "\n", "utf8");
    fs.renameSync(tempFile, TASKS_FILE);
  } catch (err) {
    if (fs.existsSync(tempFile)) {
      try {
        fs.unlinkSync(tempFile);
      } catch {
        // Ignore cleanup failure
      }
    }
    throw new Error(`Unable to write ${TASKS_FILE}: ${err.message}`);
  }
}

function parseId(rawId) {
  const id = Number(rawId);
  if (!rawId || !Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

function findTaskIndex(tasks, id) {
  return tasks.findIndex((t) => t.id === id);
}

function addTask(description) {
  const trimmed = description.trim();
  if (!trimmed) {
    return fail("Task description cannot be empty.");
  }

  const tasks = loadTasks();
  const nextId = tasks.reduce((max, t) => Math.max(max, t.id || 0), 0) + 1;
  const now = new Date().toISOString();

  tasks.push({
    id: nextId,
    description: trimmed,
    status: "todo",
    createdAt: now,
    updatedAt: now,
  });

  saveTasks(tasks);
  console.log(`Task added successfully (ID: ${nextId})`);
}

function updateTask(rawId, description) {
  const id = parseId(rawId);
  if (id === null) {
    return fail("Please provide a valid positive integer task ID.");
  }

  const trimmed = description.trim();
  if (!trimmed) {
    return fail("Task description cannot be empty.");
  }

  const tasks = loadTasks();
  const index = findTaskIndex(tasks, id);
  if (index === -1) {
    return fail(`Task with ID ${id} not found.`);
  }

  tasks[index].description = trimmed;
  tasks[index].updatedAt = new Date().toISOString();
  saveTasks(tasks);
  console.log(`Task ${id} updated successfully.`);
}

function deleteTask(rawId) {
  const id = parseId(rawId);
  if (id === null) {
    return fail("Please provide a valid positive integer task ID.");
  }

  const tasks = loadTasks();
  const index = findTaskIndex(tasks, id);
  if (index === -1) {
    return fail(`Task with ID ${id} not found.`);
  }

  tasks.splice(index, 1);
  saveTasks(tasks);
  console.log(`Task ${id} deleted successfully.`);
}

function setTaskStatus(rawId, status) {
  if (!VALID_STATUSES.has(status)) {
    return fail(`Invalid status "${status}". Use: todo, in-progress, or done.`);
  }

  const id = parseId(rawId);
  if (id === null) {
    return fail("Please provide a valid positive integer task ID.");
  }

  const tasks = loadTasks();
  const index = findTaskIndex(tasks, id);
  if (index === -1) {
    return fail(`Task with ID ${id} not found.`);
  }

  tasks[index].status = status;
  tasks[index].updatedAt = new Date().toISOString();
  saveTasks(tasks);
  console.log(`Task ${id} marked as ${status}.`);
}

function listTasks(status) {
  if (status !== undefined && !VALID_STATUSES.has(status)) {
    return fail(`Invalid status "${status}". Use: todo, in-progress, or done.`);
  }

  const tasks = loadTasks();
  const filtered = status ? tasks.filter((t) => t.status === status) : tasks;

  if (filtered.length === 0) {
    console.log("No tasks found.");
    return;
  }

  for (const task of filtered) {
    console.log(`${task.id}. [${task.status}] ${task.description}`);
  }
}

function printUsage() {
  console.log(`Usage: task-cli <command> [arguments]

Commands:
  add <description>              Create a new task
  update <id> <description>      Update a task's description
  delete <id>                    Delete a task
  mark-in-progress <id>          Mark a task as in-progress
  mark-done <id>                 Mark a task as done
  list [todo|in-progress|done]   List tasks (optionally filtered by status)`);
}

function main() {
  const [command, ...args] = process.argv.slice(2);

  try {
    switch (command) {
      case "add":
        addTask(args.join(" "));
        break;
      case "update":
        updateTask(args[0], args.slice(1).join(" "));
        break;
      case "delete":
        deleteTask(args[0]);
        break;
      case "mark-in-progress":
        setTaskStatus(args[0], "in-progress");
        break;
      case "mark-done":
        setTaskStatus(args[0], "done");
        break;
      case "list":
        listTasks(args[0]);
        break;
      default:
        if (command) {
          console.error(`Error: Unknown command "${command}".\n`);
        }
        printUsage();
        process.exitCode = 1;
    }
  } catch (err) {
    fail(err.message);
  }
}

main();
