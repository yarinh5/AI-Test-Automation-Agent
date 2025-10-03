# 🤖 AI Test Automation Agent

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4-blue.svg)](https://openai.com/)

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
git clone https://github.com/yarinh5/AI-Test-Automation-Agent.git
cd AI-Test-Automation-Agent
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

## 📖 Usage

### Generate Tests
```bash
# Generate tests for a single file
npm run generate src/examples/sample-code.js

# Generate tests for a directory
node src/index.js generate src/ --output ./my-tests
```

### Run Tests
```bash
# Run generated tests
npm run run-tests

# Run with coverage
node src/index.js run --coverage
```

### Complete Workflow
```bash
# Generate, run, and report
npm run workflow src/examples/sample-code.js --report-format html
```

### Demo
```bash
# Run the demo
npm run demo
```

## 🏗️ Architecture

The AI Test Automation Agent consists of several key components:

- **OpenAIAgent**: Handles communication with OpenAI API
- **TestGenerator**: Orchestrates test generation process
- **JestTestRunner**: Executes generated tests
- **ReportGenerator**: Creates comprehensive reports
- **CodeAnalyzer**: Analyzes code structure and complexity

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

## 📁 Project Structure

```
AI-Test-Automation-Agent/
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
├── jest.config.js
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
# Quick start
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

---

**Built with ❤️ using Node.js, OpenAI API, and Jest**

[GitHub Repository](https://github.com/yarinh5/AI-Test-Automation-Agent)
