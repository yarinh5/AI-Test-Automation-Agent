#!/usr/bin/env node

import { Command } from "commander";
import chalk from "chalk";
import ora from "ora";
import { TestGenerator } from "./generators/TestGenerator.js";
import { JestTestRunner } from "./runners/JestTestRunner.js";
import { ReportGenerator } from "./utils/ReportGenerator.js";
import { CodeAnalyzer } from "./utils/CodeAnalyzer.js";
import fs from "fs-extra";
import path from "path";
import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
config({ path: join(__dirname, "../.env") });

const program = new Command();

program
  .name("ai-test-agent")
  .description("AI-powered test automation agent that generates Unit Tests and Integration Tests")
  .version("1.0.0");

// Generate tests command
program
  .command("generate")
  .description("Generate tests for JavaScript files")
  .argument("<path>", "Path to file or directory")
  .option("-o, --output <dir>", "Output directory for generated tests", "./generated-tests")
  .option("-f, --framework <framework>", "Test framework to use", "jest")
  .option("--unit-only", "Generate only unit tests")
  .option("--integration-only", "Generate only integration tests")
  .option("--no-edge-cases", "Skip edge case testing")
  .option("--no-mocking", "Skip mocking in tests")
  .option("--api-key <key>", "OpenAI API key")
  .option("--verbose", "Verbose output")
  .action(async (filePath, options) => {
    const spinner = ora("Initializing AI Test Agent...").start();

    try {
      // Validate input path
      if (!await fs.pathExists(filePath)) {
        spinner.fail(`Path does not exist: ${filePath}`);
        process.exit(1);
      }

      // Initialize test generator
      spinner.text = "Setting up test generator...";
      const generator = new TestGenerator({
        apiKey: options.apiKey,
        outputDir: options.output,
        testFramework: options.framework,
        includeUnitTests: !options.integrationOnly,
        includeIntegrationTests: !options.unitOnly,
        includeEdgeCases: options.edgeCases !== false,
        includeMocking: options.mocking !== false,
      });

      // Generate tests
      spinner.text = "Analyzing code and generating tests...";
      let results;
      
      const stat = await fs.stat(filePath);
      if (stat.isDirectory()) {
        results = await generator.generateTestsForDirectory(filePath);
      } else {
        results = [await generator.generateTestsForFile(filePath)];
      }

      // Save tests
      spinner.text = "Saving generated tests...";
      const saveResults = await generator.saveTests(results);

      // Generate Jest configuration
      spinner.text = "Generating Jest configuration...";
      await generator.generateJestConfig();
      await generator.generateTestPackageJson();

      spinner.succeed(`Successfully generated ${saveResults.saved.length} test files`);

      // Display results
      console.log(chalk.green.bold("\n✅ Test Generation Complete!"));
      console.log(chalk.blue(`📁 Output directory: ${options.output}`));
      console.log(chalk.blue(`📊 Files processed: ${results.length}`));
      console.log(chalk.blue(`🧪 Test files generated: ${saveResults.saved.length}`));

      if (saveResults.errors.length > 0) {
        console.log(chalk.red(`❌ Errors: ${saveResults.errors.length}`));
        saveResults.errors.forEach(error => {
          console.log(chalk.red(`  - ${error.filePath}: ${error.error}`));
        });
      }

      // Show generated files
      if (options.verbose) {
        console.log(chalk.yellow.bold("\n📋 Generated Files:"));
        saveResults.saved.forEach(file => {
          console.log(chalk.gray(`  ${file.type}: ${file.path}`));
        });
      }

    } catch (error) {
      spinner.fail(`Test generation failed: ${error.message}`);
      if (options.verbose) {
        console.error(chalk.red(error.stack));
      }
      process.exit(1);
    }
  });

// Run tests command
program
  .command("run")
  .description("Run generated tests")
  .argument("[path]", "Path to test file or directory", "./generated-tests")
  .option("--watch", "Run tests in watch mode")
  .option("--coverage", "Generate coverage report")
  .option("--verbose", "Verbose output")
  .option("--install", "Install dependencies before running")
  .action(async (testPath, options) => {
    const spinner = ora("Initializing test runner...").start();

    try {
      const runner = new JestTestRunner({
        verbose: options.verbose,
        coverage: options.coverage,
        watch: options.watch,
      });

      // Install dependencies if requested
      if (options.install) {
        spinner.text = "Installing test dependencies...";
        const installResult = await runner.installDependencies(testPath);
        if (!installResult.success) {
          spinner.fail(`Dependency installation failed: ${installResult.error}`);
          process.exit(1);
        }
        spinner.succeed("Dependencies installed successfully");
      }

      // Run tests
      spinner.text = options.watch ? "Starting tests in watch mode..." : "Running tests...";
      const results = await runner.runTests(testPath, {
        watch: options.watch,
        coverage: options.coverage,
        verbose: options.verbose,
      });

      if (results.success) {
        spinner.succeed("Tests completed successfully");
        
        // Parse and display results
        const parsedResults = runner.parseTestResults(results.results.stdout);
        console.log(chalk.green.bold("\n✅ Test Results:"));
        console.log(chalk.blue(`  Total Tests: ${parsedResults.totalTests}`));
        console.log(chalk.green(`  Passed: ${parsedResults.passedTests}`));
        console.log(chalk.red(`  Failed: ${parsedResults.failedTests}`));
        console.log(chalk.yellow(`  Skipped: ${parsedResults.skippedTests}`));
        console.log(chalk.blue(`  Duration: ${parsedResults.duration}s`));

        if (parsedResults.coverage) {
          console.log(chalk.yellow.bold("\n📈 Coverage:"));
          console.log(chalk.blue(`  Statements: ${parsedResults.coverage.statements}%`));
          console.log(chalk.blue(`  Branches: ${parsedResults.coverage.branches}%`));
          console.log(chalk.blue(`  Functions: ${parsedResults.coverage.functions}%`));
          console.log(chalk.blue(`  Lines: ${parsedResults.coverage.lines}%`));
        }
      } else {
        spinner.fail(`Tests failed: ${results.error}`);
        if (options.verbose) {
          console.error(chalk.red(results.results?.stderr || ""));
        }
        process.exit(1);
      }

    } catch (error) {
      spinner.fail(`Test execution failed: ${error.message}`);
      if (options.verbose) {
        console.error(chalk.red(error.stack));
      }
      process.exit(1);
    }
  });

// Analyze command
program
  .command("analyze")
  .description("Analyze code and generate suggestions")
  .argument("<path>", "Path to file or directory")
  .option("--output <format>", "Output format (console, json, html)", "console")
  .option("--save <file>", "Save analysis to file")
  .action(async (filePath, options) => {
    const spinner = ora("Analyzing code...").start();

    try {
      let analysis;
      const stat = await fs.stat(filePath);
      
      if (stat.isDirectory()) {
        analysis = await CodeAnalyzer.analyzeDirectory(filePath);
      } else {
        const sourceCode = await fs.readFile(filePath, "utf8");
        analysis = [CodeAnalyzer.analyzeCode(sourceCode, filePath)];
      }

      spinner.succeed("Code analysis completed");

      // Generate suggestions
      const suggestions = analysis.flatMap(result => 
        CodeAnalyzer.generateTestSuggestions(result)
      );

      // Display results
      console.log(chalk.green.bold("\n🔍 Code Analysis Results:"));
      console.log(chalk.blue(`📁 Files analyzed: ${analysis.length}`));
      console.log(chalk.blue(`💡 Suggestions: ${suggestions.length}`));

      analysis.forEach(result => {
        console.log(chalk.yellow.bold(`\n📄 ${result.filePath}:`));
        console.log(chalk.gray(`  Functions: ${result.functions.length}`));
        console.log(chalk.gray(`  Classes: ${result.classes.length}`));
        console.log(chalk.gray(`  Lines of Code: ${result.linesOfCode}`));
        console.log(chalk.gray(`  Complexity: ${result.complexity}`));
      });

      if (suggestions.length > 0) {
        console.log(chalk.yellow.bold("\n💡 Test Suggestions:"));
        suggestions.forEach((suggestion, index) => {
          console.log(chalk.gray(`  ${index + 1}. ${suggestion}`));
        });
      }

      // Save analysis if requested
      if (options.save) {
        const reportData = {
          timestamp: new Date().toISOString(),
          files: analysis,
          suggestions,
        };

        if (options.output === "json") {
          await fs.writeFile(options.save, JSON.stringify(reportData, null, 2));
        } else {
          await fs.writeFile(options.save, JSON.stringify(reportData, null, 2));
        }

        console.log(chalk.green(`\n💾 Analysis saved to: ${options.save}`));
      }

    } catch (error) {
      spinner.fail(`Analysis failed: ${error.message}`);
      console.error(chalk.red(error.stack));
      process.exit(1);
    }
  });

// Full workflow command
program
  .command("workflow")
  .description("Complete workflow: generate tests, run them, and generate report")
  .argument("<path>", "Path to file or directory")
  .option("-o, --output <dir>", "Output directory for generated tests", "./generated-tests")
  .option("--api-key <key>", "OpenAI API key")
  .option("--report-format <format>", "Report format (html, json, markdown)", "html")
  .option("--no-run", "Skip running tests")
  .option("--verbose", "Verbose output")
  .action(async (filePath, options) => {
    const spinner = ora("Starting complete workflow...").start();

    try {
      // Step 1: Generate tests
      spinner.text = "Step 1: Generating tests...";
      const generator = new TestGenerator({
        apiKey: options.apiKey,
        outputDir: options.output,
      });

      let results;
      const stat = await fs.stat(filePath);
      if (stat.isDirectory()) {
        results = await generator.generateTestsForDirectory(filePath);
      } else {
        results = [await generator.generateTestsForFile(filePath)];
      }

      const saveResults = await generator.saveTests(results);
      await generator.generateJestConfig();
      await generator.generateTestPackageJson();

      spinner.succeed(`Generated ${saveResults.saved.length} test files`);

      // Step 2: Run tests (if not skipped)
      let testResults = null;
      if (options.run !== false) {
        spinner.text = "Step 2: Running tests...";
        const runner = new JestTestRunner();
        
        // Install dependencies first
        await runner.installDependencies(options.output);
        
        testResults = await runner.runTests(options.output, {
          coverage: true,
          verbose: options.verbose,
        });

        if (testResults.success) {
          spinner.succeed("Tests executed successfully");
        } else {
          spinner.warn(`Tests completed with issues: ${testResults.error}`);
        }
      }

      // Step 3: Generate report
      spinner.text = "Step 3: Generating report...";
      const reportGenerator = new ReportGenerator({
        format: options.reportFormat,
        outputDir: "./reports",
      });

      const reportPath = await reportGenerator.generateReport(testResults, results, {
        format: options.reportFormat,
      });

      spinner.succeed("Workflow completed successfully");

      // Display summary
      console.log(chalk.green.bold("\n🎉 Complete Workflow Summary:"));
      console.log(chalk.blue(`📁 Files processed: ${results.length}`));
      console.log(chalk.blue(`🧪 Test files generated: ${saveResults.saved.length}`));
      
      if (testResults && testResults.success) {
        const parsedResults = JestTestRunner.prototype.parseTestResults(testResults.results.stdout);
        console.log(chalk.blue(`✅ Tests passed: ${parsedResults.passedTests}`));
        console.log(chalk.blue(`❌ Tests failed: ${parsedResults.failedTests}`));
      }

      if (reportPath) {
        console.log(chalk.green(`📊 Report generated: ${reportPath}`));
      }

    } catch (error) {
      spinner.fail(`Workflow failed: ${error.message}`);
      if (options.verbose) {
        console.error(chalk.red(error.stack));
      }
      process.exit(1);
    }
  });

// Help command
program
  .command("help")
  .description("Show detailed help information")
  .action(() => {
    console.log(chalk.blue.bold("\n🤖 AI Test Automation Agent Help\n"));
    
    console.log(chalk.yellow.bold("Commands:"));
    console.log(chalk.white("  generate <path>     Generate tests for files or directories"));
    console.log(chalk.white("  run [path]          Run generated tests"));
    console.log(chalk.white("  analyze <path>      Analyze code and generate suggestions"));
    console.log(chalk.white("  workflow <path>     Complete workflow: generate, run, report"));
    console.log(chalk.white("  help                Show this help message\n"));

    console.log(chalk.yellow.bold("Examples:"));
    console.log(chalk.gray("  # Generate tests for a single file"));
    console.log(chalk.white("  ai-test-agent generate src/utils/helper.js"));
    console.log(chalk.gray("  # Generate tests for entire directory"));
    console.log(chalk.white("  ai-test-agent generate src/ --output ./tests"));
    console.log(chalk.gray("  # Run tests with coverage"));
    console.log(chalk.white("  ai-test-agent run --coverage"));
    console.log(chalk.gray("  # Complete workflow"));
    console.log(chalk.white("  ai-test-agent workflow src/ --report-format html\n"));

    console.log(chalk.yellow.bold("Environment Variables:"));
    console.log(chalk.white("  OPENAI_API_KEY      Your OpenAI API key (required)\n"));

    console.log(chalk.gray("For more information, visit: https://github.com/your-repo/ai-test-automation-agent"));
  });

// Error handling
program.on("command:*", () => {
  console.error(chalk.red(`Invalid command: ${program.args.join(" ")}`));
  console.log(chalk.yellow("Use 'ai-test-agent help' to see available commands"));
  process.exit(1);
});

// Parse command line arguments
program.parse();
