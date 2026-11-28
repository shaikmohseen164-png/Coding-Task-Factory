import { ArrowRight } from 'lucide-react';

interface GuidelinesViewProps {
  onReturnToForm: () => void;
}

export function GuidelinesView({ onReturnToForm }: GuidelinesViewProps) {
  const sections = [
    {
      index: '01.',
      title: 'Prototype Brief (0/1024)',
      rule: 'Maximum 1,024 characters',
      guidance:
        'Lead with the concrete developer workflow your prototype automates, followed by how tasks are structured, executed, and verified. Avoid marketing filler so every character communicates implementation substance.',
    },
    {
      index: '02.',
      title: 'Technology Stack being used (0/1024)',
      rule: 'Maximum 1,024 characters',
      guidance:
        'List your frontend framework, backend runtime, sandbox/container orchestration, testing tools, and data layer cleanly separated by commas or line breaks.',
    },
    {
      index: '03.',
      title: 'GitHub Public Repository Link',
      rule: 'Must include https:// or http:// (e.g. https://github.com/sample_user)',
      guidance:
        'Ensure repository visibility is set to Public before submitting. Include a clear README with environment variables, local setup steps, and architecture overview.',
    },
    {
      index: '04.',
      title: 'Demo Video Link',
      rule: 'Valid https:// or http:// URL',
      guidance:
        'Share a direct, unrestricted playback link (such as Loom, YouTube unlisted, or Google Drive with viewer access) demonstrating the working prototype from start to finish.',
    },
    {
      index: '05.',
      title: 'Upload your solution deck',
      rule: 'PDF format only, up to 5 MB',
      guidance:
        'Export slides as a compressed PDF under 5 MB. Keep diagrams legible at 100% zoom and include system architecture, trade-offs, and verification results.',
    },
  ];

  return (
    <section className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Submission Formatting & Verification Rules
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900">
            Submission Guidelines
          </h1>
        </div>

        <button
          type="button"
          onClick={onReturnToForm}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <span>Open Submission Form</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {sections.map((section) => (
          <div
            key={section.title}
            className="p-6 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8"
          >
            <div className="md:col-span-5">
              <h2 className="text-base font-semibold text-slate-900">
                {section.index} {section.title}
              </h2>
              <p className="mt-1 text-xs font-mono text-blue-700">{section.rule}</p>
            </div>
            <div className="md:col-span-7">
              <p className="text-sm text-slate-600 leading-relaxed">{section.guidance}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
