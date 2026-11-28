export type ActiveView = 'submit' | 'brief' | 'submissions' | 'guidelines';

export interface ChallengeOption {
  id: string;
  title: string;
  track: string;
  deadlineLabel: string;
  summary: string;
  problemStatement: string;
  deliverables: string[];
  evaluationFocus: {
    criterion: string;
    description: string;
  }[];
}

export interface UploadedDeck {
  name: string;
  sizeBytes: number;
  type: string;
  objectUrl: string;
  lastModified: number;
}

export interface SubmissionFormState {
  challengeId: string;
  prototypeBrief: string;
  technologyStack: string;
  githubRepoUrl: string;
  demoVideoUrl: string;
  deck: UploadedDeck | null;
  notes: string;
}

export type SubmissionReviewStatus = 'pending' | 'reviewed';

export interface SubmittedEntry {
  id: string;
  submittedAt: string;
  challengeId: string;
  challengeTitle: string;
  prototypeBrief: string;
  technologyStack: string;
  githubRepoUrl: string;
  demoVideoUrl: string;
  deckName: string;
  deckSizeBytes: number;
  notes: string;
  status: SubmissionReviewStatus;
}

export type FormFieldKey =
  | 'challengeId'
  | 'prototypeBrief'
  | 'technologyStack'
  | 'githubRepoUrl'
  | 'demoVideoUrl'
  | 'deck'
  | 'notes';

export type ValidationErrors = Partial<Record<FormFieldKey, string>>;
