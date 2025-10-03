#!/usr/bin/env node

/**
 * Demo script for AI Test Automation Agent
 * This script demonstrates the capabilities of the AI Test Automation Agent
 * by generating tests for the sample code and running them.
 */

import { TestGenerator } from "./src/generators/TestGenerator.js";
import { JestTestRunner } from "./src/runners/JestTestRunner.js";
import { ReportGenerator } from "./src/utils/ReportGenerator.js";
import chalk from "chalk";
import ora from "ora";
import { config } from "dotenv";

// Load environment variables
config();

async function runDemo() {
  console.log(chalk.blue.bold("\n🤖 AI Test Automation Agent Demo\n"));
  console.log(chalk.gray("This demo will generate tests for the sample code and run them.\n"));

  // Check for OpenAI API key
  if (!process.env.OPENAI_API_KEY) {
    console.log(chalk.red("❌ OpenAI API key not found!"));
    console.log(chalk.yellow("Please set your OPENAI_API_KEY environment variable:"));
    console.log(chalk.gray("export OPENAI_API_KEY='your-api-key-here'"));
    console.log(chalk.gray("or create a .env file with your API key.\n"));
    process.exit(1);
  }

  const spinner = ora("Starting demo...").start();

  try {
    // Step 1: Generate tests
    spinner.text = "Step 1: Generating tests for sample code...";
    const generator = new TestGenerator({
      outputDir: "./demo-tests",
      includeUnitTests: true,
      includeIntegrationTests: true,
    });

    const results = await generator.generateTestsForFile("./src/examples/sample-code.js");
    const saveResults = await generator.saveTests([results]);
    
    // Generate Jest configuration
    await generator.generateJestConfig();
    await generator.generateTestPackageJson();

    spinner.succeed(`Generated ${saveResults.saved.length} test files`);

    // Step 2: Install dependencies
    spinner.text = "Step 2: Installing test dependencies...";
    const runner = new JestTestRunner();
    const installResult = await runner.installDependencies("./demo-tests");
    
    if (!installResult.success) {
      spinner.warn("Dependency installation had issues, but continuing...");
    } else {
      spinner.succeed("Dependencies installed successfully");
    }

    // Step 3: Run tests
    spinner.text = "Step 3: Running generated tests...";
    const testResults = await runner.runTests("./demo-tests", {
      coverage: true,
      verbose: true,
    });

    if (testResults.success) {
      spinner.succeed("Tests executed successfully");
      
      // Parse and display results
      const parsedResults = runner.parseTestResults(testResults.results.stdout);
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
      spinner.warn(`Tests completed with issues: ${testResults.error}`);
    }

    // Step 4: Generate report
    spinner.text = "Step 4: Generating comprehensive report...";
    const reportGenerator = new ReportGenerator({
      format: "html",
      outputDir: "./demo-reports",
    });

    const reportPath = await reportGenerator.generateReport(testResults, [results], {
      format: "html",
    });

    spinner.succeed("Demo completed successfully!");

    // Display summary
    console.log(chalk.green.bold("\n🎉 Demo Summary:"));
    console.log(chalk.blue(`📁 Test files generated: ${saveResults.saved.length}`));
    console.log(chalk.blue(`📊 Test directory: ./demo-tests`));
    console.log(chalk.blue(`📈 Report generated: ${reportPath}`));
    
    console.log(chalk.yellow.bold("\n📋 Generated Files:"));
    saveResults.saved.forEach(file => {
      console.log(chalk.gray(`  ${file.type}: ${file.path}`));
    });

    console.log(chalk.green.bold("\n✨ Demo completed! Check the generated files and reports."));
    console.log(chalk.gray("\nTo run the demo again: node demo.js"));
    console.log(chalk.gray("To clean up demo files: rm -rf demo-tests demo-reports\n"));

  } catch (error) {
    spinner.fail(`Demo failed: ${error.message}`);
    console.error(chalk.red("\nError details:"));
    console.error(chalk.red(error.stack));
    process.exit(1);
  }
}

// Run the demo
runDemo().catch(error => {
  console.error(chalk.red("Demo failed with error:"), error);
  process.exit(1);
});
