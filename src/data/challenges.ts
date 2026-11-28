import { ChallengeOption } from '../types/submission';

export const CHALLENGES: ChallengeOption[] = [
  {
    id: 'coding-task-factory',
    title: 'Coding Task Factory',
    track: 'Developer Tooling & Automation',
    deadlineLabel: 'Open Submission Window',
    summary:
      'Design and build a working prototype that generates, structures, validates, and orchestrates reproducible coding tasks from specifications or repositories.',
    problemStatement:
      'Engineering teams and technical assessment platforms spend significant effort authoring deterministic, verifiable coding tasks with clean starter repositories, automated grading harnesses, and reproducible environments. Your prototype should streamline the end-to-end creation and verification of coding tasks.',
    deliverables: [
      'A concise Prototype Brief within 1024 characters explaining the core workflow and problem solved.',
      'A clear breakdown of the Technology Stack being used within 1024 characters.',
      'A publicly accessible GitHub repository URL starting with https:// or http:// containing source code and setup instructions.',
      'A working Demo Video Link showcasing the prototype end-to-end.',
      'A Solution Deck exported as a PDF file (maximum 5 MB) covering architecture, design decisions, and system flow.',
    ],
    evaluationFocus: [
      {
        criterion: 'Task Determinism & Verification',
        description:
          'Generated coding tasks include clear acceptance criteria, reproducible environments, and reliable automated checks.',
      },
      {
        criterion: 'Developer Workflow Ergonomics',
        description:
          'Minimal friction from task specification to executable workspace, with transparent failure diagnostics.',
      },
      {
        criterion: 'Architecture & Code Quality',
        description:
          'Clean separation between task schemas, execution sandboxes, and user-facing controls in the public repository.',
      },
      {
        criterion: 'Clarity of Solution Deck & Demo',
        description:
          'The demo video and PDF deck clearly substantiate implemented capabilities rather than conceptual slides alone.',
      },
    ],
  },
  {
    id: 'autonomous-qa-pipeline',
    title: 'Autonomous QA Pipeline',
    track: 'Testing & Release Engineering',
    deadlineLabel: 'Open Submission Window',
    summary:
      'Build a prototype that converts pull requests and UI specifications into deterministic end-to-end verification suites.',
    problemStatement:
      'Release teams struggle to keep regression tests synchronized with fast-moving UI and API changes. Build a prototype that maps code changes to targeted verification suites with minimal flake.',
    deliverables: [
      'Prototype Brief (max 1024 characters) detailing test generation and flake mitigation.',
      'Technology Stack summary (max 1024 characters).',
      'Public GitHub Repository Link with runnable test runner configuration.',
      'Demo Video Link showing live regression detection.',
      'Solution Deck in PDF format up to 5 MB.',
    ],
    evaluationFocus: [
      {
        criterion: 'Signal-to-Noise Ratio',
        description: 'Accurate failure localization without false-positive test churn.',
      },
      {
        criterion: 'Execution Speed',
        description: 'Incremental test selection that runs within practical CI budgets.',
      },
    ],
  },
  {
    id: 'developer-workflow-studio',
    title: 'Developer Workflow Studio',
    track: 'Internal Developer Platforms',
    deadlineLabel: 'Open Submission Window',
    summary:
      'Create an orchestration workspace that standardizes project scaffolding, environment provisioning, and service templates.',
    problemStatement:
      'Spinning up compliant microservices and frontend applications often requires copying fragmented boilerplate. Build a cohesive template factory for engineering teams.',
    deliverables: [
      'Prototype Brief (max 1024 characters) describing template governance and scaffolding.',
      'Technology Stack summary (max 1024 characters).',
      'Public GitHub Repository Link with documented templates.',
      'Demo Video Link demonstrating template instantiation.',
      'Solution Deck in PDF format up to 5 MB.',
    ],
    evaluationFocus: [
      {
        criterion: 'Template Composability',
        description: 'Clean modular composition across languages, CI pipelines, and deployment targets.',
      },
      {
        criterion: 'Day-2 Maintainability',
        description: 'Clear upgrade paths after initial repository scaffolding.',
      },
    ],
  },
];

export const DEFAULT_CHALLENGE_ID = 'coding-task-factory';
