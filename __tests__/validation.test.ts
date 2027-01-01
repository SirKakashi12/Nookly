import { describe, expect, it } from '@jest/globals';
import {
  isValidEmail,
  normalizeUsername,
  isValidUsername,
  validatePostContent,
  validateCommentContent,
} from '../src/utils/validation';

describe('email validation', () => {
  it('accepts a valid email and surrounding whitespace', () => {
    expect(isValidEmail(' user@example.com ')).toBe(true);
  });

  it.each(['', 'user', 'user@', '@example.com', 'user@example'])('rejects invalid email: %s', (value) => {
    expect(isValidEmail(value)).toBe(false);
  });
});

describe('username validation', () => {
  it('normalizes usernames', () => {
    expect(normalizeUsername('  JC_Dev  ')).toBe('jc_dev');
  });

  it.each(['ab', 'user name', 'user.name', 'a'.repeat(25)])('rejects invalid username: %s', (value) => {
    expect(isValidUsername(value)).toBe(false);
  });

  it('accepts 3–24 lowercase letters, numbers, and underscores', () => {
    expect(isValidUsername('jc_dev24')).toBe(true);
  });
});

describe('post validation', () => {
  it('rejects empty content', () => {
    expect(validatePostContent('  ')).toBe('Post cannot be empty.');
  });

  it('accepts content at the 2,000-character limit', () => {
    expect(validatePostContent('a'.repeat(2000))).toBeNull();
  });

  it('rejects content over the limit', () => {
    expect(validatePostContent('a'.repeat(2001))).not.toBeNull();
  });
});

describe('comment validation', () => {
  it('accepts content at the 500-character limit', () => {
    expect(validateCommentContent('a'.repeat(500))).toBeNull();
  });

  it('rejects empty and over-limit content', () => {
    expect(validateCommentContent(' ')).not.toBeNull();
    expect(validateCommentContent('a'.repeat(501))).not.toBeNull();
  });
});
