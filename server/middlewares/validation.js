/**
 * Validation Middleware
 * Input validation and sanitization
 */

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password) => {
  // Minimum 8 characters, at least one uppercase, one lowercase, one number
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
  return passwordRegex.test(password);
};

export const validateUsername = (username) => {
  // 3-20 characters, alphanumeric and underscore only
  const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
  return usernameRegex.test(username);
};

export const validateCode = (code, maxSize = 1048576) => {
  if (!code || typeof code !== 'string') {
    throw new Error('Code must be a non-empty string');
  }

  if (code.length > maxSize) {
    throw new Error(`Code size exceeds maximum limit of ${maxSize} bytes`);
  }

  return true;
};

/**
 * Request validation middleware factory
 */
export const validateRequest = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body);

    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.details.map(d => ({
          field: d.path[0],
          message: d.message,
        })),
      });
    }

    req.validatedData = value;
    next();
  };
};

export default {
  validateEmail,
  validatePassword,
  validateUsername,
  validateCode,
  validateRequest,
};
