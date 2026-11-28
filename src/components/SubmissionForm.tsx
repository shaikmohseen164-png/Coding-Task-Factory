import React, { useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  RotateCcw,
  Send,
} from 'lucide-react';
import {
  ChallengeOption,
  FormFieldKey,
  SubmissionFormState,
  ValidationErrors,
} from '../types/submission';
import {
  MAX_BRIEF_CHARS,
  MAX_NOTES_CHARS,
  MAX_STACK_CHARS,
  validateSubmissionForm,
} from '../utils/validation';
import { DeckDropzone } from './DeckDropzone';

interface SubmissionFormProps {
  challenges: ChallengeOption[];
  form: SubmissionFormState;
  lastSavedAt: string | null;
  onChangeField: <K extends keyof SubmissionFormState>(
    key: K,
    value: SubmissionFormState[K]
  ) => void;
  onSelectDeckFile: (file: File) => void;
  onRemoveDeck: () => void;
  onPreviewDeck: () => void;
  onResetForm: () => void;
  onSubmitSuccess: () => void;
}

export function SubmissionForm({
  challenges,
  form,
  lastSavedAt,
  onChangeField,
  onSelectDeckFile,
  onRemoveDeck,
  onPreviewDeck,
  onResetForm,
  onSubmitSuccess,
}: SubmissionFormProps) {
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  const clearFieldError = (field: FormFieldKey) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleFieldBlur = (field: FormFieldKey) => {
    if (!hasAttemptedSubmit) return;
    const latestErrors = validateSubmissionForm(form);
    setErrors((prev) => ({
      ...prev,
      [field]: latestErrors[field],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasAttemptedSubmit(true);
    const validationErrors = validateSubmissionForm(form);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstErrorKey = Object.keys(validationErrors)[0] as FormFieldKey;
      const elementMap: Record<FormFieldKey, string> = {
        challengeId: 'challenge-select',
        prototypeBrief: 'prototype-brief',
        technologyStack: 'technology-stack',
        githubRepoUrl: 'github-repo-url',
        demoVideoUrl: 'demo-video-url',
        deck: 'solution-deck-input',
        notes: 'notes-input',
      };
      const el = document.getElementById(elementMap[firstErrorKey]);
      el?.focus();
      return;
    }

    setHasAttemptedSubmit(false);
    setErrors({});
    onSubmitSuccess();
  };

  const handleClear = () => {
    setErrors({});
    setHasAttemptedSubmit(false);
    onResetForm();
  };

  const briefCount = form.prototypeBrief.length;
  const stackCount = form.technologyStack.length;
  const notesCount = form.notes.length;

  const progressItems = [
    {
      label: 'Brief',
      filled: form.prototypeBrief.trim().length > 0 && briefCount <= MAX_BRIEF_CHARS,
    },
    {
      label: 'Tech Stack',
      filled: form.technologyStack.trim().length > 0 && stackCount <= MAX_STACK_CHARS,
    },
    {
      label: 'Repo',
      filled: form.githubRepoUrl.trim().length > 0,
    },
    {
      label: 'Video',
      filled: form.demoVideoUrl.trim().length > 0,
    },
    {
      label: 'Deck',
      filled: Boolean(form.deck),
    },
  ];

  const filledCount = progressItems.filter((item) => item.filled).length;
  const completionPercent = Math.round((filledCount / progressItems.length) * 100);

  return (
    <form
      id="prototype-submission-form"
      onSubmit={handleSubmit}
      noValidate
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-7"
    >
      <div className="space-y-4 pb-5 border-b border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
              Prototype Submission Form
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Fields marked with <span className="text-red-600 font-semibold">*</span> are required for evaluation.
            </p>
          </div>

          {lastSavedAt && (
            <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
              Draft saved · {lastSavedAt}
            </span>
          )}
        </div>

        {/* Form Completion Progress Indicator */}
        <div className="space-y-2 pt-1">
          <div className="flex items-baseline justify-between gap-4 text-xs">
            <span className="font-medium text-slate-700">
              Submission Progress ·{' '}
              <span className="text-slate-500 font-mono tabular-nums">
                {filledCount} of {progressItems.length} fields
              </span>
            </span>
            <span
              className={`font-mono tabular-nums font-semibold ${
                completionPercent === 100 ? 'text-emerald-700' : 'text-blue-700'
              }`}
            >
              {completionPercent}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-label="Submission form completion percentage"
            aria-valuenow={completionPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden"
          >
            <div
              className={`h-full w-full origin-left transition-transform duration-200 ease-out ${
                completionPercent === 100 ? 'bg-emerald-600' : 'bg-blue-700'
              }`}
              style={{ transform: `scaleX(${completionPercent / 100})` }}
            />
          </div>

          <p className="text-xs text-slate-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            {progressItems.map((item, idx) => (
              <React.Fragment key={item.label}>
                <span
                  className={
                    item.filled ? 'text-slate-800 font-medium' : 'text-slate-400'
                  }
                >
                  {item.label}
                </span>
                {idx < progressItems.length - 1 && (
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                )}
              </React.Fragment>
            ))}
          </p>
        </div>
      </div>

      {/* 1. Challenges * */}
      <div className="space-y-2">
        <label
          htmlFor="challenge-select"
          className="block text-sm font-semibold text-slate-900"
        >
          Challenges <span className="text-red-600" aria-hidden="true">*</span>
        </label>
        <div className="relative">
          <select
            id="challenge-select"
            value={form.challengeId}
            onChange={(e) => {
              onChangeField('challengeId', e.target.value);
              clearFieldError('challengeId');
            }}
            aria-invalid={Boolean(errors.challengeId)}
            className={`w-full appearance-none rounded-lg border bg-white px-3.5 py-2.5 pr-10 text-sm font-medium text-slate-900 transition-colors focus:outline-none focus:ring-2 ${
              errors.challengeId
                ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100'
            }`}
          >
            {challenges.map((challenge) => (
              <option key={challenge.id} value={challenge.id}>
                {challenge.title}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500"
            aria-hidden="true"
          />
        </div>
        {errors.challengeId && (
          <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.challengeId}</span>
          </p>
        )}
      </div>

      {/* 2. Prototype Brief * */}
      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-4">
          <label
            htmlFor="prototype-brief"
            className="block text-sm font-semibold text-slate-900"
          >
            Prototype Brief <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <span
            className={`text-xs font-mono tabular-nums ${
              briefCount >= MAX_BRIEF_CHARS
                ? 'text-amber-700 font-medium'
                : 'text-slate-500'
            }`}
          >
            {briefCount}/{MAX_BRIEF_CHARS}
          </span>
        </div>

        <textarea
          id="prototype-brief"
          rows={5}
          maxLength={MAX_BRIEF_CHARS}
          value={form.prototypeBrief}
          placeholder="Enter Prototype Brief"
          onChange={(e) => {
            onChangeField('prototypeBrief', e.target.value);
            clearFieldError('prototypeBrief');
          }}
          onBlur={() => handleFieldBlur('prototypeBrief')}
          aria-invalid={Boolean(errors.prototypeBrief)}
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed transition-colors focus:outline-none focus:ring-2 resize-y ${
            errors.prototypeBrief
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
              : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100'
          }`}
        />

        {errors.prototypeBrief && (
          <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.prototypeBrief}</span>
          </p>
        )}
      </div>

      {/* 3. Technology Stack being used * */}
      <div className="space-y-2">
        <div className="flex items-baseline justify-between gap-4">
          <label
            htmlFor="technology-stack"
            className="block text-sm font-semibold text-slate-900"
          >
            Technology Stack being used <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <span
            className={`text-xs font-mono tabular-nums ${
              stackCount >= MAX_STACK_CHARS
                ? 'text-amber-700 font-medium'
                : 'text-slate-500'
            }`}
          >
            {stackCount}/{MAX_STACK_CHARS}
          </span>
        </div>

        <textarea
          id="technology-stack"
          rows={4}
          maxLength={MAX_STACK_CHARS}
          value={form.technologyStack}
          placeholder="Enter Technology Stack being used"
          onChange={(e) => {
            onChangeField('technologyStack', e.target.value);
            clearFieldError('technologyStack');
          }}
          onBlur={() => handleFieldBlur('technologyStack')}
          aria-invalid={Boolean(errors.technologyStack)}
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed transition-colors focus:outline-none focus:ring-2 resize-y ${
            errors.technologyStack
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
              : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100'
          }`}
        />

        {errors.technologyStack && (
          <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.technologyStack}</span>
          </p>
        )}
      </div>

      {/* 4. GitHub Public Repository Link * */}
      <div className="space-y-2">
        <label
          htmlFor="github-repo-url"
          className="block text-sm font-semibold text-slate-900"
        >
          GitHub Public Repository Link <span className="text-red-600" aria-hidden="true">*</span>
        </label>

        <input
          id="github-repo-url"
          type="url"
          value={form.githubRepoUrl}
          placeholder="Enter GitHub Public Repository Link"
          onChange={(e) => {
            onChangeField('githubRepoUrl', e.target.value);
            clearFieldError('githubRepoUrl');
          }}
          onBlur={() => handleFieldBlur('githubRepoUrl')}
          aria-invalid={Boolean(errors.githubRepoUrl)}
          aria-describedby="github-repo-note"
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 font-mono transition-colors focus:outline-none focus:ring-2 ${
            errors.githubRepoUrl
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
              : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100'
          }`}
        />

        <p id="github-repo-note" className="text-xs text-slate-500">
          <span className="font-medium text-slate-700">Note:</span> URL must include https or http , example:{' '}
          <span className="font-mono text-slate-700">https://github.com/sample_user</span>
        </p>

        {errors.githubRepoUrl && (
          <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.githubRepoUrl}</span>
          </p>
        )}
      </div>

      {/* 5. Demo Video Link * */}
      <div className="space-y-2">
        <label
          htmlFor="demo-video-url"
          className="block text-sm font-semibold text-slate-900"
        >
          Demo Video Link <span className="text-red-600" aria-hidden="true">*</span>
        </label>

        <input
          id="demo-video-url"
          type="url"
          value={form.demoVideoUrl}
          placeholder="Enter Demo Video Link"
          onChange={(e) => {
            onChangeField('demoVideoUrl', e.target.value);
            clearFieldError('demoVideoUrl');
          }}
          onBlur={() => handleFieldBlur('demoVideoUrl')}
          aria-invalid={Boolean(errors.demoVideoUrl)}
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 font-mono transition-colors focus:outline-none focus:ring-2 ${
            errors.demoVideoUrl
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
              : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100'
          }`}
        />

        {errors.demoVideoUrl && (
          <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.demoVideoUrl}</span>
          </p>
        )}
      </div>

      {/* 6. Upload your solution deck * */}
      <DeckDropzone
        deck={form.deck}
        error={errors.deck}
        onSelectDeck={(file) => {
          onSelectDeckFile(file);
          clearFieldError('deck');
        }}
        onRemoveDeck={() => {
          onRemoveDeck();
        }}
        onValidationError={(message) => {
          setErrors((prev) => ({ ...prev, deck: message }));
        }}
        onPreviewDeck={onPreviewDeck}
      />

      {/* 7. Notes (Optional) */}
      <div className="space-y-2 pt-2 border-t border-slate-100">
        <div className="flex items-baseline justify-between gap-4">
          <label
            htmlFor="notes-input"
            className="block text-sm font-semibold text-slate-900"
          >
            Notes <span className="text-xs font-normal text-slate-500">(Optional)</span>
          </label>
          <span
            className={`text-xs font-mono tabular-nums ${
              notesCount >= MAX_NOTES_CHARS
                ? 'text-amber-700 font-medium'
                : 'text-slate-500'
            }`}
          >
            {notesCount}/{MAX_NOTES_CHARS}
          </span>
        </div>

        <textarea
          id="notes-input"
          rows={4}
          maxLength={MAX_NOTES_CHARS}
          value={form.notes}
          placeholder="Add optional context, architecture decisions, or setup instructions for reviewers"
          onChange={(e) => {
            onChangeField('notes', e.target.value);
            clearFieldError('notes');
          }}
          onBlur={() => handleFieldBlur('notes')}
          aria-invalid={Boolean(errors.notes)}
          className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 leading-relaxed transition-colors focus:outline-none focus:ring-2 resize-y ${
            errors.notes
              ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
              : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100'
          }`}
        />

        {errors.notes && (
          <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-red-600">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{errors.notes}</span>
          </p>
        )}
      </div>

      {/* Submit Actions */}
      <div className="pt-5 border-t border-slate-100 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleClear}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset Draft
        </button>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 active:bg-blue-900 rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            Submit Prototype
          </button>
        </div>
      </div>

      {hasAttemptedSubmit && Object.keys(errors).length > 0 && (
        <div
          role="status"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 flex items-start gap-2.5 text-xs text-red-800"
        >
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Please resolve the {Object.keys(errors).length} highlighted field
            {Object.keys(errors).length > 1 ? 's' : ''} above before submitting your prototype.
          </span>
        </div>
      )}
    </form>
  );
}
