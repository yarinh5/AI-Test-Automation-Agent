// Jest setup file for AI Test Automation Agent
// This file is executed before each test file

// Increase timeout for AI-generated tests
jest.setTimeout(30000);

// Mock console methods to reduce noise during tests
global.console = {
  ...console,
  // Uncomment the following lines to suppress console output during tests
  // log: jest.fn(),
  // debug: jest.fn(),
  // info: jest.fn(),
  // warn: jest.fn(),
  // error: jest.fn(),
};

// Global test utilities
global.testUtils = {
  // Helper to create mock functions
  createMockFunction: (returnValue = undefined) => {
    return jest.fn(() => returnValue);
  },

  // Helper to create mock objects
  createMockObject: (methods = {}) => {
    const mock = {};
    Object.keys(methods).forEach(key => {
      mock[key] = jest.fn(methods[key]);
    });
    return mock;
  },

  // Helper to wait for async operations
  waitFor: (ms) => new Promise(resolve => setTimeout(resolve, ms)),
};

// Setup for fetch API (if not available in Node.js environment)
if (typeof global.fetch === 'undefined') {
  try {
    global.fetch = require('node-fetch');
  } catch (error) {
    // node-fetch not available, use a simple mock
    global.fetch = jest.fn();
  }
}

// Mock fetch for testing
global.fetch = jest.fn();

// Reset all mocks before each test
beforeEach(() => {
  jest.clearAllMocks();
});
