module.exports = {
  testEnvironment: "node",
  testMatch: [
    "**/generated-tests/**/*.test.js",
    "**/generated-tests/**/*.spec.js",
    "**/demo-tests/**/*.test.js",
    "**/demo-tests/**/*.spec.js",
  ],
  collectCoverage: true,
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov", "html"],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  verbose: true,
  testTimeout: 10000,
};
