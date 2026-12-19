/**
 * CareerTwin AI — Dashboard Formatting & Math Helpers
 */

/**
 * Safely format a floating-point number to specified decimal places.
 * Returns 'Unavailable' if null, undefined, or NaN.
 */
export function formatScore(value: number | null | undefined, digits: number = 3): string {
  if (value === null || value === undefined || isNaN(value)) {
    return 'Unavailable';
  }
  return Number(value).toFixed(digits);
}

/**
 * Safely format a value as a percentage.
 * Returns 'Unavailable' if null, undefined, or NaN.
 */
export function formatPercentage(value: number | null | undefined, digits: number = 1): string {
  if (value === null || value === undefined || isNaN(value)) {
    return 'Unavailable';
  }
  return `${(Number(value) * 100).toFixed(digits)}%`;
}

/**
 * Safely format an ISO timestamp into a human-readable string.
 */
export function formatDate(timestamp: string | null | undefined): string {
  if (!timestamp) return 'Unavailable';
  try {
    const d = new Date(timestamp);
    if (isNaN(d.getTime())) return 'Unavailable';
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return 'Unavailable';
  }
}

/**
 * Safely format signed difference (e.g. +0.517 or -0.483).
 */
export function formatSignedScore(value: number | null | undefined, digits: number = 3): string {
  if (value === null || value === undefined || isNaN(value)) {
    return 'Unavailable';
  }
  const num = Number(value);
  const sign = num > 0 ? '+' : '';
  return `${sign}${num.toFixed(digits)}`;
}

/**
 * Return human-readable label and CSS class modifier for gap statuses.
 */
export function getGapStatusBadge(status: string | null | undefined): {
  label: string;
  variant: 'fulfilled' | 'partial' | 'unverified' | 'missing' | 'unknown';
} {
  switch (status) {
    case 'fulfilled':
      return { label: 'Fulfilled', variant: 'fulfilled' };
    case 'partially_evidenced':
      return { label: 'Partially Evidenced', variant: 'partial' };
    case 'unverified':
      return { label: 'Unverified Claim', variant: 'unverified' };
    case 'missing':
      return { label: 'Missing Skill', variant: 'missing' };
    default:
      return { label: status ?? 'Unavailable', variant: 'unknown' };
  }
}
