import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { CHALLENGES, DEFAULT_CHALLENGE_ID } from './data/challenges';
import {
  ActiveView,
  SubmissionFormState,
  SubmittedEntry,
  UploadedDeck,
} from './types/submission';
import { Header } from './components/Header';
import { SubmissionForm } from './components/SubmissionForm';
import { SubmissionSidebar } from './components/SubmissionSidebar';
import { ChallengeBriefView } from './components/ChallengeBriefView';
import { SubmissionsLedgerView } from './components/SubmissionsLedgerView';
import { GuidelinesView } from './components/GuidelinesView';
import { PdfPreviewModal } from './components/PdfPreviewModal';

const DRAFT_STORAGE_KEY = 'ctf_submission_draft_v1';
const SUBMISSIONS_STORAGE_KEY = 'ctf_submitted_entries_v1';

interface StoredDraft {
  challengeId: string;
  prototypeBrief: string;
  technologyStack: string;
  githubRepoUrl: string;
  demoVideoUrl: string;
  notes: string;
}

const createEmptyForm = (challengeId = DEFAULT_CHALLENGE_ID): SubmissionFormState => ({
  challengeId,
  prototypeBrief: '',
  technologyStack: '',
  githubRepoUrl: '',
  demoVideoUrl: '',
  deck: null,
  notes: '',
});

function loadInitialDraft(): SubmissionFormState {
  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return createEmptyForm();
    const parsed = JSON.parse(raw) as Partial<StoredDraft>;
    const validChallenge = CHALLENGES.some((c) => c.id === parsed.challengeId)
      ? (parsed.challengeId as string)
      : DEFAULT_CHALLENGE_ID;
    return {
      challengeId: validChallenge,
      prototypeBrief: typeof parsed.prototypeBrief === 'string' ? parsed.prototypeBrief : '',
      technologyStack: typeof parsed.technologyStack === 'string' ? parsed.technologyStack : '',
      githubRepoUrl: typeof parsed.githubRepoUrl === 'string' ? parsed.githubRepoUrl : '',
      demoVideoUrl: typeof parsed.demoVideoUrl === 'string' ? parsed.demoVideoUrl : '',
      deck: null,
      notes: typeof parsed.notes === 'string' ? parsed.notes : '',
    };
  } catch {
    return createEmptyForm();
  }
}

function loadInitialSubmissions(): SubmittedEntry[] {
  try {
    const raw = localStorage.getItem(SUBMISSIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      ...item,
      notes: typeof item?.notes === 'string' ? item.notes : '',
      status: item?.status === 'reviewed' ? 'reviewed' : 'pending',
    }));
  } catch {
    return [];
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('submit');
  const [form, setForm] = useState<SubmissionFormState>(loadInitialDraft);
  const [submissions, setSubmissions] = useState<SubmittedEntry[]>(loadInitialSubmissions);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [isPdfPreviewOpen, setIsPdfPreviewOpen] = useState(false);
  const [justSubmittedEntry, setJustSubmittedEntry] = useState<SubmittedEntry | null>(null);

  const deckObjectUrlRef = useRef<string | null>(null);

  const selectedChallenge = useMemo(
    () => CHALLENGES.find((c) => c.id === form.challengeId) ?? CHALLENGES[0],
    [form.challengeId]
  );

  // Persist text draft fields to localStorage
  useEffect(() => {
    try {
      const draft: StoredDraft = {
        challengeId: form.challengeId,
        prototypeBrief: form.prototypeBrief,
        technologyStack: form.technologyStack,
        githubRepoUrl: form.githubRepoUrl,
        demoVideoUrl: form.demoVideoUrl,
        notes: form.notes,
      };
      localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
      const hasContent =
        form.prototypeBrief.trim() ||
        form.technologyStack.trim() ||
        form.githubRepoUrl.trim() ||
        form.demoVideoUrl.trim() ||
        form.notes.trim();
      if (hasContent) {
        setLastSavedAt(
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        );
      }
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [
    form.challengeId,
    form.prototypeBrief,
    form.technologyStack,
    form.githubRepoUrl,
    form.demoVideoUrl,
    form.notes,
  ]);

  // Persist submitted entries to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(SUBMISSIONS_STORAGE_KEY, JSON.stringify(submissions));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [submissions]);

  // Revoke any active Blob URL on unmount
  useEffect(() => {
    return () => {
      if (deckObjectUrlRef.current) {
        URL.revokeObjectURL(deckObjectUrlRef.current);
      }
    };
  }, []);

  const handleFieldChange = <K extends keyof SubmissionFormState>(
    key: K,
    value: SubmissionFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSelectDeckFile = (file: File) => {
    if (deckObjectUrlRef.current) {
      URL.revokeObjectURL(deckObjectUrlRef.current);
    }
    const objectUrl = URL.createObjectURL(file);
    deckObjectUrlRef.current = objectUrl;

    const uploaded: UploadedDeck = {
      name: file.name,
      sizeBytes: file.size,
      type: file.type || 'application/pdf',
      objectUrl,
      lastModified: file.lastModified,
    };
    setForm((prev) => ({ ...prev, deck: uploaded }));
  };

  const handleRemoveDeck = () => {
    if (deckObjectUrlRef.current) {
      URL.revokeObjectURL(deckObjectUrlRef.current);
      deckObjectUrlRef.current = null;
    }
    setIsPdfPreviewOpen(false);
    setForm((prev) => ({ ...prev, deck: null }));
  };

  const handleResetForm = () => {
    if (deckObjectUrlRef.current) {
      URL.revokeObjectURL(deckObjectUrlRef.current);
      deckObjectUrlRef.current = null;
    }
    setForm(createEmptyForm(form.challengeId));
    setLastSavedAt(null);
    setJustSubmittedEntry(null);
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const handleSubmitSuccess = () => {
    const entry: SubmittedEntry = {
      id: `sub_${Date.now()}`,
      submittedAt: new Date().toISOString(),
      challengeId: selectedChallenge.id,
      challengeTitle: selectedChallenge.title,
      prototypeBrief: form.prototypeBrief.trim(),
      technologyStack: form.technologyStack.trim(),
      githubRepoUrl: form.githubRepoUrl.trim(),
      demoVideoUrl: form.demoVideoUrl.trim(),
      deckName: form.deck?.name ?? 'solution-deck.pdf',
      deckSizeBytes: form.deck?.sizeBytes ?? 0,
      notes: form.notes.trim(),
      status: 'pending',
    };

    setSubmissions((prev) => [entry, ...prev]);
    setJustSubmittedEntry(entry);

    if (deckObjectUrlRef.current) {
      URL.revokeObjectURL(deckObjectUrlRef.current);
      deckObjectUrlRef.current = null;
    }
    setForm(createEmptyForm(selectedChallenge.id));
    setLastSavedAt(null);
    try {
      localStorage.removeItem(DRAFT_STORAGE_KEY);
    } catch {
      // Ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadIntoForm = (entry: SubmittedEntry) => {
    if (deckObjectUrlRef.current) {
      URL.revokeObjectURL(deckObjectUrlRef.current);
      deckObjectUrlRef.current = null;
    }
    setForm({
      challengeId: entry.challengeId,
      prototypeBrief: entry.prototypeBrief,
      technologyStack: entry.technologyStack,
      githubRepoUrl: entry.githubRepoUrl,
      demoVideoUrl: entry.demoVideoUrl,
      deck: null,
      notes: entry.notes || '',
    });
    setJustSubmittedEntry(null);
    setActiveView('submit');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteSubmission = (id: string) => {
    setSubmissions((prev) => prev.filter((item) => item.id !== id));
  };

  const handleToggleSubmissionStatus = (id: string) => {
    setSubmissions((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status: item.status === 'reviewed' ? 'pending' : 'reviewed',
            }
          : item
      )
    );
  };

  const handleHeaderPrimaryAction = () => {
    setActiveView('submit');
    window.setTimeout(() => {
      const target = document.getElementById('prototype-brief');
      target?.focus();
    }, 50);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeView={activeView}
        onNavigate={setActiveView}
        submissionsCount={submissions.length}
        onPrimaryAction={handleHeaderPrimaryAction}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 sm:py-10">
        {activeView === 'submit' && (
          <div className="space-y-8">
            {/* Editorial Page Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
              <div className="max-w-2xl">
                <p className="text-xs font-medium text-slate-500">
                  {selectedChallenge.track} · {selectedChallenge.deadlineLabel}
                </p>
                <h1 className="mt-1.5 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance">
                  {selectedChallenge.title}
                </h1>
                <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {selectedChallenge.summary}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setActiveView('brief')}
                className="text-sm font-medium text-blue-700 hover:text-blue-800 hover:underline underline-offset-4 whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer"
              >
                Read Challenge Brief
              </button>
            </div>

            {/* Post-Submission Confirmation Banner */}
            {justSubmittedEntry && (
              <div
                role="status"
                className="bg-white border border-emerald-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      Prototype submitted for {justSubmittedEntry.challengeTitle}
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-600">
                      Recorded with deck{' '}
                      <span className="font-mono text-slate-800">
                        {justSubmittedEntry.deckName}
                      </span>{' '}
                      and repository{' '}
                      <span className="font-mono text-slate-800">
                        {justSubmittedEntry.githubRepoUrl}
                      </span>
                      .
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setJustSubmittedEntry(null);
                      setActiveView('submissions');
                    }}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    View in Submissions
                  </button>
                  <button
                    type="button"
                    onClick={() => setJustSubmittedEntry(null)}
                    className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            {/* Primary 2-Column Submission Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7">
                <SubmissionForm
                  challenges={CHALLENGES}
                  form={form}
                  lastSavedAt={lastSavedAt}
                  onChangeField={handleFieldChange}
                  onSelectDeckFile={handleSelectDeckFile}
                  onRemoveDeck={handleRemoveDeck}
                  onPreviewDeck={() => setIsPdfPreviewOpen(true)}
                  onResetForm={handleResetForm}
                  onSubmitSuccess={handleSubmitSuccess}
                />
              </div>

              <div className="lg:col-span-5">
                <SubmissionSidebar
                  form={form}
                  selectedChallenge={selectedChallenge}
                />
              </div>
            </div>
          </div>
        )}

        {activeView === 'brief' && (
          <ChallengeBriefView
            challenges={CHALLENGES}
            selectedChallengeId={form.challengeId}
            onSelectChallenge={(challengeId) =>
              handleFieldChange('challengeId', challengeId)
            }
            onStartSubmission={(challengeId) => {
              handleFieldChange('challengeId', challengeId);
              setActiveView('submit');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'submissions' && (
          <SubmissionsLedgerView
            submissions={submissions}
            challenges={CHALLENGES}
            onCreateNew={() => setActiveView('submit')}
            onLoadIntoForm={handleLoadIntoForm}
            onDeleteSubmission={handleDeleteSubmission}
            onToggleStatus={handleToggleSubmissionStatus}
          />
        )}

        {activeView === 'guidelines' && (
          <GuidelinesView onReturnToForm={() => setActiveView('submit')} />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>Coding Task Factory · Prototype Submission Portal</span>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView('brief')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Challenge Brief
            </button>
            <button
              type="button"
              onClick={() => setActiveView('guidelines')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Guidelines
            </button>
            <button
              type="button"
              onClick={() => setActiveView('submissions')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Submissions
            </button>
          </div>
        </div>
      </footer>

      <PdfPreviewModal
        deck={form.deck}
        isOpen={isPdfPreviewOpen}
        onClose={() => setIsPdfPreviewOpen(false)}
      />
    </div>
  );
}
