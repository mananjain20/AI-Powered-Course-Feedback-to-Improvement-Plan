import type {
  CourseAnalysis,
  AnalysisStageState,
  NewAnalysisInput,
  IdentifiedTheme,
  ContradictoryFeedbackItem,
  MinorityConcernItem,
  ComponentMappingItem,
  ImprovementAction,
} from '../types/analysis';
import { AI_PIPELINE_STAGES } from '../types/analysis';

export interface AnalysisResultPayload {
  themes: IdentifiedTheme[];
  contradictoryFeedback: ContradictoryFeedbackItem[];
  minorityConcerns: MinorityConcernItem[];
  componentMappings: ComponentMappingItem[];
  improvementActions: ImprovementAction[];
}

function validateClientPayload(data: unknown): AnalysisResultPayload {
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid response format received from analysis server.');
  }
  const obj = data as Record<string, unknown>;
  const requiredArrays = [
    'themes',
    'contradictoryFeedback',
    'minorityConcerns',
    'componentMappings',
    'improvementActions',
  ];
  for (const key of requiredArrays) {
    if (!Array.isArray(obj[key])) {
      throw new Error(`Incomplete analysis response: missing "${key}".`);
    }
  }
  if ((obj.themes as unknown[]).length === 0) {
    throw new Error('Analysis returned no themes for the submitted feedback.');
  }

  return {
    themes: obj.themes as IdentifiedTheme[],
    contradictoryFeedback:
      obj.contradictoryFeedback as ContradictoryFeedbackItem[],
    minorityConcerns: obj.minorityConcerns as MinorityConcernItem[],
    componentMappings: obj.componentMappings as ComponentMappingItem[],
    improvementActions: (obj.improvementActions as ImprovementAction[]).map(
      (action) => ({
        ...action,
        // Never auto-accept AI suggestions
        reviewStatus: 'pending',
      })
    ),
  };
}

export async function analyzeCourseFeedback(
  input: NewAnalysisInput
): Promise<AnalysisResultPayload> {
  let response: Response;
  try {
    response = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    });
  } catch {
    throw new Error(
      'Unable to reach the backend analysis server. Please ensure the Express server is running on port 3001.'
    );
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    if (response.status >= 500) {
      throw new Error(
        `Unable to reach the backend analysis server (HTTP ${response.status}). Please ensure the Express server is running on port 3001.`
      );
    }
    throw new Error(
      `Analysis server returned an unreadable response (HTTP ${response.status}).`
    );
  }

  if (!response.ok) {
    const serverError =
      body &&
      typeof body === 'object' &&
      'error' in body &&
      typeof (body as { error: unknown }).error === 'string'
        ? (body as { error: string }).error
        : `Analysis request failed (HTTP ${response.status}).`;
    throw new Error(serverError);
  }

  return validateClientPayload(body);
}

export function getPipelineStagesForAnalysis(
  analysis: CourseAnalysis | null
): AnalysisStageState[] {
  return AI_PIPELINE_STAGES.map((stage, index) => {
    if (!analysis) {
      return { ...stage, status: 'idle' };
    }
    if (analysis.status === 'completed') {
      return { ...stage, status: 'completed' };
    }
    if (analysis.status === 'processing') {
      if (index === 0) return { ...stage, status: 'completed' };
      if (index === 1) return { ...stage, status: 'running' };
      return { ...stage, status: 'queued' };
    }
    if (analysis.status === 'failed') {
      if (index === 0) return { ...stage, status: 'completed' };
      if (index === 1) return { ...stage, status: 'error' };
      return { ...stage, status: 'idle' };
    }
    return { ...stage, status: 'queued' };
  });
}
