import { SubmissionFormState, ValidationErrors } from '../types/submission';

export const MAX_BRIEF_CHARS = 1024;
export const MAX_STACK_CHARS = 1024;
export const MAX_NOTES_CHARS = 2048;
export const MAX_DECK_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateHttpUrl(raw: string): { valid: boolean; reason?: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, reason: 'This field is required.' };
  }

  if (!/^https?:\/\//i.test(trimmed)) {
    return {
      valid: false,
      reason: 'URL must include https:// or http:// (example: https://github.com/sample_user).',
    };
  }

  try {
    const parsed = new URL(trimmed);
    if (!parsed.hostname || (!parsed.hostname.includes('.') && parsed.hostname !== 'localhost')) {
      return {
        valid: false,
        reason: 'Enter a valid full URL with a domain name.',
      };
    }
    return { valid: true };
  } catch {
    return {
      valid: false,
      reason: 'Enter a valid URL starting with https:// or http://.',
    };
  }
}

export function validateGithubUrl(raw: string): { valid: boolean; reason?: string } {
  const baseCheck = validateHttpUrl(raw);
  if (!baseCheck.valid) {
    return baseCheck;
  }

  try {
    const parsed = new URL(raw.trim());
    const host = parsed.hostname.toLowerCase();
    if (host !== 'github.com' && host !== 'www.github.com') {
      return {
        valid: false,
        reason: 'Please provide a public GitHub URL (example: https://github.com/sample_user/project).',
      };
    }
    const pathSegments = parsed.pathname.split('/').filter(Boolean);
    if (pathSegments.length < 1) {
      return {
        valid: false,
        reason: 'Include your GitHub username or repository path (example: https://github.com/sample_user).',
      };
    }
    return { valid: true };
  } catch {
    return {
      valid: false,
      reason: 'Enter a valid GitHub Public Repository Link.',
    };
  }
}

export function validatePdfFile(file: File): { valid: boolean; reason?: string } {
  const isPdfMime = file.type === 'application/pdf';
  const isPdfExt = file.name.toLowerCase().endsWith('.pdf');

  if (!isPdfMime && !isPdfExt) {
    return {
      valid: false,
      reason: 'Unsupported file format. Supports: pdf file upto 5 MB.',
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      reason: 'The selected PDF file appears to be empty.',
    };
  }

  if (file.size > MAX_DECK_BYTES) {
    return {
      valid: false,
      reason: `File size (${formatFileSize(file.size)}) exceeds the 5 MB limit.`,
    };
  }

  return { valid: true };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateSubmissionForm(form: SubmissionFormState): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!form.challengeId.trim()) {
    errors.challengeId = 'Please select a challenge.';
  }

  const briefTrimmed = form.prototypeBrief.trim();
  if (!briefTrimmed) {
    errors.prototypeBrief = 'Prototype Brief is required.';
  } else if (form.prototypeBrief.length > MAX_BRIEF_CHARS) {
    errors.prototypeBrief = `Prototype Brief must be ${MAX_BRIEF_CHARS} characters or fewer.`;
  }

  const stackTrimmed = form.technologyStack.trim();
  if (!stackTrimmed) {
    errors.technologyStack = 'Technology Stack being used is required.';
  } else if (form.technologyStack.length > MAX_STACK_CHARS) {
    errors.technologyStack = `Technology Stack must be ${MAX_STACK_CHARS} characters or fewer.`;
  }

  const githubCheck = validateGithubUrl(form.githubRepoUrl);
  if (!githubCheck.valid) {
    errors.githubRepoUrl = githubCheck.reason;
  }

  const demoCheck = validateHttpUrl(form.demoVideoUrl);
  if (!demoCheck.valid) {
    errors.demoVideoUrl = demoCheck.reason;
  }

  if (!form.deck) {
    errors.deck = 'Please upload your solution deck (PDF up to 5 MB).';
  }

  if (form.notes.length > MAX_NOTES_CHARS) {
    errors.notes = `Notes must be ${MAX_NOTES_CHARS} characters or fewer.`;
  }

  return errors;
}

export function parseStackList(raw: string): string[] {
  return raw
    .split(/[\n,;]+/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 14);
}
