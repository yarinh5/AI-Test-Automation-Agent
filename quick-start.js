#!/usr/bin/env node

/**
 * Quick Start Script for AI Test Automation Agent
 * This script provides a simple way to get started with the AI Test Automation Agent
 */

import { execSync } from "child_process";
import fs from "fs-extra";
import chalk from "chalk";
import { config } from "dotenv";

// Load environment variables
config();

console.log(chalk.blue.bold("\n🚀 AI Test Automation Agent - Quick Start\n"));

// Check if OpenAI API key is set
if (!process.env.OPENAI_API_KEY) {
  console.log(chalk.red("❌ OpenAI API key not found!"));
  console.log(chalk.yellow("Please set your OPENAI_API_KEY environment variable:"));
  console.log(chalk.gray("export OPENAI_API_KEY='your-api-key-here'"));
  console.log(chalk.gray("or create a .env file with your API key.\n"));
  process.exit(1);
}

// Check if dependencies are installed
if (!fs.existsSync("node_modules")) {
  console.log(chalk.yellow("📦 Installing dependencies..."));
  try {
    execSync("npm install", { stdio: "inherit" });
    console.log(chalk.green("✅ Dependencies installed successfully!\n"));
  } catch (error) {
    console.log(chalk.red("❌ Failed to install dependencies"));
    process.exit(1);
  }
}

console.log(chalk.green("🎯 Ready to generate tests!\n"));

// Show available commands
console.log(chalk.yellow.bold("Available Commands:"));
console.log(chalk.white("1. Generate tests for sample code:"));
console.log(chalk.gray("   node src/index.js generate src/examples/sample-code.js\n"));

console.log(chalk.white("2. Run the demo:"));
console.log(chalk.gray("   node demo.js\n"));

console.log(chalk.white("3. Generate tests for your own code:"));
console.log(chalk.gray("   node src/index.js generate <path-to-your-file>\n"));

console.log(chalk.white("4. Complete workflow with report:"));
console.log(chalk.gray("   node src/index.js workflow src/examples/sample-code.js --report-format html\n"));

console.log(chalk.white("5. Get help:"));
console.log(chalk.gray("   node src/index.js help\n"));

console.log(chalk.blue.bold("Let's start with the sample code demo!\n"));

// Ask if user wants to run the demo
console.log(chalk.yellow("Would you like to run the demo now? (y/n)"));
console.log(chalk.gray("This will generate tests for the sample code and run them."));

// For automated execution, we'll run the demo directly
console.log(chalk.blue("Running demo automatically...\n"));

try {
  execSync("node demo.js", { stdio: "inherit" });
} catch (error) {
  console.log(chalk.red("Demo failed, but you can still use the commands above manually."));
}
