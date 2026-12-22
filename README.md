# Task Tracker CLI

A simple command-line application for tracking tasks in a local `tasks.json` file using Node.js with zero external dependencies.

Project page: https://roadmap.sh/projects/task-tracker

## Prerequisites

- Node.js 18 or newer

## Installation

Clone the repository and make the CLI executable:

```bash
git clone https://github.com/DeepHiwase/Task-Tracker-CLI.git
cd Task-Tracker-CLI
chmod +x task-cli.js
```

Run it directly with Node:

```bash
node task-cli.js <command> [arguments]
```

Optional: link `task-cli` globally so you can run `task-cli` from anywhere:

```bash
ln -s "$PWD/task-cli.js" /usr/local/bin/task-cli
```

Or add an alias to your shell config:

```bash
alias task-cli="node $PWD/task-cli.js"
```

## Usage

```bash
# Add a new task
task-cli add "Buy groceries"
# Output: Task added successfully (ID: 1)

# Update a task description
task-cli update 1 "Buy groceries and cook dinner"

# Mark a task as in-progress or done
task-cli mark-in-progress 1
task-cli mark-done 1

# Delete a task
task-cli delete 1

# List all tasks
task-cli list

# List tasks by status (todo, in-progress, done)
task-cli list todo
task-cli list in-progress
task-cli list done
```

### Commands

| Command | Arguments | Description |
| --- | --- | --- |
| `add` | `<description>` | Create a new task with status `todo`. |
| `update` | `<id> <description>` | Update an existing task's description. |
| `delete` | `<id>` | Remove a task permanently. |
| `mark-in-progress` | `<id>` | Set a task's status to `in-progress`. |
| `mark-done` | `<id>` | Set a task's status to `done`. |
| `list` | `[todo\|in-progress\|done]` | List all tasks or filter by status. |

Tasks are stored in `tasks.json` in the current working directory (created automatically on first write).
