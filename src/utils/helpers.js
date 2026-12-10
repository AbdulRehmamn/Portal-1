/**
 * Extracts initials from contact name (e.g. "John Smith" -> "JS", "April Martin" -> "AM")
 * @param {string} name 
 * @returns {string}
 */
export function getInitials(name) {
  if (!name) return '??';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Deterministic color picker for avatar badge based on name
 * @param {string} name 
 * @returns {string} Tailwind color class object
 */
export function getAvatarColor(name) {
  const colors = [
    { bg: 'bg-blue-100 dark:bg-blue-950/60', text: 'text-blue-600 dark:text-blue-400', border: 'border-blue-200 dark:border-blue-800' },
    { bg: 'bg-emerald-100 dark:bg-emerald-950/60', text: 'text-emerald-600 dark:text-emerald-400', border: 'border-emerald-200 dark:border-emerald-800' },
    { bg: 'bg-purple-100 dark:bg-purple-950/60', text: 'text-purple-600 dark:text-purple-400', border: 'border-purple-200 dark:border-purple-800' },
    { bg: 'bg-amber-100 dark:bg-amber-950/60', text: 'text-amber-600 dark:text-amber-400', border: 'border-amber-200 dark:border-amber-800' },
    { bg: 'bg-teal-100 dark:bg-teal-950/60', text: 'text-teal-600 dark:text-teal-400', border: 'border-teal-200 dark:border-teal-800' },
    { bg: 'bg-rose-100 dark:bg-rose-950/60', text: 'text-rose-600 dark:text-rose-400', border: 'border-rose-200 dark:border-rose-800' },
    { bg: 'bg-indigo-100 dark:bg-indigo-950/60', text: 'text-indigo-600 dark:text-indigo-400', border: 'border-indigo-200 dark:border-indigo-800' },
    { bg: 'bg-cyan-100 dark:bg-cyan-950/60', text: 'text-cyan-600 dark:text-cyan-400', border: 'border-cyan-200 dark:border-cyan-800' },
  ];

  if (!name) return colors[0];

  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % colors.length;
  return colors[index];
}

/**
 * Replace template placeholders like {{firstName}} with actual values
 * @param {string} template 
 * @param {object} contact 
 * @returns {string}
 */
export function interpolateTemplate(template, contact = {}) {
  if (!template) return '';
  return template
    .replace(/\{\{firstName\}\}/gi, contact.firstName || contact.name?.split(' ')[0] || 'there')
    .replace(/\{\{lastName\}\}/gi, contact.lastName || contact.name?.split(' ').slice(1).join(' ') || '')
    .replace(/\{\{name\}\}/gi, contact.name || 'there')
    .replace(/\{\{phone\}\}/gi, contact.phone || '')
    .replace(/\{\{company\}\}/gi, contact.company || 'our team');
}

/**
 * Generate a random UUID string for mock IDs
 * @returns {string}
 */
export function generateId() {
  return 'id_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

/**
 * Sleep helper for simulated async delay
 * @param {number} ms 
 * @returns {Promise<void>}
 */
export const sleep = (ms = 350) => new Promise(resolve => setTimeout(resolve, ms));
