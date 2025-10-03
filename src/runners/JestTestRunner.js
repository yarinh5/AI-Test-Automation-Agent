import { spawn } from "child_process";
import fs from "fs-extra";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Jest test runner for executing generated tests
 */
export class JestTestRunner {
  constructor(options = {}) {
    this.options = {
      timeout: 30000,
      verbose: true,
      coverage: true,
      watch: false,
      ...options,
    };
  }

  /**
   * Run tests for a specific file or directory
   * @param {string} testPath - Path to test file or directory
   * @param {Object} options - Run options
   * @returns {Promise<Object>} Test results
   */
  async runTests(testPath, options = {}) {
    const runOptions = { ...this.options, ...options };
    
    try {
      const jestArgs = this.buildJestArgs(testPath, runOptions);
      const results = await this.executeJest(jestArgs);
      
      return {
        success: true,
        results,
        testPath,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        testPath,
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Run all tests in the generated tests directory
   * @param {string} testDir - Path to test directory
   * @param {Object} options - Run options
   * @returns {Promise<Object>} Test results
   */
  async runAllTests(testDir = "./generated-tests", options = {}) {
    if (!await fs.pathExists(testDir)) {
      throw new Error(`Test directory does not exist: ${testDir}`);
    }

    return this.runTests(testDir, options);
  }

  /**
   * Run tests in watch mode
   * @param {string} testPath - Path to test file or directory
   * @param {Object} options - Run options
   * @returns {Promise<Object>} Watch mode results
   */
  async runTestsInWatchMode(testPath, options = {}) {
    const watchOptions = { ...this.options, ...options, watch: true };
    return this.runTests(testPath, watchOptions);
  }

  /**
   * Run tests with coverage report
   * @param {string} testPath - Path to test file or directory
   * @param {Object} options - Run options
   * @returns {Promise<Object>} Coverage results
   */
  async runTestsWithCoverage(testPath, options = {}) {
    const coverageOptions = { ...this.options, ...options, coverage: true };
    return this.runTests(testPath, coverageOptions);
  }

  /**
   * Install test dependencies
   * @param {string} testDir - Path to test directory
   * @returns {Promise<Object>} Installation results
   */
  async installDependencies(testDir = "./generated-tests") {
    const packageJsonPath = path.join(testDir, "package.json");
    
    if (!await fs.pathExists(packageJsonPath)) {
      throw new Error("package.json not found in test directory");
    }

    try {
      const results = await this.executeNpmInstall(testDir);
      return {
        success: true,
        results,
        testDir,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
        testDir,
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Build Jest command line arguments
   * @private
   */
  buildJestArgs(testPath, options) {
    const args = ["jest", testPath];

    if (options.verbose) {
      args.push("--verbose");
    }

    if (options.coverage) {
      args.push("--coverage");
    }

    if (options.watch) {
      args.push("--watch");
    }

    if (options.timeout) {
      args.push("--testTimeout", options.timeout.toString());
    }

    if (options.config) {
      args.push("--config", options.config);
    }

    if (options.updateSnapshot) {
      args.push("--updateSnapshot");
    }

    if (options.silent) {
      args.push("--silent");
    }

    return args;
  }

  /**
   * Execute Jest with given arguments
   * @private
   */
  async executeJest(args) {
    return new Promise((resolve, reject) => {
      const jestProcess = spawn("npx", args, {
        stdio: ["pipe", "pipe", "pipe"],
        shell: true,
      });

      let stdout = "";
      let stderr = "";

      jestProcess.stdout.on("data", (data) => {
        stdout += data.toString();
      });

      jestProcess.stderr.on("data", (data) => {
        stderr += data.toString();
      });

      jestProcess.on("close", (code) => {
        const results = {
          exitCode: code,
          stdout,
          stderr,
          success: code === 0,
        };

        if (code === 0) {
          resolve(results);
        } else {
          reject(new Error(`Jest execution failed with code ${code}: ${stderr}`));
        }
      });

      jestProcess.on("error", (error) => {
        reject(new Error(`Failed to start Jest: ${error.message}`));
      });
    });
  }

  /**
   * Execute npm install
   * @private
   */
  async executeNpmInstall(testDir) {
    return new Promise((resolve, reject) => {
      const npmProcess = spawn("npm", ["install"], {
        cwd: testDir,
        stdio: ["pipe", "pipe", "pipe"],
        shell: true,
      });

      let stdout = "";
      let stderr = "";

      npmProcess.stdout.on("data", (data) => {
        stdout += data.toString();
      });

      npmProcess.stderr.on("data", (data) => {
        stderr += data.toString();
      });

      npmProcess.on("close", (code) => {
        const results = {
          exitCode: code,
          stdout,
          stderr,
          success: code === 0,
        };

        if (code === 0) {
          resolve(results);
        } else {
          reject(new Error(`npm install failed with code ${code}: ${stderr}`));
        }
      });

      npmProcess.on("error", (error) => {
        reject(new Error(`Failed to start npm install: ${error.message}`));
      });
    });
  }

  /**
   * Parse Jest output to extract test results
   * @param {string} output - Jest stdout output
   * @returns {Object} Parsed test results
   */
  parseTestResults(output) {
    const results = {
      totalTests: 0,
      passedTests: 0,
      failedTests: 0,
      skippedTests: 0,
      testSuites: 0,
      passedSuites: 0,
      failedSuites: 0,
      coverage: null,
      duration: 0,
    };

    // Parse test summary
    const testSummaryMatch = output.match(/(\d+) tests?/);
    if (testSummaryMatch) {
      results.totalTests = parseInt(testSummaryMatch[1]);
    }

    const passedMatch = output.match(/(\d+) passed/);
    if (passedMatch) {
      results.passedTests = parseInt(passedMatch[1]);
    }

    const failedMatch = output.match(/(\d+) failed/);
    if (failedMatch) {
      results.failedTests = parseInt(failedMatch[1]);
    }

    const skippedMatch = output.match(/(\d+) skipped/);
    if (skippedMatch) {
      results.skippedTests = parseInt(skippedMatch[1]);
    }

    // Parse test suite summary
    const suiteSummaryMatch = output.match(/(\d+) test suites?/);
    if (suiteSummaryMatch) {
      results.testSuites = parseInt(suiteSummaryMatch[1]);
    }

    const passedSuiteMatch = output.match(/(\d+) passed/);
    if (passedSuiteMatch) {
      results.passedSuites = parseInt(passedSuiteMatch[1]);
    }

    const failedSuiteMatch = output.match(/(\d+) failed/);
    if (failedSuiteMatch) {
      results.failedSuites = parseInt(failedSuiteMatch[1]);
    }

    // Parse duration
    const durationMatch = output.match(/Time:\s+([\d.]+)s/);
    if (durationMatch) {
      results.duration = parseFloat(durationMatch[1]);
    }

    // Parse coverage if present
    const coverageMatch = output.match(/All files\s+\|\s+([\d.]+)\s+\|\s+([\d.]+)\s+\|\s+([\d.]+)\s+\|\s+([\d.]+)/);
    if (coverageMatch) {
      results.coverage = {
        statements: parseFloat(coverageMatch[1]),
        branches: parseFloat(coverageMatch[2]),
        functions: parseFloat(coverageMatch[3]),
        lines: parseFloat(coverageMatch[4]),
      };
    }

    return results;
  }

  /**
   * Generate test execution report
   * @param {Object} results - Test execution results
   * @returns {Object} Formatted report
   */
  generateReport(results) {
    const report = {
      summary: {
        success: results.success,
        timestamp: results.timestamp,
        testPath: results.testPath,
      },
      statistics: null,
      coverage: null,
      errors: null,
    };

    if (results.success && results.results) {
      report.statistics = this.parseTestResults(results.results.stdout);
      report.coverage = report.statistics.coverage;
    }

    if (!results.success) {
      report.errors = {
        message: results.error,
        stderr: results.results?.stderr || "",
      };
    }

    return report;
  }
}
