#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");

const TASKS_FILE = path.join(process.cwd(), "tasks.json");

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
      default:
        printUsage();
        process.exitCode = 1;
    }
  } catch (err) {
    fail(err.message);
  }
}

main();
