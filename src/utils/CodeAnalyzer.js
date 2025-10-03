import { parse } from "acorn";
import { simple as walk } from "acorn-walk";
import fs from "fs-extra";
import path from "path";

/**
 * Code analyzer utility for extracting functions, classes, and dependencies
 */
export class CodeAnalyzer {
  /**
   * Analyze JavaScript code and extract structural information
   * @param {string} sourceCode - The source code to analyze
   * @param {string} filePath - Path to the source file
   * @returns {Object} Analysis results
   */
  static analyzeCode(sourceCode, filePath = "") {
    try {
      const ast = parse(sourceCode, {
        ecmaVersion: 2022,
        sourceType: "module",
      });

      const analysis = {
        filePath,
        functions: [],
        classes: [],
        imports: [],
        exports: [],
        dependencies: [],
        complexity: 0,
        linesOfCode: sourceCode.split("\n").length,
      };

      walk(ast, {
        FunctionDeclaration(node) {
          analysis.functions.push({
            name: node.id?.name || "anonymous",
            start: node.start,
            end: node.end,
            params: node.params.map(param => param.name || param.type),
            async: node.async,
            generator: node.generator,
          });
        },

        FunctionExpression(node) {
          if (node.id) {
            analysis.functions.push({
              name: node.id.name,
              start: node.start,
              end: node.end,
              params: node.params.map(param => param.name || param.type),
              async: node.async,
              generator: node.generator,
            });
          }
        },

        ArrowFunctionExpression(node) {
          // Only include if it's assigned to a variable
          if (node.parent?.type === "VariableDeclarator") {
            analysis.functions.push({
              name: node.parent.id.name,
              start: node.start,
              end: node.end,
              params: node.params.map(param => param.name || param.type),
              async: node.async,
              generator: false,
            });
          }
        },

        ClassDeclaration(node) {
          analysis.classes.push({
            name: node.id.name,
            start: node.start,
            end: node.end,
            methods: [],
            superClass: node.superClass?.name || null,
          });
        },

        MethodDefinition(node) {
          const classNode = CodeAnalyzer.findParentClass(node);
          if (classNode) {
            classNode.methods.push({
              name: node.key.name,
              kind: node.kind,
              static: node.static,
              async: node.value.async,
              params: node.value.params.map(param => param.name || param.type),
            });
          }
        },

        ImportDeclaration(node) {
          analysis.imports.push({
            source: node.source.value,
            specifiers: node.specifiers.map(spec => ({
              type: spec.type,
              local: spec.local?.name,
              imported: spec.imported?.name,
            })),
          });
        },

        ExportNamedDeclaration(node) {
          if (node.declaration) {
            analysis.exports.push({
              type: "named",
              declaration: node.declaration.type,
              name: node.declaration.id?.name || "default",
            });
          } else {
            analysis.exports.push({
              type: "named",
              specifiers: node.specifiers.map(spec => ({
                local: spec.local?.name,
                exported: spec.exported?.name,
              })),
            });
          }
        },

        ExportDefaultDeclaration(node) {
          analysis.exports.push({
            type: "default",
            declaration: node.declaration.type,
            name: node.declaration.id?.name || "default",
          });
        },

        CallExpression(node) {
          if (node.callee.name === "require") {
            const moduleName = node.arguments[0]?.value;
            if (moduleName) {
              analysis.dependencies.push({
                type: "require",
                module: moduleName,
              });
            }
          }
        },
      });

      // Calculate complexity (simplified)
      analysis.complexity = this.calculateComplexity(ast);

      return analysis;
    } catch (error) {
      throw new Error(`Failed to analyze code: ${error.message}`);
    }
  }

  /**
   * Find parent class for a method definition
   * @private
   */
  static findParentClass(node) {
    let current = node.parent;
    while (current) {
      if (current.type === "ClassDeclaration") {
        return current;
      }
      current = current.parent;
    }
    return null;
  }

  /**
   * Calculate cyclomatic complexity
   * @private
   */
  static calculateComplexity(ast) {
    let complexity = 1; // Base complexity

    walk(ast, {
      IfStatement: () => complexity++,
      ForStatement: () => complexity++,
      ForInStatement: () => complexity++,
      ForOfStatement: () => complexity++,
      WhileStatement: () => complexity++,
      DoWhileStatement: () => complexity++,
      SwitchStatement: (node) => {
        complexity += node.cases.length;
      },
      ConditionalExpression: () => complexity++,
      LogicalExpression: (node) => {
        if (node.operator === "&&" || node.operator === "||") {
          complexity++;
        }
      },
    });

    return complexity;
  }

  /**
   * Analyze multiple files in a directory
   * @param {string} directoryPath - Path to directory
   * @param {Array<string>} extensions - File extensions to include
   * @returns {Array<Object>} Array of analysis results
   */
  static async analyzeDirectory(directoryPath, extensions = [".js", ".ts", ".jsx", ".tsx"]) {
    const results = [];
    const files = await this.getFilesInDirectory(directoryPath, extensions);

    for (const file of files) {
      try {
        const sourceCode = await fs.readFile(file, "utf8");
        const analysis = this.analyzeCode(sourceCode, file);
        results.push(analysis);
      } catch (error) {
        console.warn(`Failed to analyze file ${file}: ${error.message}`);
      }
    }

    return results;
  }

  /**
   * Get all files in directory with specified extensions
   * @private
   */
  static async getFilesInDirectory(dirPath, extensions) {
    const files = [];
    const entries = await fs.readdir(dirPath, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        const subFiles = await this.getFilesInDirectory(fullPath, extensions);
        files.push(...subFiles);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name);
        if (extensions.includes(ext)) {
          files.push(fullPath);
        }
      }
    }

    return files;
  }

  /**
   * Generate test suggestions based on code analysis
   * @param {Object} analysis - Code analysis results
   * @returns {Array<string>} Test suggestions
   */
  static generateTestSuggestions(analysis) {
    const suggestions = [];

    // Function testing suggestions
    analysis.functions.forEach(func => {
      suggestions.push(`Test function '${func.name}' with various parameter combinations`);
      if (func.async) {
        suggestions.push(`Test async function '${func.name}' error handling`);
      }
      if (func.params.length > 0) {
        suggestions.push(`Test function '${func.name}' with invalid parameters`);
      }
    });

    // Class testing suggestions
    analysis.classes.forEach(cls => {
      suggestions.push(`Test class '${cls.name}' instantiation`);
      suggestions.push(`Test class '${cls.name}' inheritance`);
      cls.methods.forEach(method => {
        suggestions.push(`Test method '${cls.name}.${method.name}' with different scenarios`);
      });
    });

    // Integration testing suggestions
    if (analysis.imports.length > 0) {
      suggestions.push("Test integration with external modules");
    }

    if (analysis.dependencies.length > 0) {
      suggestions.push("Test external dependency interactions");
    }

    // Edge case suggestions
    if (analysis.complexity > 10) {
      suggestions.push("Add tests for complex conditional logic");
    }

    return suggestions;
  }
}
