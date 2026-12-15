/**
 * Helper utilities for the SparkoMind backend.
 */

/**
 * Determine demographic tier from chronological age.
 * @param {number} age
 * @returns {'kids' | 'adults' | 'seniors'}
 */
export const getDemographicFromAge = (age) => {
  const numericAge = Number(age);
  if (isNaN(numericAge) || numericAge <= 0) {
    return 'adults';
  }
  if (numericAge <= 12) {
    return 'kids';
  }
  if (numericAge <= 59) {
    return 'adults';
  }
  return 'seniors';
};

/**
 * Standard API success response envelope.
 */
export const successResponse = (res, { data = null, message = 'Success', statusCode = 200, meta = {} } = {}) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
    timestamp: new Date().toISOString()
  });
};

/**
 * Standard API error response envelope.
 */
export const errorResponse = (res, { message = 'Internal Server Error', statusCode = 500, errors = null } = {}) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
    timestamp: new Date().toISOString()
  });
};

/**
 * Cookie options for JWT auth tokens.
 */
export const getAuthCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  };
};

/**
 * Capitalizes names with title casing (e.g. "raju reddy" -> "Raju Reddy").
 */
export const formatPersonName = (str = '') =>
  String(str || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase()
    .replace(/(?:^|\s)\S/g, (char) => char.toUpperCase());

/**
 * Async express controller wrapper to catch rejections.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export const TYPO_DOMAINS = {
  'gamil.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'hotmial.com': 'hotmail.com',
  'yaho.com': 'yahoo.com',
  'outlok.com': 'outlook.com'
};

/**
 * Suggests corrections for common email domain typos.
 */
export const checkEmailTypo = (email = '') => {
  if (!email || !email.includes('@')) return null;
  const parts = String(email).trim().toLowerCase().split('@');
  if (parts.length !== 2) return null;
  const domain = parts[1];
  if (TYPO_DOMAINS[domain]) {
    return `Did you mean @${TYPO_DOMAINS[domain]}?`;
  }
  return null;
};
