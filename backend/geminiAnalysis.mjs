import { GoogleGenAI, Type } from '@google/genai';
import { validateAndNormalizeAiResult } from './validateAnalysis.mjs';

const DEFAULT_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    themes: {
      type: Type.ARRAY,
      description: 'Feedback themes grouped from the submitted comments.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: { type: Type.STRING },
          count: {
            type: Type.INTEGER,
            description: 'Exact number of submitted comments supporting this theme.',
          },
          directComments: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Verbatim quotes from the submitted student comments.',
          },
          aiInterpretation: {
            type: Type.STRING,
            description: 'Objective AI synthesis separated from the verbatim comments.',
          },
          supportingExcerpts: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          mappedComponents: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Only components supported by evidence in the comments.',
          },
        },
        required: [
          'id',
          'title',
          'count',
          'directComments',
          'aiInterpretation',
          'supportingExcerpts',
          'mappedComponents',
        ],
      },
    },
    contradictoryFeedback: {
      type: Type.ARRAY,
      description: 'Topics where submitted student comments express opposing perspectives.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          topic: { type: Type.STRING },
          perspectiveA: { type: Type.STRING },
          perspectiveB: { type: Type.STRING },
          excerpts: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: ['id', 'topic', 'perspectiveA', 'perspectiveB', 'excerpts'],
      },
    },
    minorityConcerns: {
      type: Type.ARRAY,
      description: 'Low-frequency but important issues raised in the feedback.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          concern: { type: Type.STRING },
          rationaleForImportance: { type: Type.STRING },
          supportingExcerpts: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          relatedComponent: { type: Type.STRING },
        },
        required: [
          'id',
          'concern',
          'rationaleForImportance',
          'supportingExcerpts',
        ],
      },
    },
    componentMappings: {
      type: Type.ARRAY,
      description: 'Evidence-based mappings to course components.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          component: { type: Type.STRING },
          evidenceSummary: { type: Type.STRING },
          supportingExcerpts: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          linkedThemeIds: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
        },
        required: [
          'id',
          'component',
          'evidenceSummary',
          'supportingExcerpts',
          'linkedThemeIds',
        ],
      },
    },
    improvementActions: {
      type: Type.ARRAY,
      description: 'Possible improvement actions for faculty review.',
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          identifiedConcern: { type: Type.STRING },
          supportingEvidence: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
          },
          relatedComponent: { type: Type.STRING },
          suggestedImprovement: { type: Type.STRING },
        },
        required: [
          'id',
          'identifiedConcern',
          'supportingEvidence',
          'relatedComponent',
          'suggestedImprovement',
        ],
      },
    },
  },
  required: [
    'themes',
    'contradictoryFeedback',
    'minorityConcerns',
    'componentMappings',
    'improvementActions',
  ],
};

function buildPrompt({
  subject,
  learningOutcomes,
  selectedComponents,
  feedbackComments,
}) {
  const formattedCLOs = learningOutcomes
    .map((clo, i) => `${i + 1}. ${clo}`)
    .join('\n');

  const formattedComponents =
    selectedComponents && selectedComponents.length > 0
      ? selectedComponents.join(', ')
      : 'None specified';

  const formattedComments = feedbackComments
    .map((c, i) => {
      const tag = c.componentTag ? ` [Tagged Component: ${c.componentTag}]` : '';
      return `Comment #${i + 1}${tag}: "${c.text}"`;
    })
    .join('\n');

  return `You are an academic course evaluation assistant helping college faculty analyze anonymized student feedback for "${subject}".

STRICT EVIDENCE & GROUNDING RULES:
1. Analyze ONLY the submitted anonymized student feedback below, in the context of the Course Learning Outcomes and Course Components.
2. NEVER invent feedback comments, excerpts, counts, course outcomes, or evidence. Every quote in directComments, supportingExcerpts, excerpts, and supportingEvidence MUST be a verbatim substring or exact quote from the submitted comments.
3. Keep directComments strictly separate from aiInterpretation.
4. Map suggestions and themes to course components ONLY where the submitted feedback provides clear supporting evidence. If no evidence supports a component link, do not force a mapping (or use "General / Course-Wide" only when clearly warranted by general comments).
5. Treat comment frequency as one signal, NOT the only measure of importance. Explicitly identify low-frequency high-impact issues in minorityConcerns and opposing viewpoints in contradictoryFeedback (if none exist in the data, return an empty array for that field rather than inventing them).
6. Propose practical, evidence-backed improvementActions for faculty review.

Subject: ${subject}

Course Learning Outcomes:
${formattedCLOs}

Optional Course Components:
${formattedComponents}

Submitted Anonymized Student Feedback (${feedbackComments.length} total):
${formattedComments}`;
}

export async function runGeminiCourseAnalysis(payload) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    const err = new Error(
      'GEMINI_API_KEY is not configured on the backend server.'
    );
    err.statusCode = 503;
    throw err;
  }

  const ai = new GoogleGenAI({ apiKey });

  let response;
  const maxAttempts = 2;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      response = await ai.models.generateContent({
        model: DEFAULT_MODEL,
        contents: buildPrompt(payload),
        config: {
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          temperature: 0.2,
        },
      });
      break;
    } catch (apiErr) {
      const statusCode =
        typeof apiErr?.status === 'number' ? apiErr.status : 502;
      const isTransient = statusCode === 503 || statusCode === 429;
      if (isTransient && attempt < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        continue;
      }

      let readableMessage =
        apiErr instanceof Error ? apiErr.message : 'Gemini API request failed.';
      try {
        const parsedErr = JSON.parse(readableMessage);
        if (parsedErr?.error?.message) {
          readableMessage = parsedErr.error.message;
        }
      } catch {
        // Keep original message if not JSON
      }
      const err = new Error(readableMessage);
      err.statusCode = statusCode;
      throw err;
    }
  }

  if (!response.text) {
    throw new Error('Gemini returned an empty response.');
  }

  let parsed;
  try {
    parsed = JSON.parse(response.text);
  } catch {
    throw new Error('Gemini returned invalid JSON output.');
  }

  return validateAndNormalizeAiResult(parsed);
}
