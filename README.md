# 🤖 AI Test Automation Agent

AI-powered test automation agent that generates Unit Tests and Integration Tests from existing JavaScript code using OpenAI's GPT models.

## ✨ Features

- **🧪 Automatic Test Generation**: Generate comprehensive Unit Tests and Integration Tests from existing code
- **🤖 AI-Powered**: Uses OpenAI's GPT-4 for intelligent test generation
- **📊 Code Analysis**: Analyzes code structure, complexity, and dependencies
- **🏃‍♂️ Test Execution**: Run generated tests with Jest
- **📈 Coverage Reports**: Generate detailed coverage and performance reports
- **🎨 Beautiful Reports**: HTML, JSON, and Markdown report formats
- **⚡ CLI Interface**: Easy-to-use command line interface
- **🔧 Configurable**: Customizable test frameworks and options

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- OpenAI API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd ai-test-automation-agent
```

2. Install dependencies:
```bash
npm install
```

3. Set up your OpenAI API key:
```bash
# Option 1: Environment variable
export OPENAI_API_KEY="your-api-key-here"

# Option 2: Create .env file
cp env.example .env
# Edit .env file and add your API key
```

4. Run the quick start:
```bash
npm run quick-start
```

### Basic Usage

#### Generate Tests for a Single File
```bash
# Using npm script
npm run generate src/examples/sample-code.js

# Or directly
node src/index.js generate src/examples/sample-code.js
```

#### Generate Tests for a Directory
```bash
node src/index.js generate src/ --output ./my-tests
```

#### Run Generated Tests
```bash
# Using npm script
npm run run-tests

# Or directly
node src/index.js run ./generated-tests
```

#### Complete Workflow
```bash
# Using npm script
npm run workflow src/examples/sample-code.js --report-format html

# Or directly
node src/index.js workflow src/examples/sample-code.js --report-format html
```

#### Run Demo
```bash
# Using npm script
npm run demo

# Or directly
node demo.js
```

## 📖 Commands

### `generate <path>`
Generate tests for files or directories.

**Options:**
- `-o, --output <dir>` - Output directory for generated tests (default: ./generated-tests)
- `-f, --framework <framework>` - Test framework to use (default: jest)
- `--unit-only` - Generate only unit tests
- `--integration-only` - Generate only integration tests
- `--no-edge-cases` - Skip edge case testing
- `--no-mocking` - Skip mocking in tests
- `--api-key <key>` - OpenAI API key
- `--verbose` - Verbose output

**Examples:**
```bash
# Generate tests for a single file
node src/index.js generate src/utils/helper.js

# Generate only unit tests
node src/index.js generate src/ --unit-only

# Generate tests with custom output directory
node src/index.js generate src/ --output ./custom-tests
```

### `run [path]`
Run generated tests.

**Options:**
- `--watch` - Run tests in watch mode
- `--coverage` - Generate coverage report
- `--verbose` - Verbose output
- `--install` - Install dependencies before running

**Examples:**
```bash
# Run tests with coverage
node src/index.js run --coverage

# Run tests in watch mode
node src/index.js run --watch

# Run specific test file
node src/index.js run ./generated-tests/sample-code.unit.test.js
```

### `analyze <path>`
Analyze code and generate suggestions.

**Options:**
- `--output <format>` - Output format (console, json, html) (default: console)
- `--save <file>` - Save analysis to file

**Examples:**
```bash
# Analyze code and display suggestions
node src/index.js analyze src/examples/sample-code.js

# Save analysis to JSON file
node src/index.js analyze src/ --output json --save analysis.json
```

### `workflow <path>`
Complete workflow: generate tests, run them, and generate report.

**Options:**
- `-o, --output <dir>` - Output directory for generated tests (default: ./generated-tests)
- `--api-key <key>` - OpenAI API key
- `--report-format <format>` - Report format (html, json, markdown) (default: html)
- `--no-run` - Skip running tests
- `--verbose` - Verbose output

**Examples:**
```bash
# Complete workflow with HTML report
node src/index.js workflow src/examples/sample-code.js --report-format html

# Complete workflow without running tests
node src/index.js workflow src/ --no-run
```

## 🏗️ Architecture

The AI Test Automation Agent consists of several key components:

### Core Components

- **OpenAIAgent** (`src/agents/OpenAIAgent.js`): Handles communication with OpenAI API
- **TestGenerator** (`src/generators/TestGenerator.js`): Orchestrates test generation process
- **JestTestRunner** (`src/runners/JestTestRunner.js`): Executes generated tests
- **ReportGenerator** (`src/utils/ReportGenerator.js`): Creates comprehensive reports
- **CodeAnalyzer** (`src/utils/CodeAnalyzer.js`): Analyzes code structure and complexity

### Workflow

1. **Code Analysis**: Analyzes the input code to understand structure, functions, classes, and dependencies
2. **AI Generation**: Uses OpenAI GPT-4 to generate comprehensive test cases
3. **Test Organization**: Organizes generated tests into unit and integration test files
4. **Test Execution**: Runs the generated tests using Jest
5. **Report Generation**: Creates detailed reports with coverage and analysis

## 📊 Generated Test Types

### Unit Tests
- Function-level testing
- Edge case coverage
- Error handling
- Mocking of external dependencies
- Input validation

### Integration Tests
- Component interaction testing
- API endpoint testing
- Database integration
- External service integration
- End-to-end workflows

## 🎨 Report Formats

### HTML Report
Beautiful, interactive HTML reports with:
- Summary statistics
- Coverage visualization
- File-by-file analysis
- Test suggestions
- Error reporting

### JSON Report
Machine-readable JSON format for CI/CD integration

### Markdown Report
Clean, readable Markdown format for documentation

## 🔧 Configuration

### Environment Variables
- `OPENAI_API_KEY`: Your OpenAI API key (required)

### Jest Configuration
The agent automatically generates Jest configuration files with:
- Test environment setup
- Coverage thresholds
- File matching patterns
- Setup and teardown scripts

## 📁 Project Structure

```
ai-test-automation-agent/
├── src/
│   ├── agents/
│   │   └── OpenAIAgent.js          # OpenAI API integration
│   ├── generators/
│   │   └── TestGenerator.js        # Test generation orchestration
│   ├── runners/
│   │   └── JestTestRunner.js       # Jest test execution
│   ├── utils/
│   │   ├── CodeAnalyzer.js         # Code analysis utilities
│   │   └── ReportGenerator.js      # Report generation
│   ├── examples/
│   │   └── sample-code.js          # Sample code for demonstration
│   └── index.js                    # CLI interface
├── generated-tests/                # Generated test files
├── reports/                        # Generated reports
├── package.json
├── .eslintrc.js
└── README.md
```

## 🧪 Example Usage

Let's generate tests for the sample code:

```bash
# Quick start (recommended for first time)
npm run quick-start

# Or step by step:

# 1. Generate tests for sample code
npm run generate src/examples/sample-code.js

# 2. Run the generated tests
npm run run-tests

# 3. Generate a complete report
npm run workflow src/examples/sample-code.js --report-format html

# 4. Run the demo
npm run demo
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For issues and questions:
1. Check the documentation
2. Search existing issues
3. Create a new issue with detailed description

## 🔮 Future Enhancements

- Support for TypeScript
- Additional test frameworks (Mocha, Jasmine)
- Visual test coverage reports
- Integration with popular CI/CD platforms
- Custom test templates
- Performance benchmarking
- Test data generation

## 🚀 Quick Commands Reference

```bash
# Quick start (recommended for first time)
npm run quick-start

# Demo
npm run demo

# Generate tests
npm run generate <path>

# Run tests
npm run run-tests

# Analyze code
npm run analyze <path>

# Complete workflow
npm run workflow <path>

# Help
node src/index.js help
```

## 📋 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run quick-start` | Interactive quick start guide |
| `npm run demo` | Run the demo with sample code |
| `npm run generate` | Generate tests for files/directories |
| `npm run run-tests` | Run generated tests |
| `npm run analyze` | Analyze code and generate suggestions |
| `npm run workflow` | Complete workflow: generate, run, report |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint issues |

---

**Built with ❤️ using Node.js, OpenAI API, and Jest**
