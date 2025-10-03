/**
 * Sample JavaScript code for demonstration purposes
 * This file contains various functions and classes that will be used
 * to demonstrate the AI Test Automation Agent capabilities
 */

/**
 * Utility functions for mathematical operations
 */
export class MathUtils {
  /**
   * Add two numbers
   * @param {number} a - First number
   * @param {number} b - Second number
   * @returns {number} Sum of a and b
   */
  static add(a, b) {
    if (typeof a !== "number" || typeof b !== "number") {
      throw new Error("Both arguments must be numbers");
    }
    return a + b;
  }

  /**
   * Multiply two numbers
   * @param {number} a - First number
   * @param {number} b - Second number
   * @returns {number} Product of a and b
   */
  static multiply(a, b) {
    if (typeof a !== "number" || typeof b !== "number") {
      throw new Error("Both arguments must be numbers");
    }
    return a * b;
  }

  /**
   * Calculate factorial of a number
   * @param {number} n - Number to calculate factorial for
   * @returns {number} Factorial of n
   */
  static factorial(n) {
    if (typeof n !== "number" || n < 0) {
      throw new Error("Input must be a non-negative number");
    }
    if (n === 0 || n === 1) {
      return 1;
    }
    return n * this.factorial(n - 1);
  }

  /**
   * Check if a number is prime
   * @param {number} n - Number to check
   * @returns {boolean} True if prime, false otherwise
   */
  static isPrime(n) {
    if (typeof n !== "number" || n < 2) {
      return false;
    }
    for (let i = 2; i <= Math.sqrt(n); i++) {
      if (n % i === 0) {
        return false;
      }
    }
    return true;
  }
}

/**
 * String manipulation utilities
 */
export class StringUtils {
  /**
   * Reverse a string
   * @param {string} str - String to reverse
   * @returns {string} Reversed string
   */
  static reverse(str) {
    if (typeof str !== "string") {
      throw new Error("Input must be a string");
    }
    return str.split("").reverse().join("");
  }

  /**
   * Check if string is palindrome
   * @param {string} str - String to check
   * @returns {boolean} True if palindrome, false otherwise
   */
  static isPalindrome(str) {
    if (typeof str !== "string") {
      throw new Error("Input must be a string");
    }
    const cleaned = str.toLowerCase().replace(/[^a-z0-9]/g, "");
    return cleaned === this.reverse(cleaned);
  }

  /**
   * Capitalize first letter of each word
   * @param {string} str - String to capitalize
   * @returns {string} Capitalized string
   */
  static capitalizeWords(str) {
    if (typeof str !== "string") {
      throw new Error("Input must be a string");
    }
    return str.split(" ")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  }
}

/**
 * Array manipulation utilities
 */
export class ArrayUtils {
  /**
   * Remove duplicates from array
   * @param {Array} arr - Array to remove duplicates from
   * @returns {Array} Array with duplicates removed
   */
  static removeDuplicates(arr) {
    if (!Array.isArray(arr)) {
      throw new Error("Input must be an array");
    }
    return [...new Set(arr)];
  }

  /**
   * Find maximum value in array
   * @param {Array<number>} arr - Array of numbers
   * @returns {number} Maximum value
   */
  static findMax(arr) {
    if (!Array.isArray(arr) || arr.length === 0) {
      throw new Error("Input must be a non-empty array");
    }
    if (!arr.every(item => typeof item === "number")) {
      throw new Error("All array elements must be numbers");
    }
    return Math.max(...arr);
  }

  /**
   * Shuffle array elements
   * @param {Array} arr - Array to shuffle
   * @returns {Array} Shuffled array
   */
  static shuffle(arr) {
    if (!Array.isArray(arr)) {
      throw new Error("Input must be an array");
    }
    const shuffled = [...arr];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}

/**
 * User management class
 */
export class UserManager {
  constructor() {
    this.users = [];
    this.nextId = 1;
  }

  /**
   * Add a new user
   * @param {Object} userData - User data
   * @returns {Object} Created user with ID
   */
  addUser(userData) {
    if (!userData || typeof userData !== "object") {
      throw new Error("User data must be an object");
    }
    if (!userData.name || !userData.email) {
      throw new Error("User must have name and email");
    }
    if (!this.isValidEmail(userData.email)) {
      throw new Error("Invalid email format");
    }

    const user = {
      id: this.nextId++,
      name: userData.name,
      email: userData.email,
      createdAt: new Date(),
      ...userData,
    };

    this.users.push(user);
    return user;
  }

  /**
   * Get user by ID
   * @param {number} id - User ID
   * @returns {Object|null} User object or null if not found
   */
  getUserById(id) {
    if (typeof id !== "number") {
      throw new Error("ID must be a number");
    }
    return this.users.find(user => user.id === id) || null;
  }

  /**
   * Get all users
   * @returns {Array} Array of all users
   */
  getAllUsers() {
    return [...this.users];
  }

  /**
   * Update user
   * @param {number} id - User ID
   * @param {Object} updates - Updates to apply
   * @returns {Object|null} Updated user or null if not found
   */
  updateUser(id, updates) {
    if (typeof id !== "number") {
      throw new Error("ID must be a number");
    }
    if (!updates || typeof updates !== "object") {
      throw new Error("Updates must be an object");
    }

    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      return null;
    }

    this.users[userIndex] = { ...this.users[userIndex], ...updates };
    return this.users[userIndex];
  }

  /**
   * Delete user
   * @param {number} id - User ID
   * @returns {boolean} True if deleted, false if not found
   */
  deleteUser(id) {
    if (typeof id !== "number") {
      throw new Error("ID must be a number");
    }
    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      return false;
    }
    this.users.splice(userIndex, 1);
    return true;
  }

  /**
   * Validate email format
   * @param {string} email - Email to validate
   * @returns {boolean} True if valid, false otherwise
   * @private
   */
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

/**
 * API service class for making HTTP requests
 */
export class ApiService {
  constructor(baseUrl = "https://api.example.com") {
    this.baseUrl = baseUrl;
    this.timeout = 5000;
  }

  /**
   * Make GET request
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Request options
   * @returns {Promise<Object>} Response data
   */
  async get(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await this.makeRequest(url, {
      method: "GET",
      ...options,
    });
    return response;
  }

  /**
   * Make POST request
   * @param {string} endpoint - API endpoint
   * @param {Object} data - Request data
   * @param {Object} options - Request options
   * @returns {Promise<Object>} Response data
   */
  async post(endpoint, data, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await this.makeRequest(url, {
      method: "POST",
      body: JSON.stringify(data),
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    });
    return response;
  }

  /**
   * Make HTTP request
   * @param {string} url - Full URL
   * @param {Object} options - Request options
   * @returns {Promise<Object>} Response data
   * @private
   */
  async makeRequest(url, options = {}) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === "AbortError") {
        throw new Error("Request timeout");
      }
      throw error;
    }
  }
}

/**
 * Cache manager for storing and retrieving data
 */
export class CacheManager {
  constructor(maxSize = 100) {
    this.cache = new Map();
    this.maxSize = maxSize;
  }

  /**
   * Set cache value
   * @param {string} key - Cache key
   * @param {*} value - Value to cache
   * @param {number} ttl - Time to live in milliseconds
   */
  set(key, value, ttl = 3600000) { // 1 hour default
    if (this.cache.size >= this.maxSize) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }

    const expiry = Date.now() + ttl;
    this.cache.set(key, { value, expiry });
  }

  /**
   * Get cache value
   * @param {string} key - Cache key
   * @returns {*} Cached value or null if not found/expired
   */
  get(key) {
    const item = this.cache.get(key);
    if (!item) {
      return null;
    }

    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }

    return item.value;
  }

  /**
   * Clear cache
   */
  clear() {
    this.cache.clear();
  }

  /**
   * Get cache size
   * @returns {number} Number of items in cache
   */
  size() {
    return this.cache.size;
  }
}
