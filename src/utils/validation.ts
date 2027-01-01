export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidUsername(value: string): boolean {
  return /^[a-z0-9_]{3,24}$/.test(normalizeUsername(value));
}

export function validatePostContent(value: string): string | null {
  const content = value.trim();
  if (!content) return 'Post cannot be empty.';
  if (content.length > 2000) return 'Post cannot exceed 2,000 characters.';
  return null;
}

export function validateCommentContent(value: string): string | null {
  const content = value.trim();
  if (!content) return 'Comment cannot be empty.';
  if (content.length > 500) return 'Comment cannot exceed 500 characters.';
  return null;
}
