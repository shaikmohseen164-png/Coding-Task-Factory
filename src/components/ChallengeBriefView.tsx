import { ArrowRight, Check } from 'lucide-react';
import { ChallengeOption } from '../types/submission';

interface ChallengeBriefViewProps {
  challenges: ChallengeOption[];
  selectedChallengeId: string;
  onSelectChallenge: (challengeId: string) => void;
  onStartSubmission: (challengeId: string) => void;
}

export function ChallengeBriefView({
  challenges,
  selectedChallengeId,
  onSelectChallenge,
  onStartSubmission,
}: ChallengeBriefViewProps) {
  const activeChallenge =
    challenges.find((c) => c.id === selectedChallengeId) ?? challenges[0];

  return (
    <section className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Challenge Specification · {activeChallenge.track}
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
            {activeChallenge.title}
          </h1>
        </div>

        {/* Interactive segmented selector for switching challenge briefs */}
        <div
          role="tablist"
          aria-label="Select challenge brief"
          className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200 self-start md:self-auto"
        >
          {challenges.map((challenge) => {
            const isSelected = challenge.id === activeChallenge.id;
            return (
              <button
                key={challenge.id}
                role="tab"
                aria-selected={isSelected}
                type="button"
                onClick={() => onSelectChallenge(challenge.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {challenge.title}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8">
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">01. Problem Statement</h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {activeChallenge.summary}
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">
              {activeChallenge.problemStatement}
            </p>
          </div>

          <div className="border-t border-slate-100 pt-7 space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">02. Required Deliverables</h2>
            <ul className="space-y-3">
              {activeChallenge.deliverables.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-700">
                  <Check className="h-4 w-4 text-blue-700 shrink-0 mt-1" aria-hidden="true" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-slate-100 pt-7 space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">03. Evaluation Criteria</h2>
            <div className="divide-y divide-slate-100 border-t border-b border-slate-100">
              {activeChallenge.evaluationFocus.map((item) => (
                <div key={item.criterion} className="py-4">
                  <h3 className="text-sm font-semibold text-slate-900">{item.criterion}</h3>
                  <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Submission Constraints</h2>
            <p className="mt-1 text-xs text-slate-500">
              Verify these limits before packaging your prototype entry.
            </p>
          </div>

          <dl className="divide-y divide-slate-100 border-t border-b border-slate-100 text-xs">
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-slate-600">Prototype Brief Limit</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900">1,024 chars</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-slate-600">Technology Stack Limit</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900">1,024 chars</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-slate-600">GitHub URL Protocol</dt>
              <dd className="font-mono font-medium text-slate-900">https:// or http://</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-slate-600">Solution Deck Format</dt>
              <dd className="font-mono font-medium text-slate-900">PDF only</dd>
            </div>
            <div className="py-3 flex items-center justify-between gap-4">
              <dt className="text-slate-600">Max Solution Deck Size</dt>
              <dd className="font-mono tabular-nums font-medium text-slate-900">5.00 MB</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={() => onStartSubmission(activeChallenge.id)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Submit for {activeChallenge.title}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </aside>
      </div>
    </section>
  );
}
