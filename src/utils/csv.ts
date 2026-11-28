import { SubmittedEntry } from '../types/submission';

function escapeCsvCell(raw: string | number): string {
  let str = String(raw ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildSubmissionsCsv(entries: SubmittedEntry[]): string {
  const headers = [
    'Submission ID',
    'Submitted At',
    'Challenge',
    'Status',
    'Prototype Brief',
    'Technology Stack',
    'GitHub Public Repository Link',
    'Demo Video Link',
    'Solution Deck File',
    'Solution Deck Size (Bytes)',
    'Notes',
  ];

  const rows = entries.map((entry) => [
    entry.id,
    entry.submittedAt,
    entry.challengeTitle,
    entry.status === 'reviewed' ? 'Reviewed' : 'Pending',
    entry.prototypeBrief,
    entry.technologyStack,
    entry.githubRepoUrl,
    entry.demoVideoUrl,
    entry.deckName,
    entry.deckSizeBytes,
    entry.notes ?? '',
  ]);

  const csvLines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];

  return `\uFEFF${csvLines.join('\r\n')}`;
}

export function downloadSubmissionsCsv(entries: SubmittedEntry[]): void {
  if (entries.length === 0) return;

  const csvContent = buildSubmissionsCsv(entries);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const dateStamp = new Date().toISOString().slice(0, 10);

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `submissions-ledger-${dateStamp}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
