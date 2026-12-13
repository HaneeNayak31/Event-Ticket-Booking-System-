import { randomBytes } from 'node:crypto';

export function createEventCode(category: string) {
  const categoryCode = category.replace(/[^a-z0-9]/gi, '').toUpperCase().slice(0, 12) || 'EVENT';
  return `CUE-${categoryCode}-${randomBytes(6).toString('hex').toUpperCase()}`;
}
