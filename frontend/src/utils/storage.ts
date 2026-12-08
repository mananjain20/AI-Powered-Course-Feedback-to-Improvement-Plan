import {
  SUPPORTED_SUBJECTS,
  type CourseAnalysis,
  type FacultyReviewStatus,
  type NewAnalysisInput,
  type SupportedSubject,
} from '../types/analysis';

const STORAGE_KEY = 'coursepulse_analyses_v1';
const ACTIVE_ANALYSIS_KEY = 'coursepulse_active_analysis_id_v1';

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function loadAnalyses(): CourseAnalysis[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as CourseAnalysis[]).filter((item) =>
      SUPPORTED_SUBJECTS.includes(item.subject as SupportedSubject)
    );
  } catch {
    return [];
  }
}

export function saveAnalyses(analyses: CourseAnalysis[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(analyses));
  } catch (err) {
    console.error('Failed to persist analyses to localStorage:', err);
  }
}

export function loadActiveAnalysisId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_ANALYSIS_KEY);
  } catch {
    return null;
  }
}

export function saveActiveAnalysisId(id: string | null): void {
  try {
    if (id === null) {
      localStorage.removeItem(ACTIVE_ANALYSIS_KEY);
    } else {
      localStorage.setItem(ACTIVE_ANALYSIS_KEY, id);
    }
  } catch (err) {
    console.error('Failed to persist active analysis ID:', err);
  }
}

export function createPendingAnalysis(input: NewAnalysisInput): CourseAnalysis {
  const now = new Date().toISOString();
  return {
    id: generateId('analysis'),
    subject: input.subject,
    learningOutcomes: input.learningOutcomes,
    selectedComponents: input.selectedComponents,
    feedbackComments: input.feedbackComments,
    status: 'awaiting_ai',
    createdAt: now,
    updatedAt: now,
    themes: [],
    contradictoryFeedback: [],
    minorityConcerns: [],
    componentMappings: [],
    improvementActions: [],
  };
}

export function updateActionReviewStatus(
  analyses: CourseAnalysis[],
  analysisId: string,
  actionId: string,
  reviewStatus: FacultyReviewStatus,
  facultyNotes?: string
): CourseAnalysis[] {
  const now = new Date().toISOString();
  return analyses.map((analysis) => {
    if (analysis.id !== analysisId) return analysis;
    return {
      ...analysis,
      updatedAt: now,
      improvementActions: analysis.improvementActions.map((action) =>
        action.id === actionId
          ? {
              ...action,
              reviewStatus,
              facultyNotes: facultyNotes ?? action.facultyNotes,
              updatedAt: now,
            }
          : action
      ),
    };
  });
}

export function clearAllAnalysesStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(ACTIVE_ANALYSIS_KEY);
  } catch (err) {
    console.error('Failed to clear analysis history:', err);
  }
}
