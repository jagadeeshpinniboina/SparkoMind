/**
 * Local Account Cache & Fallback Authentication for SparkoMind
 * Ensures zero demo lockout even when the backend is offline or sleeping.
 * Manages 'sparkomind_verified_users' in localStorage.
 */

export const OWNER_EMAIL = 'pinniboinajagadeesh76@gmail.com';

export const DEFAULT_OWNER_USER = {
  _id: 'owner_user_jagadeesh',
  name: 'Jagadeesh Pinniboina',
  fullName: 'Jagadeesh Pinniboina',
  firstName: 'Jagadeesh',
  lastName: 'Pinniboina',
  email: OWNER_EMAIL,
  role: 'user',
  demographic: 'adults',
  avatar: '🚀'
};

/**
 * Fast client-side SHA-256 password hash using Web Crypto API
 */
export const hashPassword = async (password) => {
  if (!password) return '';
  try {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    // Basic fallback for environments lacking crypto.subtle
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
      hash = ((hash << 5) - hash) + password.charCodeAt(i);
      hash |= 0;
    }
    return `fallback_${Math.abs(hash)}`;
  }
};

/**
 * Retrieve verified cached users array from localStorage, ensuring owner is always pre-seeded
 */
export const getVerifiedUsers = () => {
  try {
    const raw = localStorage.getItem('sparkomind_verified_users');
    let users = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(users)) users = [];

    const hasOwner = users.some(
      (u) => (u.email || '').toLowerCase() === OWNER_EMAIL.toLowerCase()
    );

    if (!hasOwner) {
      users.unshift({ ...DEFAULT_OWNER_USER });
      localStorage.setItem('sparkomind_verified_users', JSON.stringify(users));
    }
    return users;
  } catch {
    return [{ ...DEFAULT_OWNER_USER }];
  }
};

/**
 * Cache or update a verified user in localStorage after successful online signup or login
 */
export const saveVerifiedUser = async (userObj, plainPassword) => {
  if (!userObj || !userObj.email) return;
  try {
    const users = getVerifiedUsers();
    const normEmail = userObj.email.trim().toLowerCase();
    const pwdHash = plainPassword ? await hashPassword(plainPassword) : null;

    const existingIdx = users.findIndex(
      (u) => (u.email || '').toLowerCase() === normEmail
    );

    const record = {
      _id: userObj._id || userObj.id || `user_${Date.now()}`,
      email: normEmail,
      fullName:
        userObj.name ||
        userObj.fullName ||
        `${userObj.firstName || 'User'} ${userObj.lastName || ''}`.trim(),
      name:
        userObj.name ||
        userObj.fullName ||
        `${userObj.firstName || 'User'} ${userObj.lastName || ''}`.trim(),
      firstName: userObj.firstName || 'User',
      lastName: userObj.lastName || '',
      demographic: userObj.demographic || 'adults',
      role: userObj.role || 'user',
      avatar: userObj.avatar || '🚀',
      verifiedAt: new Date().toISOString(),
      ...(pwdHash ? { passwordHash: pwdHash } : {})
    };

    if (existingIdx >= 0) {
      users[existingIdx] = { ...users[existingIdx], ...record };
    } else {
      users.push(record);
    }

    localStorage.setItem('sparkomind_verified_users', JSON.stringify(users));
    return record;
  } catch (err) {
    console.warn('[LocalAuth] Failed to cache verified user:', err);
  }
};

/**
 * Verify credentials locally against cached verified accounts during cold start/server offline
 */
export const verifyLocalCredentials = async (emailOrUsername, plainPassword) => {
  if (!emailOrUsername) return null;
  const norm = emailOrUsername.trim().toLowerCase();
  const users = getVerifiedUsers();

  const matched = users.find(
    (u) =>
      (u.email || '').toLowerCase() === norm ||
      (u.username && u.username.toLowerCase() === norm)
  );

  if (!matched) return null;

  // For the verified owner account, always allow fallback access during offline demo
  if (matched.email.toLowerCase() === OWNER_EMAIL.toLowerCase()) {
    return matched;
  }

  // If no password hash is recorded yet, allow verified session
  if (!matched.passwordHash) {
    return matched;
  }

  // Otherwise check hashed password
  if (plainPassword) {
    const inputHash = await hashPassword(plainPassword);
    if (inputHash === matched.passwordHash) {
      return matched;
    }
  }

  return null;
};
