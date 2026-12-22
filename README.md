# Task Tracker CLI

A simple command-line application for tracking what you need to do, what you are
working on, and what you have finished. Tasks are stored in a local JSON file, so
the app works without a database, server, or external dependencies.

This project is a practical exercise in:

- Reading and writing files with Node.js
- Parsing command-line arguments
- Validating user input
- Handling errors and edge cases
- Structuring a small CLI application

## Features

- Add a task
- Update a task description
- Delete a task
- Mark a task as `in-progress`
- Mark a task as `done`
- List all tasks
- List tasks by status: `todo`, `in-progress`, or `done`

## Commands

```bash
# Add a new task
task-cli add "Buy groceries"
# Output: Task added successfully (ID: 1)

# Update a task
task-cli update 1 "Buy groceries and cook dinner"

# Delete a task
task-cli delete 1

# Mark a task as in progress
task-cli mark-in-progress 1

# Mark a task as done
task-cli mark-done 1

# List all tasks
task-cli list

# List tasks by status
task-cli list done
task-cli list todo
task-cli list in-progress
```

### Command reference

| Command | Arguments | Description |
| --- | --- | --- |
| `add` | `<description>` | Create a new task with status `todo`. |
| `update` | `<id> <description>` | Replace a task's description. |
| `delete` | `<id>` | Remove a task permanently. |
| `mark-in-progress` | `<id>` | Set a task's status to `in-progress`. |
| `mark-done` | `<id>` | Set a task's status to `done`. |
| `list` | none | Show every task. |
| `list done` | none | Show tasks with status `done`. |
| `list todo` | none | Show tasks with status `todo` (the "not done" view). |
| `list in-progress` | none | Show tasks with status `in-progress`. |

Run the CLI with no arguments or an unknown command to display usage information.

## Example session

```bash
$ task-cli add "Buy groceries"
Task added successfully (ID: 1)

$ task-cli add "Finish JavaScript project"
Task added successfully (ID: 2)

$ task-cli mark-in-progress 2

$ task-cli list
1. [todo] Buy groceries
2. [in-progress] Finish JavaScript project

$ task-cli mark-done 1

$ task-cli list done
1. [done] Buy groceries
```

The exact list formatting is up to you, but it should be readable and include at
least the task ID, status, and description.

## Task data model

Each task has the following properties:

| Property | Type | Description |
| --- | --- | --- |
| `id` | number | Unique identifier for the task. |
| `description` | string | Short description of the task. |
| `status` | string | One of `todo`, `in-progress`, or `done`. |
| `createdAt` | string | ISO 8601 timestamp for when the task was created. |
| `updatedAt` | string | ISO 8601 timestamp for the last update. |

Example `tasks.json`:

```json
[
  {
    "id": 1,
    "description": "Buy groceries",
    "status": "todo",
    "createdAt": "2026-12-22T10:15:30.000Z",
    "updatedAt": "2026-12-22T10:15:30.000Z"
  },
  {
    "id": 2,
    "description": "Finish JavaScript project",
    "status": "in-progress",
    "createdAt": "2026-12-22T10:20:00.000Z",
    "updatedAt": "2026-12-22T10:45:00.000Z"
  }
]
```

Use `new Date().toISOString()` for timestamps. When a task is updated or its
status changes, update `updatedAt`; `createdAt` should never change.

## Technical constraints

- Use JavaScript with Node.js.
- Use only the Node.js standard library. Do not use external packages or frameworks.
- Accept input through positional command-line arguments.
- Store tasks in `tasks.json` in the current working directory.
- Create `tasks.json` automatically when it does not exist.
- Use the native filesystem API (`node:fs`) to read and write the JSON file.
- Handle invalid input and filesystem errors gracefully.

## Getting started

### Prerequisites

- Node.js 18 or newer
- A code editor such as VS Code
- Git (recommended)

Check your Node.js version:

```bash
node --version
```

### Create the project

```bash
mkdir Task-Tracker-CLI
cd Task-Tracker-CLI
git init
```

Create the CLI entry point:

```bash
touch task-cli.js
chmod +x task-cli.js
```

Add this shebang as the first line of `task-cli.js` so the file can be executed
directly:

```js
#!/usr/bin/env node
```

### Suggested project structure

```text
Task-Tracker-CLI/
├── task-cli.js     # CLI entry point and application logic
├── tasks.json      # Created automatically at runtime
└── README.md
```

For a small project, keeping everything in `task-cli.js` is fine. If the file
grows, split storage, validation, and command handling into separate modules.

### Run the CLI

During development, run it through Node:

```bash
node task-cli.js add "Buy groceries"
node task-cli.js list
```

To use the `task-cli` command shown in the examples, create a symlink:

```bash
ln -s "$PWD/task-cli.js" /usr/local/bin/task-cli
```

If you do not have permission to write to `/usr/local/bin`, use a directory
already on your `PATH`, or create a shell alias instead:

```bash
alias task-cli="node $PWD/task-cli.js"
```

## Implementation guide

### 1. Parse the command line

Read positional arguments with `process.argv`. The first two values are the Node
executable and the script path, so start from index `2`.

```js
const [command, ...args] = process.argv.slice(2);
```

Examples:

| Input | `command` | `args` |
| --- | --- | --- |
| `add "Buy groceries"` | `add` | `["Buy groceries"]` |
| `update 1 "New description"` | `update` | `["1", "New description"]` |
| `list done` | `list` | `["done"]` |

Validate that required arguments exist before doing any work. Descriptions may
contain spaces, but they must be passed as a single quoted argument.

### 2. Build the storage layer

Use `node:fs` and `node:path`. Store the file in the directory where the command
is run, not in the script's directory.

```js
const fs = require("node:fs");
const path = require("node:path");

const TASKS_FILE = path.join(process.cwd(), "tasks.json");
```

Create two helpers:

- `loadTasks()` — return `[]` if the file does not exist; otherwise read the file,
  parse the JSON, and return the task array.
- `saveTasks(tasks)` — serialize the array with `JSON.stringify(tasks, null, 2)`
  and write it to `tasks.json` using UTF-8.

Keep all file access in these helpers so the rest of the application does not
need to know how persistence works.

### 3. Implement task creation

For `add`:

1. Join the remaining arguments into the description and trim whitespace.
2. Reject an empty description with a clear error.
3. Load the existing tasks.
4. Generate the next ID. A simple approach is the highest existing ID plus one;
   this also avoids reusing IDs after deletions.
5. Set `status` to `todo` and set both timestamps to the current ISO string.
6. Append the task, save the file, and print
   `Task added successfully (ID: <id>)`.

### 4. Implement update and delete

For `update`:

1. Parse the ID and require a non-empty description.
2. Find the task by ID.
3. Replace the description and set `updatedAt` to the current timestamp.
4. Save the file and print a confirmation.

For `delete`:

1. Parse the ID and find the task.
2. Remove it from the array.
3. Save the file and print a confirmation.

If the ID is not a positive integer or no task matches it, print a helpful error
and exit with a non-zero status code.

### 5. Implement status changes

Use one shared helper for `mark-in-progress` and `mark-done`, or write two small
handlers that both:

1. Find the task by ID.
2. Set `status` to `in-progress` or `done`.
3. Set `updatedAt` to the current timestamp.
4. Save the file and print a confirmation.

Reject any status value outside the three allowed values.

### 6. Implement listing

For `list`, read the tasks and filter by the optional status argument:

- No argument: all tasks
- `todo`: only `todo`
- `in-progress`: only `in-progress`
- `done`: only `done`

Print a friendly message when there are no matching tasks. For example:

```text
No tasks found.
```

A simple output format is:

```text
1. [todo] Buy groceries
2. [in-progress] Finish JavaScript project
3. [done] Read a chapter
```

### 7. Handle errors and edge cases

Your CLI should never crash with a raw stack trace for expected user mistakes.
Handle at least these cases:

- No command supplied
- Unknown command
- Missing description or ID
- Non-numeric or invalid ID
- Task ID that does not exist
- Empty or whitespace-only description
- Invalid status passed to `list`
- `tasks.json` containing invalid JSON
- Permission errors while reading or writing
- Empty task list

Use `process.exitCode = 1` or `process.exit(1)` for failures. Print errors to
`stderr` with `console.error()` and normal output to `stdout`.

For corrupted JSON, do not silently overwrite the file. Report the problem and
tell the user which file needs attention.

### 8. Optional robustness improvement

For safer writes, write to a temporary file first and rename it over
`tasks.json`. This reduces the chance of leaving a half-written file if the
process is interrupted.

## Suggested function outline

You do not have to follow this structure exactly, but it keeps the code easy to
test and extend:

```js
function loadTasks() {}
function saveTasks(tasks) {}
function findTask(tasks, id) {}
function addTask(description) {}
function updateTask(id, description) {}
function deleteTask(id) {}
function setTaskStatus(id, status) {}
function listTasks(status) {}
function printUsage() {}
```

A command dispatch object or `switch` statement can map each command to its
handler:

```js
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
    printUsage();
    process.exitCode = 1;
}
```

## Testing checklist

Test each feature manually from a clean directory. Delete or rename
`tasks.json` between scenarios when you need a fresh state.

```bash
# Start clean
rm -f tasks.json

# Add tasks
node task-cli.js add "Buy groceries"
node task-cli.js add "Finish JavaScript project"

# Verify the stored data
cat tasks.json

# Update and list
node task-cli.js update 1 "Buy groceries and cook dinner"
node task-cli.js list

# Status changes
node task-cli.js mark-in-progress 2
node task-cli.js mark-done 1
node task-cli.js list done
node task-cli.js list todo
node task-cli.js list in-progress

# Delete and confirm
node task-cli.js delete 1
node task-cli.js list

# Error cases
node task-cli.js
node task-cli.js unknown-command
node task-cli.js add
node task-cli.js update 99 "Missing task"
node task-cli.js delete not-a-number
node task-cli.js list invalid-status
```

Also verify that:

- `tasks.json` is created automatically on the first `add`.
- New IDs do not collide after a task is deleted.
- `createdAt` stays unchanged after an update.
- `updatedAt` changes after an update or status change.
- Descriptions containing spaces and punctuation are preserved.
- Invalid JSON produces a clear error instead of being overwritten.

## Acceptance criteria

The project is complete when:

- All commands in the command reference work from the terminal.
- Tasks persist in `tasks.json` in the current directory.
- The JSON file is created automatically when missing.
- Every task contains `id`, `description`, `status`, `createdAt`, and `updatedAt`.
- Status values are limited to `todo`, `in-progress`, and `done`.
- Lists can be filtered by status.
- Expected user errors are reported clearly and do not produce raw stack traces.
- The app uses no external libraries or frameworks.

## Stretch goals

After the required features work, you can add:

- Priority levels or due dates
- A `clear` command with a confirmation prompt
- Search by keyword
- Sorting by creation date or status
- A `--help` flag with detailed examples
- Unit tests using Node's built-in `node:test` module
- Colored terminal output using ANSI escape codes (no dependency required)

## Troubleshooting

**`task-cli: command not found`**

Use `node task-cli.js ...`, create the symlink described above, or add an alias
to your shell configuration.

**`EACCES: permission denied`**

Check that you can write to the current directory and that the JSON file is not
read-only.

**`SyntaxError: Unexpected end of JSON input`**

`tasks.json` is empty or malformed. Restore valid JSON or move the file aside
before starting again.

**Changes are not visible**

Make sure every command runs in the same directory. The app intentionally stores
`tasks.json` in the current working directory.

## Learning outcomes

By completing this project, you will have practiced:

- Designing and implementing a command-line interface
- Parsing and validating positional arguments
- Persisting structured data as JSON
- Reading and writing files with Node.js
- Handling failure cases without crashing
- Testing a CLI application end to end

Happy coding!
