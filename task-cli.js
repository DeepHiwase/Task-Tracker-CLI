#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");

const TASKS_FILE = path.join(process.cwd(), "tasks.json");
