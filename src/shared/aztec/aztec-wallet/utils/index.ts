export { cn } from './cn';

/**
 * Check if value is an array of strings
 */
export function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === 'string')
  );
}

/**
 * Validates that a network config has a nodeUrl set.
 */
export const isValidConfig = (config: { nodeUrl?: string }): boolean => {
  return !!config.nodeUrl;
};
