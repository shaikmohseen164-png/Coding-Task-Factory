import { useState } from 'react';
import { Check, CheckCircle2, Circle, Copy, Download, ExternalLink } from 'lucide-react';
import { ChallengeOption, SubmissionFormState } from '../types/submission';
import {
  MAX_BRIEF_CHARS,
  MAX_NOTES_CHARS,
  MAX_STACK_CHARS,
  formatFileSize,
  parseStackList,
  validateGithubUrl,
  validateHttpUrl,
} from '../utils/validation';

interface SubmissionSidebarProps {
  form: SubmissionFormState;
  selectedChallenge: ChallengeOption;
}

export function SubmissionSidebar({ form, selectedChallenge }: SubmissionSidebarProps) {
  const [copied, setCopied] = useState(false);

  const briefValid =
    form.prototypeBrief.trim().length > 0 && form.prototypeBrief.length <= MAX_BRIEF_CHARS;
  const stackValid =
    form.technologyStack.trim().length > 0 && form.technologyStack.length <= MAX_STACK_CHARS;
  const githubValid = validateGithubUrl(form.githubRepoUrl).valid;
  const demoValid = validateHttpUrl(form.demoVideoUrl).valid;
  const deckValid = Boolean(form.deck);

  const checklist = [
    {
      label: 'Challenge Track',
      detail: selectedChallenge.title,
      complete: Boolean(form.challengeId),
    },
    {
      label: 'Prototype Brief',
      detail: `${form.prototypeBrief.length} / ${MAX_BRIEF_CHARS} chars`,
      complete: briefValid,
    },
    {
      label: 'Technology Stack',
      detail: `${form.technologyStack.length} / ${MAX_STACK_CHARS} chars`,
      complete: stackValid,
    },
    {
      label: 'GitHub Public Repository',
      detail: githubValid ? 'Valid https/http URL' : 'Required URL',
      complete: githubValid,
    },
    {
      label: 'Demo Video Link',
      detail: demoValid ? 'Valid https/http URL' : 'Required URL',
      complete: demoValid,
    },
    {
      label: 'Solution Deck (PDF)',
      detail: form.deck ? formatFileSize(form.deck.sizeBytes) : 'Up to 5 MB',
      complete: deckValid,
    },
  ];

  const completedCount = checklist.filter((item) => item.complete).length;
  const stackTokens = parseStackList(form.technologyStack);

  const buildPlainSummary = () => {
    return [
      `Challenge: ${selectedChallenge.title}`,
      ``,
      `Prototype Brief (${form.prototypeBrief.length}/${MAX_BRIEF_CHARS}):`,
      form.prototypeBrief.trim() || '(Not provided)',
      ``,
      `Technology Stack (${form.technologyStack.length}/${MAX_STACK_CHARS}):`,
      form.technologyStack.trim() || '(Not provided)',
      ``,
      `GitHub Public Repository Link: ${form.githubRepoUrl.trim() || '(Not provided)'}`,
      `Demo Video Link: ${form.demoVideoUrl.trim() || '(Not provided)'}`,
      `Solution Deck: ${
        form.deck ? `${form.deck.name} (${formatFileSize(form.deck.sizeBytes)})` : 'No file chosen'
      }`,
      ...(form.notes.trim()
        ? [``, `Notes (${form.notes.length}/${MAX_NOTES_CHARS}):`, form.notes.trim()]
        : []),
    ].join('\n');
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(buildPlainSummary());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored cleanly if blocked
    }
  };

  const handleExportJson = () => {
    const payload = {
      challenge: selectedChallenge.title,
      challengeId: selectedChallenge.id,
      prototypeBrief: form.prototypeBrief,
      technologyStack: form.technologyStack,
      githubPublicRepositoryLink: form.githubRepoUrl,
      demoVideoLink: form.demoVideoUrl,
      notes: form.notes,
      solutionDeck: form.deck
        ? {
            fileName: form.deck.name,
            sizeBytes: form.deck.sizeBytes,
            mimeType: form.deck.type || 'application/pdf',
          }
        : null,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${selectedChallenge.id}-submission-draft.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <aside className="bg-white border border-slate-200 rounded-xl p-6 space-y-6 lg:sticky lg:top-24">
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-base font-semibold text-slate-900">Submission Readiness</h2>
          <span className="text-xs font-mono tabular-nums text-slate-600">
            {completedCount} / {checklist.length} ready
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-500">
          All six required fields are validated before recording your prototype submission.
        </p>

        <div className="mt-4 divide-y divide-slate-100 border-t border-b border-slate-100">
          {checklist.map((item) => (
            <div
              key={item.label}
              className="py-2.5 flex items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {item.complete ? (
                  <CheckCircle2
                    className="h-4 w-4 text-emerald-600 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <Circle className="h-4 w-4 text-slate-300 shrink-0" aria-hidden="true" />
                )}
                <span
                  className={`truncate ${
                    item.complete ? 'font-medium text-slate-900' : 'text-slate-600'
                  }`}
                >
                  {item.label}
                </span>
              </div>
              <span className="font-mono tabular-nums text-slate-500 shrink-0 truncate max-w-[140px]">
                {item.detail}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">Live Dossier Preview</h3>

        <div className="space-y-3 text-xs">
          <div>
            <p className="text-slate-500">Challenge</p>
            <p className="mt-0.5 font-medium text-slate-900">
              {selectedChallenge.title} · {selectedChallenge.track}
            </p>
          </div>

          <div>
            <p className="text-slate-500">Prototype Brief</p>
            <p className="mt-0.5 text-slate-700 leading-relaxed line-clamp-3">
              {form.prototypeBrief.trim() || 'Your prototype summary will appear here as you type.'}
            </p>
          </div>

          <div>
            <p className="text-slate-500">Detected Stack</p>
            <p className="mt-0.5 text-slate-800 leading-relaxed">
              {stackTokens.length > 0
                ? stackTokens.join(' · ')
                : 'Comma or line-separated technologies appear here.'}
            </p>
          </div>

          {form.notes.trim() && (
            <div>
              <p className="text-slate-500">Notes</p>
              <p className="mt-0.5 text-slate-700 leading-relaxed line-clamp-3">
                {form.notes.trim()}
              </p>
            </div>
          )}

          <div className="pt-1 flex flex-col gap-1.5">
            {githubValid && (
              <a
                href={form.githubRepoUrl.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-blue-700 hover:underline truncate"
              >
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{form.githubRepoUrl.trim()}</span>
              </a>
            )}
            {demoValid && (
              <a
                href={form.demoVideoUrl.trim()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-blue-700 hover:underline truncate"
              >
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{form.demoVideoUrl.trim()}</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="pt-2 border-t border-slate-100 flex items-center gap-2.5">
        <button
          type="button"
          onClick={handleCopySummary}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              <span>Copied Summary</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Copy Summary</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleExportJson}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Export JSON</span>
        </button>
      </div>
    </aside>
  );
}
