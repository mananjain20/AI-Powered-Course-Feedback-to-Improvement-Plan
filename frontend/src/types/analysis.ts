export type PageId =
  | 'dashboard'
  | 'create'
  | 'results'
  | 'plan'
  | 'history';

export type AnalysisStatus =
  | 'awaiting_ai'
  | 'processing'
  | 'completed'
  | 'failed';

export type FacultyReviewStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'needs_discussion';

export type SupportedSubject =
  | 'AI and Prompt Engineering'
  | 'DSA-II'
  | 'Machine Learning';

export const SUPPORTED_SUBJECTS: readonly SupportedSubject[] = [
  'AI and Prompt Engineering',
  'DSA-II',
  'Machine Learning',
] as const;

export const SUBJECT_SAMPLE_CLOS: Record<SupportedSubject, string[]> = {
  'AI and Prompt Engineering': [
    'CLO 1: Design, evaluate, and refine structured prompts for complex reasoning and synthesis tasks.',
    'CLO 2: Apply prompt engineering patterns such as few-shot, chain-of-thought, and role prompting to real-world workflows.',
    'CLO 3: Critically assess AI outputs for reliability, hallucination, bias, and evidence alignment.',
  ],
  'DSA-II': [
    'CLO 1: Implement and analyze balanced tree structures including AVL trees, Red-Black trees, and tries.',
    'CLO 2: Design graph algorithms for traversal, shortest paths, and minimum spanning trees.',
    'CLO 3: Evaluate algorithmic trade-offs using dynamic programming, greedy methods, and amortized analysis.',
  ],
  'Machine Learning': [
    'CLO 1: Formulate supervised and unsupervised learning tasks and select appropriate model architectures.',
    'CLO 2: Evaluate model generalization using cross-validation, regularization, and task-appropriate metrics.',
    'CLO 3: Analyze bias-variance trade-offs, feature engineering pipelines, and responsible ML practices.',
  ],
};

export interface FeedbackComment {
  id: string;
  text: string;
  componentTag?: string;
}

export interface IdentifiedTheme {
  id: string;
  title: string;
  count: number;
  directComments: string[];
  aiInterpretation: string;
  supportingExcerpts: string[];
  mappedComponents: string[];
}

export interface ContradictoryFeedbackItem {
  id: string;
  topic: string;
  perspectiveA: string;
  perspectiveB: string;
  excerpts: string[];
}

export interface MinorityConcernItem {
  id: string;
  concern: string;
  rationaleForImportance: string;
  supportingExcerpts: string[];
  relatedComponent?: string;
}

export interface ComponentMappingItem {
  id: string;
  component: string;
  evidenceSummary: string;
  supportingExcerpts: string[];
  linkedThemeIds: string[];
}

export interface ImprovementAction {
  id: string;
  identifiedConcern: string;
  supportingEvidence: string[];
  relatedComponent: string;
  suggestedImprovement: string;
  reviewStatus: FacultyReviewStatus;
  facultyNotes?: string;
  updatedAt?: string;
}

export interface AnalysisStageState {
  id: string;
  label: string;
  description: string;
  status: 'idle' | 'queued' | 'running' | 'completed' | 'error';
}

export interface CourseAnalysis {
  id: string;
  subject: SupportedSubject;
  learningOutcomes: string[];
  selectedComponents: string[];
  feedbackComments: FeedbackComment[];
  status: AnalysisStatus;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
  themes: IdentifiedTheme[];
  contradictoryFeedback: ContradictoryFeedbackItem[];
  minorityConcerns: MinorityConcernItem[];
  componentMappings: ComponentMappingItem[];
  improvementActions: ImprovementAction[];
}

export interface NewAnalysisInput {
  subject: SupportedSubject;
  learningOutcomes: string[];
  selectedComponents: string[];
  feedbackComments: FeedbackComment[];
}

export const DEFAULT_COURSE_COMPONENTS = [
  'Lectures',
  'Assignments',
  'Labs',
  'Assessments',
  'Course Materials',
  'Projects',
] as const;

export const AI_PIPELINE_STAGES: Omit<AnalysisStageState, 'status'>[] = [
  {
    id: 'ingest',
    label: '1. Feedback & Outcome Ingestion',
    description: 'Validate anonymized comments, course learning outcomes, and optional components.',
  },
  {
    id: 'themes',
    label: '2. Theme Grouping & Excerpt Extraction',
    description: 'Cluster feedback into themes while separating direct student comments from AI interpretation.',
  },
  {
    id: 'nuance',
    label: '3. Contradictory & Minority Concern Detection',
    description: 'Surface conflicting viewpoints and low-frequency high-impact concerns.',
  },
  {
    id: 'mapping',
    label: '4. Evidence-Based Component Mapping',
    description: 'Link themes to course components only where supporting feedback evidence exists.',
  },
  {
    id: 'actions',
    label: '5. Draft Improvement Actions',
    description: 'Propose reviewable improvement ideas for faculty evaluation (never auto-adopted).',
  },
];
