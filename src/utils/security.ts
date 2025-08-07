// Security utilities for input validation, XSS prevention, and security headers
export interface SecurityConfig {
  enableCSP: boolean;
  enableHSTS: boolean;
  enableXSSProtection: boolean;
  enableContentTypeOptions: boolean;
  enableReferrerPolicy: boolean;
  enableFrameOptions: boolean;
  maxInputLength: number;
  allowedDomains: string[];
  blockedPatterns: RegExp[];
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  sanitizedValue?: any;
}

class SecurityManager {
  public static instance: SecurityManager;
  
  private config: SecurityConfig = {
    enableCSP: true,
    enableHSTS: true,
    enableXSSProtection: true,
    enableContentTypeOptions: true,
    enableReferrerPolicy: true,
    enableFrameOptions: true,
    maxInputLength: 10000,
    allowedDomains: ['localhost', 'enterprise-arch-viz.com'],
    blockedPatterns: [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /javascript:/gi,
      /vbscript:/gi,
      /on\w+\s*=/gi,
      /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi,
      /<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi,
      /<embed\b[^<]*(?:(?!<\/embed>)<[^<]*)*<\/embed>/gi,
    ],
  };

  constructor() {
    this.initializeSecurityHeaders();
    this.setupSecurityMonitoring();
  }

  private initializeSecurityHeaders(): void {
    if (typeof window !== 'undefined') {
      // Set security headers via meta tags
      this.setSecurityMetaTags();
      
      // Monitor for security violations
      this.setupCSPViolationMonitoring();
    }
  }

  private setSecurityMetaTags(): void {
    const head = document.head;
    
    // Content Security Policy
    if (this.config.enableCSP) {
      const cspMeta = document.createElement('meta');
      cspMeta.httpEquiv = 'Content-Security-Policy';
      cspMeta.content = this.generateCSP();
      head.appendChild(cspMeta);
    }

    // X-Frame-Options
    if (this.config.enableFrameOptions) {
      const frameMeta = document.createElement('meta');
      frameMeta.httpEquiv = 'X-Frame-Options';
      frameMeta.content = 'DENY';
      head.appendChild(frameMeta);
    }

    // X-Content-Type-Options
    if (this.config.enableContentTypeOptions) {
      const contentTypeMeta = document.createElement('meta');
      contentTypeMeta.httpEquiv = 'X-Content-Type-Options';
      contentTypeMeta.content = 'nosniff';
      head.appendChild(contentTypeMeta);
    }

    // Referrer Policy
    if (this.config.enableReferrerPolicy) {
      const referrerMeta = document.createElement('meta');
      referrerMeta.name = 'referrer';
      referrerMeta.content = 'strict-origin-when-cross-origin';
      head.appendChild(referrerMeta);
    }
  }

  private generateCSP(): string {
    const baseCSP = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https: blob:",
      "connect-src 'self' https://api.enterprise-arch-viz.com https://www.google-analytics.com",
      "frame-src 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      "upgrade-insecure-requests",
    ];

    return baseCSP.join('; ');
  }

  private setupCSPViolationMonitoring(): void {
    if ('SecurityPolicyViolationEvent' in window) {
      document.addEventListener('securitypolicyviolation', (event) => {
        this.handleSecurityViolation({
          type: 'csp_violation',
          message: `CSP violation: ${event.violatedDirective}`,
          details: {
            violatedDirective: event.violatedDirective,
            blockedURI: event.blockedURI,
            documentURI: event.documentURI,
            sourceFile: event.sourceFile,
            lineNumber: event.lineNumber,
          },
        });
      });
    }
  }

  private setupSecurityMonitoring(): void {
    // Monitor for suspicious activities
    this.monitorXSSAttempts();
    this.monitorInjectionAttempts();
    this.monitorDataExfiltration();
  }

  private monitorXSSAttempts(): void {
    // Override dangerous methods
    const originalInnerHTML = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    if (originalInnerHTML) {
      Object.defineProperty(Element.prototype, 'innerHTML', {
        set: function(value) {
          if (typeof value === 'string' && SecurityManager.instance.isXSSAttempt(value)) {
            SecurityManager.instance.handleSecurityViolation({
              type: 'xss_attempt',
              message: 'XSS attempt detected via innerHTML',
              details: { value: value.substring(0, 100) },
            });
            return;
          }
          if (originalInnerHTML.set) {
          originalInnerHTML.set.call(this, value);
          }
        },
        get: originalInnerHTML.get,
      });
    }
  }

  private monitorInjectionAttempts(): void {
    // Monitor eval usage
    const originalEval = window.eval;
    window.eval = function(code: string) {
      SecurityManager.instance.handleSecurityViolation({
        type: 'eval_usage',
        message: 'eval() usage detected',
        details: { code: code.substring(0, 100) },
      });
      return originalEval.call(window, code);
    };
  }

  private monitorDataExfiltration(): void {
    // Monitor suspicious network requests
    const originalFetch = window.fetch;
    window.fetch = function(...args) {
      const url = args[0] as string;
      if (SecurityManager.instance.isSuspiciousRequest(url)) {
        SecurityManager.instance.handleSecurityViolation({
          type: 'suspicious_request',
          message: 'Suspicious network request detected',
          details: { url },
        });
      }
      return originalFetch.apply(window, args);
    };
  }

  public validateInput(input: any, type: string = 'text'): ValidationResult {
    const errors: string[] = [];
    let sanitizedValue = input;

    // Check if input is defined
    if (input === null || input === undefined) {
      errors.push('Input is required');
      return { isValid: false, errors };
    }

    // Type-specific validation
    switch (type) {
      case 'string':
        if (typeof input !== 'string') {
          errors.push('Input must be a string');
        } else {
          if (input.length > this.config.maxInputLength) {
            errors.push(`Input too long (max ${this.config.maxInputLength} characters)`);
          }
          if (this.isXSSAttempt(input)) {
            errors.push('Input contains potentially dangerous content');
          }
          sanitizedValue = this.sanitizeString(input);
        }
        break;

      case 'email':
        if (typeof input !== 'string') {
          errors.push('Email must be a string');
        } else {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(input)) {
            errors.push('Invalid email format');
          }
          sanitizedValue = this.sanitizeString(input.toLowerCase());
        }
        break;

      case 'url':
        if (typeof input !== 'string') {
          errors.push('URL must be a string');
        } else {
          try {
            const url = new URL(input);
            if (!this.isAllowedDomain(url.hostname)) {
              errors.push('URL domain not allowed');
            }
            sanitizedValue = url.toString();
          } catch {
            errors.push('Invalid URL format');
          }
        }
        break;

      case 'number':
        if (typeof input !== 'number' && isNaN(Number(input))) {
          errors.push('Input must be a valid number');
        } else {
          sanitizedValue = Number(input);
        }
        break;

      case 'json':
        try {
          if (typeof input === 'string') {
            sanitizedValue = JSON.parse(input);
          } else {
            sanitizedValue = input;
          }
        } catch {
          errors.push('Invalid JSON format');
        }
        break;

      default:
        // Generic validation
        if (typeof input === 'string') {
          if (input.length > this.config.maxInputLength) {
            errors.push(`Input too long (max ${this.config.maxInputLength} characters)`);
          }
          if (this.isXSSAttempt(input)) {
            errors.push('Input contains potentially dangerous content');
          }
          sanitizedValue = this.sanitizeString(input);
        }
    }

    return {
      isValid: errors.length === 0,
      errors,
      sanitizedValue,
    };
  }

  public sanitizeString(input: string): string {
    let sanitized = input;

    // Remove dangerous patterns
    this.config.blockedPatterns.forEach(pattern => {
      sanitized = sanitized.replace(pattern, '');
    });

    // HTML entity encoding for special characters
    sanitized = sanitized
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');

    return sanitized;
  }

  public isXSSAttempt(input: string): boolean {
    return this.config.blockedPatterns.some(pattern => pattern.test(input));
  }

  public isAllowedDomain(domain: string): boolean {
    return this.config.allowedDomains.some(allowed => 
      domain === allowed || domain.endsWith('.' + allowed)
    );
  }

  public isSuspiciousRequest(url: string): boolean {
    const suspiciousPatterns = [
      /data:/i,
      /javascript:/i,
      /vbscript:/i,
      /file:/i,
    ];

    return suspiciousPatterns.some(pattern => pattern.test(url));
  }

  public generateCSRFToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  public validateCSRFToken(token: string, storedToken: string): boolean {
    return token === storedToken && token.length === 64;
  }

  public hashPassword(password: string): Promise<string> {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(password))
      .then(hash => Array.from(new Uint8Array(hash))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('')
      );
  }

  public generateSecureId(): string {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  public encryptData(data: string, key: string): Promise<string> {
    return crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(key),
      { name: 'AES-GCM' },
      false,
      ['encrypt']
    ).then(cryptoKey => {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      return crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        cryptoKey,
        new TextEncoder().encode(data)
      ).then(encrypted => {
        const encryptedArray = new Uint8Array(encrypted);
        const combined = new Uint8Array(iv.length + encryptedArray.length);
        combined.set(iv);
        combined.set(encryptedArray, iv.length);
        return btoa(String.fromCharCode(...combined));
      });
    });
  }

  public decryptData(encryptedData: string, key: string): Promise<string> {
    return crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(key),
      { name: 'AES-GCM' },
      false,
      ['decrypt']
    ).then(cryptoKey => {
      const combined = new Uint8Array(
        atob(encryptedData).split('').map(char => char.charCodeAt(0))
      );
      const iv = combined.slice(0, 12);
      const encrypted = combined.slice(12);
      
      return crypto.subtle.decrypt(
        { name: 'AES-GCM', iv },
        cryptoKey,
        encrypted
      ).then(decrypted => {
        return new TextDecoder().decode(decrypted);
      });
    });
  }

  public handleSecurityViolation(violation: {
    type: string;
    message: string;
    details?: any;
  }): void {
    // Log security violation
    console.warn('Security violation:', violation);

    // Send to error tracking
    if (window.errorTracker) {
      window.errorTracker.captureError({
        message: violation.message,
        category: 'security',
        level: 'error',
        metadata: {
          violationType: violation.type,
          details: violation.details,
        },
      });
    }

    // Send to analytics
    if (window.gtag) {
      window.gtag('event', 'security_violation', {
        violation_type: violation.type,
        violation_message: violation.message,
      });
    }

    // Store locally for analysis
    this.storeSecurityViolation(violation);
  }

  private storeSecurityViolation(violation: any): void {
    try {
      const violations = JSON.parse(localStorage.getItem('security_violations') || '[]');
      violations.push({
        ...violation,
        timestamp: new Date().toISOString(),
        url: window.location.href,
        userAgent: navigator.userAgent,
      });
      
      // Keep only last 50 violations
      if (violations.length > 50) {
        violations.splice(0, violations.length - 50);
      }
      
      localStorage.setItem('security_violations', JSON.stringify(violations));
    } catch (error) {
      console.warn('Failed to store security violation:', error);
    }
  }

  public getSecurityViolations(): any[] {
    try {
      return JSON.parse(localStorage.getItem('security_violations') || '[]');
    } catch {
      return [];
    }
  }

  public clearSecurityViolations(): void {
    localStorage.removeItem('security_violations');
  }
}

// Initialize singleton instance
SecurityManager.instance = new SecurityManager();

// Export singleton instance
export const securityManager = SecurityManager.instance;

// Declare global types
declare global {
  interface Window {
    errorTracker?: any;
    gtag?: (...args: any[]) => void;
  }
} 