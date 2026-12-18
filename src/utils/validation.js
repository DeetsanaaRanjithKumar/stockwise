export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || '');
export const isPhone = (v) => /^[+\d][\d\s-]{6,15}$/.test(v || '');
export const passwordIssue = (v) => (!v || v.length < 6 ? 'Password must be at least 6 characters.' : null);
export const required = (v) => String(v ?? '').trim().length > 0;
export const nonNegative = (v) => v !== '' && !isNaN(v) && Number(v) >= 0;
export const MAX_IMAGE_BYTES = 200 * 1024;
