import { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Download,
  FileText,
  FolderOpen,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { ChallengeOption, SubmittedEntry } from '../types/submission';
import { downloadSubmissionsCsv } from '../utils/csv';
import { formatFileSize } from '../utils/validation';
import { SubmissionsDistributionChart } from './SubmissionsDistributionChart';

type SortOption = 'newest' | 'oldest' | 'title-asc' | 'title-desc';

interface SubmissionsLedgerViewProps {
  submissions: SubmittedEntry[];
  challenges: ChallengeOption[];
  onCreateNew: () => void;
  onLoadIntoForm: (entry: SubmittedEntry) => void;
  onDeleteSubmission: (id: string) => void;
  onToggleStatus: (id: string) => void;
}

export function SubmissionsLedgerView({
  submissions,
  challenges,
  onCreateNew,
  onLoadIntoForm,
  onDeleteSubmission,
  onToggleStatus,
}: SubmissionsLedgerViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [challengeFilter, setChallengeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [selectedId, setSelectedId] = useState<string | null>(
    submissions[0]?.id ?? null
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [exportedCsv, setExportedCsv] = useState(false);

  const filteredSubmissions = useMemo(() => {
    const keywords = searchQuery
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const filtered = submissions.filter((entry) => {
      const matchesChallenge =
        challengeFilter === 'all' || entry.challengeId === challengeFilter;
      if (!matchesChallenge) return false;
      if (keywords.length === 0) return true;

      const searchableText = `${entry.challengeTitle} ${entry.prototypeBrief}`.toLowerCase();
      return keywords.every((keyword) => searchableText.includes(keyword));
    });

    return [...filtered].sort((a, b) => {
      const timeA = new Date(a.submittedAt).getTime();
      const timeB = new Date(b.submittedAt).getTime();
      switch (sortBy) {
        case 'oldest':
          return timeA - timeB;
        case 'title-asc':
          return a.challengeTitle.localeCompare(b.challengeTitle) || timeB - timeA;
        case 'title-desc':
          return b.challengeTitle.localeCompare(a.challengeTitle) || timeB - timeA;
        case 'newest':
        default:
          return timeB - timeA;
      }
    });
  }, [submissions, searchQuery, challengeFilter, sortBy]);

  const reviewedCount = useMemo(
    () => submissions.filter((s) => s.status === 'reviewed').length,
    [submissions]
  );

  const activeEntry =
    filteredSubmissions.find((s) => s.id === selectedId) ??
    filteredSubmissions[0] ??
    null;

  const handleCopyEntry = async (entry: SubmittedEntry) => {
    const text = [
      `Challenge: ${entry.challengeTitle}`,
      `Prototype Brief: ${entry.prototypeBrief}`,
      `Technology Stack: ${entry.technologyStack}`,
      `GitHub Public Repository Link: ${entry.githubRepoUrl}`,
      `Demo Video Link: ${entry.demoVideoUrl}`,
      `Solution Deck: ${entry.deckName} (${formatFileSize(entry.deckSizeBytes)})`,
      ...(entry.notes ? [`Notes: ${entry.notes}`] : []),
    ].join('\n\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(entry.id);
      window.setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard ignored cleanly if unavailable
    }
  };

  const handleExportCsv = () => {
    if (filteredSubmissions.length === 0) return;
    downloadSubmissionsCsv(filteredSubmissions);
    setExportedCsv(true);
    window.setTimeout(() => setExportedCsv(false), 2000);
  };

  if (submissions.length === 0) {
    return (
      <section className="bg-white border border-slate-200 rounded-xl p-12 text-center max-w-2xl mx-auto">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-600">
          <FolderOpen className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="text-xl font-semibold text-slate-900">No prototype submissions yet</h1>
        <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
          Completed submissions for Coding Task Factory and other challenge tracks will appear here once submitted.
        </p>
        <button
          type="button"
          onClick={onCreateNew}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Submit First Prototype
        </button>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500 font-mono tabular-nums">
            {searchQuery.trim() || challengeFilter !== 'all'
              ? `Submitted Prototypes · Showing ${filteredSubmissions.length} of ${submissions.length} · ${reviewedCount} reviewed`
              : `Submitted Prototypes · ${submissions.length} total · ${reviewedCount} reviewed`}
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
            Submissions Ledger
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search challenge title or brief..."
              aria-label="Filter submissions by challenge title or prototype brief keywords"
              className="w-full sm:w-64 rounded-lg border border-slate-300 bg-white pl-9 pr-8 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 rounded transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="relative shrink-0">
            <ArrowUpDown
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400"
              aria-hidden="true"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort submissions"
              className="w-full sm:w-auto appearance-none rounded-lg border border-slate-300 bg-white pl-8 pr-8 py-2 text-xs font-medium text-slate-700 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer"
            >
              <option value="newest">Date: Newest first</option>
              <option value="oldest">Date: Oldest first</option>
              <option value="title-asc">Challenge Title: A to Z</option>
              <option value="title-desc">Challenge Title: Z to A</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400"
              aria-hidden="true"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter submissions by challenge"
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200 overflow-x-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={challengeFilter === 'all'}
              onClick={() => setChallengeFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                challengeFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All
            </button>
            {challenges.map((c) => (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={challengeFilter === c.id}
                onClick={() => setChallengeFilter(c.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  challengeFilter === c.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {c.title}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filteredSubmissions.length === 0}
            aria-label="Download current submissions as CSV"
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {exportedCsv ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>Downloaded CSV</span>
              </>
            ) : (
              <>
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Download CSV</span>
              </>
            )}
          </button>
        </div>
      </div>

      <SubmissionsDistributionChart
        submissions={submissions}
        challenges={challenges}
        activeChallengeFilter={challengeFilter}
        onSelectChallengeFilter={setChallengeFilter}
      />

      {filteredSubmissions.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-medium text-slate-900">
            No matching submissions found.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            No submissions matched your challenge title or prototype brief filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setChallengeFilter('all');
            }}
            className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            Clear search and filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    <th className="py-3 px-4">Challenge & Brief</th>
                    <th className="py-3 px-4">Solution Deck</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredSubmissions.map((entry) => {
                    const isSelected = activeEntry?.id === entry.id;
                    const isReviewed = entry.status === 'reviewed';
                    return (
                      <tr
                        key={entry.id}
                        onClick={() => setSelectedId(entry.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-blue-50/60' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3.5 px-4 max-w-xs">
                          <p className="font-semibold text-slate-900 truncate">
                            {entry.challengeTitle}
                          </p>
                          <p className="mt-0.5 text-slate-600 truncate">
                            {entry.prototypeBrief}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-1.5 text-slate-700">
                            <FileText className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                            <span className="truncate max-w-[120px]">{entry.deckName}</span>
                          </div>
                          <p className="mt-0.5 text-slate-500 font-mono tabular-nums">
                            {formatFileSize(entry.deckSizeBytes)}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleStatus(entry.id);
                            }}
                            aria-pressed={isReviewed}
                            aria-label={`Mark ${entry.challengeTitle} submission as ${
                              isReviewed ? 'Pending' : 'Reviewed'
                            }`}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              isReviewed
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                            }`}
                          >
                            {isReviewed ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>Reviewed</span>
                              </>
                            ) : (
                              <>
                                <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                <span>Pending</span>
                              </>
                            )}
                          </button>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap font-mono tabular-nums text-slate-500">
                          {new Date(entry.submittedAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {activeEntry && (
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 font-mono tabular-nums">
                    Recorded {new Date(activeEntry.submittedAt).toLocaleString()}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-slate-900">
                    {activeEntry.challengeTitle}
                  </h2>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleStatus(activeEntry.id)}
                    aria-pressed={activeEntry.status === 'reviewed'}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      activeEntry.status === 'reviewed'
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                    }`}
                  >
                    {activeEntry.status === 'reviewed' ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Reviewed</span>
                      </>
                    ) : (
                      <>
                        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Pending</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSubmission(activeEntry.id)}
                    aria-label="Delete submission entry"
                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="space-y-4 text-sm">
                <div>
                  <h3 className="text-xs font-semibold text-slate-500">Prototype Brief</h3>
                  <p className="mt-1 text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {activeEntry.prototypeBrief}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold text-slate-500">
                    Technology Stack being used
                  </h3>
                  <p className="mt-1 text-slate-800 leading-relaxed whitespace-pre-wrap">
                    {activeEntry.technologyStack}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 pt-1 text-xs">
                  <a
                    href={activeEntry.githubRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors"
                  >
                    <span className="truncate font-mono text-slate-700">
                      {activeEntry.githubRepoUrl}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-blue-700 shrink-0" aria-hidden="true" />
                  </a>

                  <a
                    href={activeEntry.demoVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 transition-colors"
                  >
                    <span className="truncate font-mono text-slate-700">
                      {activeEntry.demoVideoUrl}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-blue-700 shrink-0" aria-hidden="true" />
                  </a>
                </div>

                <div className="pt-1 text-xs text-slate-600 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                  <span className="font-medium text-slate-800">{activeEntry.deckName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {formatFileSize(activeEntry.deckSizeBytes)}
                  </span>
                </div>

                {activeEntry.notes && (
                  <div className="pt-2 border-t border-slate-100">
                    <h3 className="text-xs font-semibold text-slate-500">Notes</h3>
                    <p className="mt-1 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {activeEntry.notes}
                    </p>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onLoadIntoForm(activeEntry)}
                  className="flex-1 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Load into Editor
                </button>
                <button
                  type="button"
                  onClick={() => handleCopyEntry(activeEntry)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{copiedId === activeEntry.id ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
