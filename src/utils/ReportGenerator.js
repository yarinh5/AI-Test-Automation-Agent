import fs from "fs-extra";
import path from "path";
import chalk from "chalk";

/**
 * Report generator for test results and analysis
 */
export class ReportGenerator {
  constructor(options = {}) {
    this.options = {
      outputDir: "./reports",
      format: "html", // html, json, markdown, console
      includeCoverage: true,
      includeSuggestions: true,
      ...options,
    };
  }

  /**
   * Generate comprehensive test report
   * @param {Object} testResults - Test execution results
   * @param {Object} generationResults - Test generation results
   * @param {Object} options - Report options
   * @returns {Promise<string>} Path to generated report
   */
  async generateReport(testResults, generationResults, options = {}) {
    const reportOptions = { ...this.options, ...options };
    const report = this.buildReport(testResults, generationResults, reportOptions);

    await fs.ensureDir(reportOptions.outputDir);

    let reportPath;
    switch (reportOptions.format) {
      case "html":
        reportPath = await this.generateHTMLReport(report, reportOptions);
        break;
      case "json":
        reportPath = await this.generateJSONReport(report, reportOptions);
        break;
      case "markdown":
        reportPath = await this.generateMarkdownReport(report, reportOptions);
        break;
      case "console":
        this.generateConsoleReport(report);
        return null;
      default:
        throw new Error(`Unsupported report format: ${reportOptions.format}`);
    }

    return reportPath;
  }

  /**
   * Build comprehensive report data
   * @private
   */
  buildReport(testResults, generationResults, options) {
    const report = {
      metadata: {
        timestamp: new Date().toISOString(),
        version: "1.0.0",
        format: options.format,
      },
      summary: {
        totalFiles: generationResults.length,
        unitTestsGenerated: 0,
        integrationTestsGenerated: 0,
        testsExecuted: 0,
        testsPassed: 0,
        testsFailed: 0,
        coverage: null,
        errors: 0,
      },
      files: [],
      suggestions: [],
      errors: [],
      performance: {
        generationTime: 0,
        executionTime: 0,
        totalTime: 0,
      },
    };

    // Process generation results
    for (const result of generationResults) {
      const fileReport = {
        filePath: result.filePath,
        analysis: result.analysis,
        hasUnitTests: !!result.unitTests,
        hasIntegrationTests: !!result.integrationTests,
        unitTestPath: result.unitTests?.path,
        integrationTestPath: result.integrationTests?.path,
        suggestions: result.suggestions || [],
        errors: result.errors || [],
      };

      report.files.push(fileReport);

      if (result.unitTests) {
        report.summary.unitTestsGenerated++;
      }
      if (result.integrationTests) {
        report.summary.integrationTestsGenerated++;
      }
      report.summary.errors += result.errors?.length || 0;
      report.suggestions.push(...(result.suggestions || []));
      report.errors.push(...(result.errors || []));
    }

    // Process test execution results
    if (testResults && testResults.success) {
      const stats = testResults.statistics;
      report.summary.testsExecuted = stats.totalTests;
      report.summary.testsPassed = stats.passedTests;
      report.summary.testsFailed = stats.failedTests;
      report.summary.coverage = stats.coverage;
      report.performance.executionTime = stats.duration;
    }

    return report;
  }

  /**
   * Generate HTML report
   * @private
   */
  async generateHTMLReport(report, options) {
    const html = this.buildHTMLTemplate(report);
    const reportPath = path.join(options.outputDir, `test-report-${Date.now()}.html`);
    await fs.writeFile(reportPath, html);
    return reportPath;
  }

  /**
   * Build HTML template
   * @private
   */
  buildHTMLTemplate(report) {
    const { summary, files, suggestions, errors } = report;
    
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>AI Test Automation Report</title>
    <style>
        ${this.getCSSStyles()}
    </style>
</head>
<body>
    <div class="container">
        <header class="header">
            <h1>🤖 AI Test Automation Report</h1>
            <p class="timestamp">Generated: ${report.metadata.timestamp}</p>
        </header>

        <section class="summary">
            <h2>📊 Summary</h2>
            <div class="stats-grid">
                <div class="stat-card">
                    <h3>Files Processed</h3>
                    <span class="stat-value">${summary.totalFiles}</span>
                </div>
                <div class="stat-card">
                    <h3>Unit Tests Generated</h3>
                    <span class="stat-value">${summary.unitTestsGenerated}</span>
                </div>
                <div class="stat-card">
                    <h3>Integration Tests Generated</h3>
                    <span class="stat-value">${summary.integrationTestsGenerated}</span>
                </div>
                <div class="stat-card">
                    <h3>Tests Executed</h3>
                    <span class="stat-value">${summary.testsExecuted}</span>
                </div>
                <div class="stat-card">
                    <h3>Tests Passed</h3>
                    <span class="stat-value success">${summary.testsPassed}</span>
                </div>
                <div class="stat-card">
                    <h3>Tests Failed</h3>
                    <span class="stat-value ${summary.testsFailed > 0 ? 'error' : ''}">${summary.testsFailed}</span>
                </div>
            </div>
        </section>

        ${summary.coverage ? this.buildCoverageSection(summary.coverage) : ''}

        <section class="files">
            <h2>📁 Files Analysis</h2>
            <div class="files-grid">
                ${files.map(file => this.buildFileCard(file)).join('')}
            </div>
        </section>

        ${suggestions.length > 0 ? this.buildSuggestionsSection(suggestions) : ''}
        ${errors.length > 0 ? this.buildErrorsSection(errors) : ''}
    </div>
</body>
</html>
    `.trim();
  }

  /**
   * Get CSS styles for HTML report
   * @private
   */
  getCSSStyles() {
    return `
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
            min-height: 100vh;
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
        }

        .header {
            text-align: center;
            margin-bottom: 40px;
            background: white;
            padding: 30px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }

        .header h1 {
            color: #2c3e50;
            font-size: 2.5em;
            margin-bottom: 10px;
        }

        .timestamp {
            color: #7f8c8d;
            font-size: 1.1em;
        }

        .summary {
            background: white;
            padding: 30px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            margin-bottom: 30px;
        }

        .summary h2 {
            color: #2c3e50;
            margin-bottom: 20px;
            font-size: 1.8em;
        }

        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
        }

        .stat-card {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 25px;
            border-radius: 12px;
            text-align: center;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        }

        .stat-card h3 {
            font-size: 1em;
            margin-bottom: 10px;
            opacity: 0.9;
        }

        .stat-value {
            font-size: 2.5em;
            font-weight: bold;
        }

        .stat-value.success {
            color: #27ae60;
        }

        .stat-value.error {
            color: #e74c3c;
        }

        .files {
            background: white;
            padding: 30px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            margin-bottom: 30px;
        }

        .files h2 {
            color: #2c3e50;
            margin-bottom: 20px;
            font-size: 1.8em;
        }

        .files-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
        }

        .file-card {
            border: 1px solid #e0e0e0;
            border-radius: 10px;
            padding: 20px;
            background: #f8f9fa;
        }

        .file-card h3 {
            color: #2c3e50;
            margin-bottom: 15px;
            font-size: 1.2em;
        }

        .file-stats {
            display: flex;
            justify-content: space-between;
            margin-bottom: 15px;
        }

        .file-stat {
            text-align: center;
        }

        .file-stat .label {
            font-size: 0.9em;
            color: #7f8c8d;
            margin-bottom: 5px;
        }

        .file-stat .value {
            font-size: 1.2em;
            font-weight: bold;
            color: #2c3e50;
        }

        .status-badges {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
        }

        .status-badge {
            padding: 5px 12px;
            border-radius: 20px;
            font-size: 0.8em;
            font-weight: bold;
        }

        .status-badge.unit {
            background: #3498db;
            color: white;
        }

        .status-badge.integration {
            background: #9b59b6;
            color: white;
        }

        .suggestions, .errors {
            background: white;
            padding: 30px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            margin-bottom: 30px;
        }

        .suggestions h2, .errors h2 {
            color: #2c3e50;
            margin-bottom: 20px;
            font-size: 1.8em;
        }

        .suggestion-item, .error-item {
            background: #f8f9fa;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 10px;
            border-left: 4px solid #3498db;
        }

        .error-item {
            border-left-color: #e74c3c;
        }

        .coverage-section {
            background: white;
            padding: 30px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
            margin-bottom: 30px;
        }

        .coverage-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 20px;
        }

        .coverage-item {
            text-align: center;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border-radius: 10px;
        }

        .coverage-item h4 {
            margin-bottom: 10px;
            font-size: 1em;
        }

        .coverage-value {
            font-size: 2em;
            font-weight: bold;
        }
    `;
  }

  /**
   * Build coverage section HTML
   * @private
   */
  buildCoverageSection(coverage) {
    return `
        <section class="coverage-section">
            <h2>📈 Coverage Report</h2>
            <div class="coverage-grid">
                <div class="coverage-item">
                    <h4>Statements</h4>
                    <div class="coverage-value">${coverage.statements}%</div>
                </div>
                <div class="coverage-item">
                    <h4>Branches</h4>
                    <div class="coverage-value">${coverage.branches}%</div>
                </div>
                <div class="coverage-item">
                    <h4>Functions</h4>
                    <div class="coverage-value">${coverage.functions}%</div>
                </div>
                <div class="coverage-item">
                    <h4>Lines</h4>
                    <div class="coverage-value">${coverage.lines}%</div>
                </div>
            </div>
        </section>
    `;
  }

  /**
   * Build file card HTML
   * @private
   */
  buildFileCard(file) {
    const statusBadges = [];
    if (file.hasUnitTests) statusBadges.push('<span class="status-badge unit">Unit Tests</span>');
    if (file.hasIntegrationTests) statusBadges.push('<span class="status-badge integration">Integration Tests</span>');

    return `
        <div class="file-card">
            <h3>${file.filePath}</h3>
            <div class="file-stats">
                <div class="file-stat">
                    <div class="label">Functions</div>
                    <div class="value">${file.analysis.functions}</div>
                </div>
                <div class="file-stat">
                    <div class="label">Classes</div>
                    <div class="value">${file.analysis.classes}</div>
                </div>
                <div class="file-stat">
                    <div class="label">Lines</div>
                    <div class="value">${file.analysis.linesOfCode}</div>
                </div>
                <div class="file-stat">
                    <div class="label">Complexity</div>
                    <div class="value">${file.analysis.complexity}</div>
                </div>
            </div>
            <div class="status-badges">
                ${statusBadges.join('')}
            </div>
        </div>
    `;
  }

  /**
   * Build suggestions section HTML
   * @private
   */
  buildSuggestionsSection(suggestions) {
    return `
        <section class="suggestions">
            <h2>💡 Suggestions</h2>
            ${suggestions.map(suggestion => `
                <div class="suggestion-item">
                    ${suggestion}
                </div>
            `).join('')}
        </section>
    `;
  }

  /**
   * Build errors section HTML
   * @private
   */
  buildErrorsSection(errors) {
    return `
        <section class="errors">
            <h2>❌ Errors</h2>
            ${errors.map(error => `
                <div class="error-item">
                    ${error}
                </div>
            `).join('')}
        </section>
    `;
  }

  /**
   * Generate JSON report
   * @private
   */
  async generateJSONReport(report, options) {
    const reportPath = path.join(options.outputDir, `test-report-${Date.now()}.json`);
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
    return reportPath;
  }

  /**
   * Generate Markdown report
   * @private
   */
  async generateMarkdownReport(report, options) {
    const markdown = this.buildMarkdownTemplate(report);
    const reportPath = path.join(options.outputDir, `test-report-${Date.now()}.md`);
    await fs.writeFile(reportPath, markdown);
    return reportPath;
  }

  /**
   * Build Markdown template
   * @private
   */
  buildMarkdownTemplate(report) {
    const { summary, files, suggestions, errors } = report;

    return `# 🤖 AI Test Automation Report

**Generated:** ${report.metadata.timestamp}

## 📊 Summary

| Metric | Value |
|--------|-------|
| Files Processed | ${summary.totalFiles} |
| Unit Tests Generated | ${summary.unitTestsGenerated} |
| Integration Tests Generated | ${summary.integrationTestsGenerated} |
| Tests Executed | ${summary.testsExecuted} |
| Tests Passed | ${summary.testsPassed} |
| Tests Failed | ${summary.testsFailed} |

${summary.coverage ? this.buildMarkdownCoverageSection(summary.coverage) : ''}

## 📁 Files Analysis

${files.map(file => this.buildMarkdownFileSection(file)).join('\n')}

${suggestions.length > 0 ? this.buildMarkdownSuggestionsSection(suggestions) : ''}
${errors.length > 0 ? this.buildMarkdownErrorsSection(errors) : ''}
    `.trim();
  }

  /**
   * Build Markdown coverage section
   * @private
   */
  buildMarkdownCoverageSection(coverage) {
    return `
## 📈 Coverage Report

| Type | Coverage |
|------|----------|
| Statements | ${coverage.statements}% |
| Branches | ${coverage.branches}% |
| Functions | ${coverage.functions}% |
| Lines | ${coverage.lines}% |
    `;
  }

  /**
   * Build Markdown file section
   * @private
   */
  buildMarkdownFileSection(file) {
    const statusBadges = [];
    if (file.hasUnitTests) statusBadges.push('✅ Unit Tests');
    if (file.hasIntegrationTests) statusBadges.push('✅ Integration Tests');

    return `
### ${file.filePath}

- **Functions:** ${file.analysis.functions}
- **Classes:** ${file.analysis.classes}
- **Lines of Code:** ${file.analysis.linesOfCode}
- **Complexity:** ${file.analysis.complexity}
- **Status:** ${statusBadges.join(', ') || 'No tests generated'}
    `;
  }

  /**
   * Build Markdown suggestions section
   * @private
   */
  buildMarkdownSuggestionsSection(suggestions) {
    return `
## 💡 Suggestions

${suggestions.map(suggestion => `- ${suggestion}`).join('\n')}
    `;
  }

  /**
   * Build Markdown errors section
   * @private
   */
  buildMarkdownErrorsSection(errors) {
    return `
## ❌ Errors

${errors.map(error => `- ${error}`).join('\n')}
    `;
  }

  /**
   * Generate console report
   * @private
   */
  generateConsoleReport(report) {
    const { summary, files } = report;

    console.log(chalk.blue.bold('\n🤖 AI Test Automation Report'));
    console.log(chalk.gray(`Generated: ${report.metadata.timestamp}\n`));

    console.log(chalk.yellow.bold('📊 Summary:'));
    console.log(chalk.white(`  Files Processed: ${summary.totalFiles}`));
    console.log(chalk.green(`  Unit Tests Generated: ${summary.unitTestsGenerated}`));
    console.log(chalk.magenta(`  Integration Tests Generated: ${summary.integrationTestsGenerated}`));
    console.log(chalk.blue(`  Tests Executed: ${summary.testsExecuted}`));
    console.log(chalk.green(`  Tests Passed: ${summary.testsPassed}`));
    console.log(chalk.red(`  Tests Failed: ${summary.testsFailed}`));

    if (summary.coverage) {
      console.log(chalk.yellow.bold('\n📈 Coverage:'));
      console.log(chalk.white(`  Statements: ${summary.coverage.statements}%`));
      console.log(chalk.white(`  Branches: ${summary.coverage.branches}%`));
      console.log(chalk.white(`  Functions: ${summary.coverage.functions}%`));
      console.log(chalk.white(`  Lines: ${summary.coverage.lines}%`));
    }

    console.log(chalk.yellow.bold('\n📁 Files Analysis:'));
    files.forEach(file => {
      console.log(chalk.white(`\n  ${file.filePath}:`));
      console.log(chalk.gray(`    Functions: ${file.analysis.functions}`));
      console.log(chalk.gray(`    Classes: ${file.analysis.classes}`));
      console.log(chalk.gray(`    Lines: ${file.analysis.linesOfCode}`));
      console.log(chalk.gray(`    Complexity: ${file.analysis.complexity}`));
      if (file.hasUnitTests) console.log(chalk.green(`    ✅ Unit Tests`));
      if (file.hasIntegrationTests) console.log(chalk.magenta(`    ✅ Integration Tests`));
    });

    console.log(chalk.gray('\n✨ Report generation completed!\n'));
  }
}
