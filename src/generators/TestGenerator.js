import { OpenAIAgent } from "../agents/OpenAIAgent.js";
import { CodeAnalyzer } from "../utils/CodeAnalyzer.js";
import fs from "fs-extra";
import path from "path";

/**
 * Main test generator class that orchestrates test creation
 */
export class TestGenerator {
  constructor(options = {}) {
    this.agent = new OpenAIAgent(options.apiKey);
    this.options = {
      outputDir: "./generated-tests",
      testFramework: "jest",
      includeUnitTests: true,
      includeIntegrationTests: true,
      includeEdgeCases: true,
      includeMocking: true,
      ...options,
    };
  }

  /**
   * Generate tests for a single file
   * @param {string} filePath - Path to the source file
   * @param {Object} options - Generation options
   * @returns {Promise<Object>} Generation results
   */
  async generateTestsForFile(filePath, options = {}) {
    try {
      const sourceCode = await fs.readFile(filePath, "utf8");
      const analysis = CodeAnalyzer.analyzeCode(sourceCode, filePath);
      
      const results = {
        filePath,
        analysis,
        unitTests: null,
        integrationTests: null,
        suggestions: [],
        errors: [],
      };

      // Generate unit tests
      if (this.options.includeUnitTests) {
        try {
          const unitTestCode = await this.agent.generateUnitTests(sourceCode, {
            testFramework: this.options.testFramework,
            includeEdgeCases: this.options.includeEdgeCases,
            includeMocking: this.options.includeMocking,
            testDescription: `Unit tests for ${path.basename(filePath)}`,
          });

          results.unitTests = {
            code: unitTestCode,
            path: this.getTestFilePath(filePath, "unit"),
          };
        } catch (error) {
          results.errors.push(`Unit test generation failed: ${error.message}`);
        }
      }

      // Generate integration tests
      if (this.options.includeIntegrationTests) {
        try {
          const integrationTestCode = await this.agent.generateIntegrationTests(sourceCode, {
            testFramework: this.options.testFramework,
            includeDatabaseTests: options.includeDatabaseTests || false,
            includeAPITests: options.includeAPITests || true,
            testDescription: `Integration tests for ${path.basename(filePath)}`,
          });

          results.integrationTests = {
            code: integrationTestCode,
            path: this.getTestFilePath(filePath, "integration"),
          };
        } catch (error) {
          results.errors.push(`Integration test generation failed: ${error.message}`);
        }
      }

      // Generate suggestions
      results.suggestions = CodeAnalyzer.generateTestSuggestions(analysis);

      return results;
    } catch (error) {
      throw new Error(`Failed to generate tests for file ${filePath}: ${error.message}`);
    }
  }

  /**
   * Generate tests for multiple files in a directory
   * @param {string} directoryPath - Path to directory
   * @param {Object} options - Generation options
   * @returns {Promise<Array<Object>>} Array of generation results
   */
  async generateTestsForDirectory(directoryPath, options = {}) {
    const results = [];
    const analysisResults = await CodeAnalyzer.analyzeDirectory(directoryPath, options.extensions);

    for (const analysis of analysisResults) {
      try {
        const fileResults = await this.generateTestsForFile(analysis.filePath, options);
        results.push(fileResults);
      } catch (error) {
        results.push({
          filePath: analysis.filePath,
          analysis,
          unitTests: null,
          integrationTests: null,
          suggestions: [],
          errors: [error.message],
        });
      }
    }

    return results;
  }

  /**
   * Save generated tests to files
   * @param {Array<Object>} results - Generation results
   * @returns {Promise<Object>} Save results
   */
  async saveTests(results) {
    const saveResults = {
      saved: [],
      errors: [],
      totalFiles: results.length,
    };

    // Ensure output directory exists
    await fs.ensureDir(this.options.outputDir);

    for (const result of results) {
      try {
        // Save unit tests
        if (result.unitTests) {
          await fs.ensureDir(path.dirname(result.unitTests.path));
          await fs.writeFile(result.unitTests.path, result.unitTests.code);
          saveResults.saved.push({
            type: "unit",
            path: result.unitTests.path,
            filePath: result.filePath,
          });
        }

        // Save integration tests
        if (result.integrationTests) {
          await fs.ensureDir(path.dirname(result.integrationTests.path));
          await fs.writeFile(result.integrationTests.path, result.integrationTests.code);
          saveResults.saved.push({
            type: "integration",
            path: result.integrationTests.path,
            filePath: result.filePath,
          });
        }
      } catch (error) {
        saveResults.errors.push({
          filePath: result.filePath,
          error: error.message,
        });
      }
    }

    return saveResults;
  }

  /**
   * Generate Jest configuration file
   * @param {Object} options - Configuration options
   * @returns {Promise<string>} Path to generated config file
   */
  async generateJestConfig(options = {}) {
    const config = {
      testEnvironment: "node",
      testMatch: [
        "**/generated-tests/**/*.test.js",
        "**/generated-tests/**/*.spec.js",
      ],
      collectCoverage: true,
      coverageDirectory: "coverage",
      coverageReporters: ["text", "lcov", "html"],
      coverageThreshold: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80,
        },
      },
      setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
      ...options,
    };

    const configPath = path.join(this.options.outputDir, "jest.config.js");
    const configContent = `module.exports = ${JSON.stringify(config, null, 2)};`;

    await fs.writeFile(configPath, configContent);
    return configPath;
  }

  /**
   * Generate package.json for test dependencies
   * @returns {Promise<string>} Path to generated package.json
   */
  async generateTestPackageJson() {
    const packageJson = {
      name: "generated-tests",
      version: "1.0.0",
      description: "AI-generated test suite",
      scripts: {
        test: "jest",
        "test:watch": "jest --watch",
        "test:coverage": "jest --coverage",
      },
      devDependencies: {
        jest: "^29.7.0",
        "@types/jest": "^29.5.0",
      },
    };

    const packagePath = path.join(this.options.outputDir, "package.json");
    await fs.writeFile(packagePath, JSON.stringify(packageJson, null, 2));
    return packagePath;
  }

  /**
   * Generate a comprehensive test report
   * @param {Array<Object>} results - Generation results
   * @returns {Promise<Object>} Test report
   */
  async generateTestReport(results) {
    const report = {
      summary: {
        totalFiles: results.length,
        unitTestsGenerated: 0,
        integrationTestsGenerated: 0,
        totalErrors: 0,
        suggestions: [],
      },
      files: [],
      coverage: {
        functions: 0,
        classes: 0,
        lines: 0,
        complexity: 0,
      },
    };

    let totalFunctions = 0;
    let totalClasses = 0;
    let totalLines = 0;
    let totalComplexity = 0;

    for (const result of results) {
      const fileReport = {
        filePath: result.filePath,
        hasUnitTests: !!result.unitTests,
        hasIntegrationTests: !!result.integrationTests,
        errors: result.errors,
        suggestions: result.suggestions,
        analysis: {
          functions: result.analysis.functions.length,
          classes: result.analysis.classes.length,
          linesOfCode: result.analysis.linesOfCode,
          complexity: result.analysis.complexity,
        },
      };

      report.files.push(fileReport);

      if (result.unitTests) {
        report.summary.unitTestsGenerated++;
      }
      if (result.integrationTests) {
        report.summary.integrationTestsGenerated++;
      }
      report.summary.totalErrors += result.errors.length;
      report.summary.suggestions.push(...result.suggestions);

      totalFunctions += result.analysis.functions.length;
      totalClasses += result.analysis.classes.length;
      totalLines += result.analysis.linesOfCode;
      totalComplexity += result.analysis.complexity;
    }

    report.coverage = {
      functions: totalFunctions,
      classes: totalClasses,
      lines: totalLines,
      complexity: totalComplexity,
    };

    return report;
  }

  /**
   * Get test file path for a given source file
   * @private
   */
  getTestFilePath(sourceFilePath, testType) {
    const relativePath = path.relative(process.cwd(), sourceFilePath);
    const dir = path.dirname(relativePath);
    const name = path.basename(relativePath, path.extname(relativePath));
    const extension = path.extname(relativePath);

    return path.join(
      this.options.outputDir,
      dir,
      `${name}.${testType}.test${extension}`
    );
  }
}
