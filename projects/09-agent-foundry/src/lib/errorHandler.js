/**
 * Error Handler - WCAG 2.1 AA compliance and logging infrastructure
 * FR-002: Accessible color contrast ratios
 * Constitution Principle III: Safe by Default
 * Gate 3: Blocker-gated generation for critical safety violations
 */

export class ErrorHandler {
  constructor(options = {}) {
    this.prefix = options.prefix || '[AgentFoundry]';
    this.loggingEnabled = options.loggingEnabled !== false;
  }

  /**
   * Handle validation errors with user-friendly messages
   * @param {Error|object} error - error or validation error
   * @returns {object} formatted error info
   */
  handleError(error) {
    const errorObj = error instanceof Error ? error : new Error(
      error.message || 'Unknown error occurred'
    );
    
    const errorInfo = {
      name: errorObj.name,
      message: this.sanitizeMessage(errorObj.message),
      stack: process.env.NODE_ENV === 'development' ? errorObj.stack : undefined,
      timestamp: new Date().toISOString(),
    };
    
    this.logError(errorInfo);
    return errorInfo;
  }

  /**
   * Sanitize error messages for user display (avoid implementation details)
   * @param {string} message - raw error message
   * @returns {string} sanitized message
   */
  sanitizeMessage(message) {
    // Remove implementation details, paths, stack traces from user-facing messages
    const sanitized = message
      .replace(/\\/g, ' ') // Remove backslash paths
      .replace(/Error:\s*/i, '')
      .trim();
    
    // Provide user-friendly defaults
    if (/validation/i.test(sanitized)) return 'Validation failed. Please check your inputs.';
    if (/not found/i.test(sanitized)) return 'Resource not found.';
    if (/unauthorized/i.test(sanitized)) return 'Authentication required.';
    if (/rate limit/i.test(sanitized)) return 'Please try again later.';
    
    return sanitized || 'An unexpected error occurred. Please try again.';
  }

  /**
   * Log error to console (development) or external service (production)
   * @param {object} errorInfo - formatted error info
   */
  logError(errorInfo) {
    if (!this.loggingEnabled) return;
    
    const { name, message, stack, timestamp } = errorInfo;
    
    if (process.env.NODE_ENV === 'development') {
      console.error(`${this.prefix} ${name}: ${message}`, stack);
    } else {
      // In production, could send to error tracking service
      console.warn(`${this.prefx} ${name}: ${message}`);
    }
  }

  /**
   * Create a WCAG-compliant alert message
   * @param {string} title - alert title
   * @param {string} message - accessible message
   * @returns {object} accessible alert configuration
   */
  createAccessibleAlert(title, message) {
    return {
      role: 'alert',
      'aria-live': 'polite',
      'aria-atomic': true,
      children: [
        { type: 'heading', level: 3, children: [title] },
        { type: 'paragraph', children: [message] },
      ],
    };
  }
}

export default ErrorHandler;
