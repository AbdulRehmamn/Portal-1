/**
 * Formats a raw phone string or number into US format: +1 (XXX) XXX-XXXX
 * @param {string} phone
 * @returns {string}
 */
export function formatPhoneNumber(phone) {
  if (!phone) return '';
  const cleaned = ('' + phone).replace(/\D/g, '');
  
  if (cleaned.length === 10) {
    return `+1 (${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
  } else if (cleaned.length === 11 && cleaned.startsWith('1')) {
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7, 11)}`;
  }
  
  return phone;
}

/**
 * Strips phone number to numeric only for dialing or storing
 * @param {string} phone 
 * @returns {string}
 */
export function cleanPhoneNumber(phone) {
  if (!phone) return '';
  return phone.replace(/\D/g, '');
}

/**
 * Formats ISO timestamp to short human-readable relative time or time of day
 * e.g. "10:24 AM", "Yesterday", "Mon", "May 10"
 * @param {string|Date} timestamp 
 * @returns {string}
 */
export function formatMessageTime(timestamp) {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const now = new Date();
  
  const isToday = date.toDateString() === now.toDateString();
  
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday = date.toDateString() === yesterday.toDateString();

  if (isToday) {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });
  } else if (isYesterday) {
    return 'Yesterday';
  } else {
    const diffDays = Math.round((now - date) / (1000 * 60 * 60 * 24));
    if (diffDays < 7) {
      return date.toLocaleDateString([], { weekday: 'short' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  }
}

/**
 * Formats message timestamp inside chat window bubble (e.g. "10:24 AM")
 * @param {string|Date} timestamp 
 * @returns {string}
 */
export function formatBubbleTime(timestamp) {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true });
}

/**
 * Returns a readable date header for chat groupings (e.g. "Today", "Yesterday", "May 10, 2025")
 * @param {string|Date} timestamp 
 * @returns {string}
 */
export function formatDateDivider(timestamp) {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  const now = new Date();

  if (date.toDateString() === now.toDateString()) {
    return 'Today';
  }
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday';
  }
  return date.toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' });
}

/**
 * Calculates SMS segment count based on standard 160 character limits
 * @param {string} text 
 * @returns {{ count: number, segments: number, remaining: number }}
 */
export function calculateSMSDetails(text = '') {
  const count = text.length;
  if (count === 0) {
    return { count: 0, segments: 0, remaining: 160 };
  }
  const segments = Math.ceil(count / 160) || 1;
  const remainingInSegment = (segments * 160) - count;
  return {
    count,
    segments,
    remaining: remainingInSegment
  };
}
