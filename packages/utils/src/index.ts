/**
 * Formats a numeric value into a currency string (USD by default)
 */
export function formatCurrency(amount: number, locale = 'en-US', currency = 'USD'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(amount);
}

/**
 * Converts hectares to acres and formats the result
 */
export function formatArea(hectares: number, unit: 'ha' | 'ac' = 'ha'): string {
  if (unit === 'ac') {
    const acres = hectares * 2.47105;
    return `${acres.toFixed(2)} ac`;
  }
  return `${hectares.toFixed(2)} ha`;
}

/**
 * Formats weight in kilograms, pounds, or metric tons
 */
export function formatWeight(kg: number, unit: 'kg' | 'lbs' | 't' = 'kg'): string {
  if (unit === 'lbs') {
    const lbs = kg * 2.20462;
    return `${lbs.toFixed(1)} lbs`;
  }
  if (unit === 't') {
    const tons = kg / 1000;
    return `${tons.toFixed(2)} tons`;
  }
  return `${kg.toFixed(1)} kg`;
}

/**
 * Formats date into a user-friendly format
 */
export function formatDate(dateString: string, locale = 'en-US'): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Validates format of an email address
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Truncates text to a specified maximum length with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (!text || text.length <= maxLength) return text || '';
  return `${text.substring(0, maxLength)}...`;
}
