import OpenAI from "openai";
import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables from .env file
config({ path: join(__dirname, "../../.env") });

/**
 * AI Agent class for generating test code using OpenAI API
 */
export class OpenAIAgent {
  constructor(apiKey = null) {
    this.apiKey = apiKey || process.env.OPENAI_API_KEY;
    if (!this.apiKey) {
      throw new Error("OpenAI API key is required. Set OPENAI_API_KEY environment variable or pass it to constructor.");
    }

    this.client = new OpenAI({
      apiKey: this.apiKey,
    });
  }

  /**
   * Generate unit tests for a given JavaScript function
   * @param {string} sourceCode - The source code to generate tests for
   * @param {Object} options - Configuration options
   * @returns {Promise<string>} Generated test code
   */
  async generateUnitTests(sourceCode, options = {}) {
    const {
      testFramework = "jest",
      includeEdgeCases = true,
      includeMocking = true,
      testDescription = "Generated unit tests",
    } = options;

    const prompt = this.buildUnitTestPrompt(sourceCode, {
      testFramework,
      includeEdgeCases,
      includeMocking,
      testDescription,
    });

    try {
      const response = await this.client.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are an expert JavaScript testing engineer. Generate comprehensive, well-structured unit tests that cover all edge cases and scenarios. Use modern testing practices and ensure the tests are maintainable and readable.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 4000,
      });

      return response.choices[0].message.content;
    } catch (error) {
      throw new Error(`Failed to generate unit tests: ${error.message}`);
    }
  }

  /**
   * Generate integration tests for a given module or API
   * @param {string} sourceCode - The source code to generate tests for
   * @param {Object} options - Configuration options
   * @returns {Promise<string>} Generated integration test code
   */
  async generateIntegrationTests(sourceCode, options = {}) {
    const {
      testFramework = "jest",
      includeDatabaseTests = false,
      includeAPITests = true,
      testDescription = "Generated integration tests",
    } = options;

    const prompt = this.buildIntegrationTestPrompt(sourceCode, {
      testFramework,
      includeDatabaseTests,
      includeAPITests,
      testDescription,
    });

    try {
      const response = await this.client.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are an expert integration testing engineer. Generate comprehensive integration tests that test the interaction between different components, APIs, and external services. Focus on real-world scenarios and data flow.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 4000,
      });

      return response.choices[0].message.content;
    } catch (error) {
      throw new Error(`Failed to generate integration tests: ${error.message}`);
    }
  }

  /**
   * Build prompt for unit test generation
   * @private
   */
  buildUnitTestPrompt(sourceCode, options) {
    const { testFramework, includeEdgeCases, includeMocking, testDescription } = options;

    return `
Generate comprehensive ${testFramework} unit tests for the following JavaScript code:

\`\`\`javascript
${sourceCode}
\`\`\`

Requirements:
- Use ${testFramework} testing framework
- Include comprehensive test cases covering all functions and methods
- Test both positive and negative scenarios
${includeEdgeCases ? "- Include edge cases and boundary conditions" : ""}
${includeMocking ? "- Use proper mocking for external dependencies" : ""}
- Follow modern JavaScript testing best practices
- Include descriptive test names and comments
- Ensure tests are isolated and independent
- Add proper setup and teardown if needed

Test Description: ${testDescription}

Please provide only the test code without any additional explanations or markdown formatting.
    `.trim();
  }

  /**
   * Build prompt for integration test generation
   * @private
   */
  buildIntegrationTestPrompt(sourceCode, options) {
    const { testFramework, includeDatabaseTests, includeAPITests, testDescription } = options;

    return `
Generate comprehensive ${testFramework} integration tests for the following JavaScript code:

\`\`\`javascript
${sourceCode}
\`\`\`

Requirements:
- Use ${testFramework} testing framework
- Test the integration between different components
${includeAPITests ? "- Include API endpoint testing" : ""}
${includeDatabaseTests ? "- Include database integration tests" : ""}
- Test data flow between modules
- Test error handling and edge cases
- Use realistic test data
- Include proper setup and teardown for external resources
- Test both success and failure scenarios

Test Description: ${testDescription}

Please provide only the test code without any additional explanations or markdown formatting.
    `.trim();
  }

  /**
   * Analyze code and suggest test improvements
   * @param {string} sourceCode - The source code to analyze
   * @param {string} testCode - The existing test code
   * @returns {Promise<string>} Analysis and suggestions
   */
  async analyzeTestCoverage(sourceCode, testCode) {
    const prompt = `
Analyze the following source code and its corresponding test code. Provide suggestions for improving test coverage and quality.

Source Code:
\`\`\`javascript
${sourceCode}
\`\`\`

Test Code:
\`\`\`javascript
${testCode}
\`\`\`

Please provide:
1. Coverage analysis (what's missing)
2. Suggestions for additional test cases
3. Code quality improvements
4. Best practices recommendations
    `.trim();

    try {
      const response = await this.client.chat.completions.create({
        model: "gpt-4",
        messages: [
          {
            role: "system",
            content: "You are an expert code reviewer specializing in test quality and coverage analysis. Provide detailed, actionable feedback.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.2,
        max_tokens: 2000,
      });

      return response.choices[0].message.content;
    } catch (error) {
      throw new Error(`Failed to analyze test coverage: ${error.message}`);
    }
  }
}
