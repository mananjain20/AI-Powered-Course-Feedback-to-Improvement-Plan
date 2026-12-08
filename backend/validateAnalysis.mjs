export const SUPPORTED_SUBJECTS = [
  'AI and Prompt Engineering',
  'DSA-II',
  'Machine Learning',
];


export function validateAnalyzeRequest(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }

  const { subject, learningOutcomes, selectedComponents, feedbackComments } =
    body;

  if (!SUPPORTED_SUBJECTS.includes(subject)) {
    return {
      valid: false,
      error: `Unsupported subject. Must be one of: ${SUPPORTED_SUBJECTS.join(', ')}.`,
    };
  }

  if (
    !Array.isArray(learningOutcomes) ||
    learningOutcomes.length === 0 ||
    learningOutcomes.some((clo) => typeof clo !== 'string' || !clo.trim())
  ) {
    return {
      valid: false,
      error: 'At least one non-empty course learning outcome is required.',
    };
  }

  if (
    selectedComponents !== undefined &&
    (!Array.isArray(selectedComponents) ||
      selectedComponents.some((c) => typeof c !== 'string'))
  ) {
    return {
      valid: false,
      error: 'selectedComponents must be an array of strings.',
    };
  }

  if (
    !Array.isArray(feedbackComments) ||
    feedbackComments.length === 0 ||
    feedbackComments.some(
      (c) => !c || typeof c.text !== 'string' || !c.text.trim()
    )
  ) {
    return {
      valid: false,
      error: 'At least one non-empty anonymized feedback comment is required.',
    };
  }

  return { valid: true };
}

function isStringArray(val) {
  return Array.isArray(val) && val.every((item) => typeof item === 'string');
}


export function validateAndNormalizeAiResult(raw) {
  if (!raw || typeof raw !== 'object') {
    throw new Error('AI response was not a valid JSON object.');
  }

  const requiredArrays = [
    'themes',
    'contradictoryFeedback',
    'minorityConcerns',
    'componentMappings',
    'improvementActions',
  ];

  for (const key of requiredArrays) {
    if (!Array.isArray(raw[key])) {
      throw new Error(`AI response is missing required array field "${key}".`);
    }
  }

  if (raw.themes.length === 0) {
    throw new Error(
      'AI response returned zero identified themes for the submitted feedback.'
    );
  }

  const themes = raw.themes.map((t, idx) => {
    if (
      !t ||
      typeof t.title !== 'string' ||
      !t.title.trim() ||
      typeof t.count !== 'number' ||
      !Number.isFinite(t.count) ||
      t.count < 1 ||
      !isStringArray(t.directComments) ||
      typeof t.aiInterpretation !== 'string' ||
      !t.aiInterpretation.trim() ||
      !isStringArray(t.supportingExcerpts) ||
      !isStringArray(t.mappedComponents)
    ) {
      throw new Error(`Invalid theme structure at index ${idx}.`);
    }
    return {
      id: typeof t.id === 'string' && t.id.trim() ? t.id.trim() : `theme_${idx + 1}`,
      title: t.title.trim(),
      count: Math.round(t.count),
      directComments: t.directComments.map((s) => s.trim()).filter(Boolean),
      aiInterpretation: t.aiInterpretation.trim(),
      supportingExcerpts: t.supportingExcerpts
        .map((s) => s.trim())
        .filter(Boolean),
      mappedComponents: t.mappedComponents.map((s) => s.trim()).filter(Boolean),
    };
  });

  const contradictoryFeedback = raw.contradictoryFeedback.map((item, idx) => {
    if (
      !item ||
      typeof item.topic !== 'string' ||
      !item.topic.trim() ||
      typeof item.perspectiveA !== 'string' ||
      !item.perspectiveA.trim() ||
      typeof item.perspectiveB !== 'string' ||
      !item.perspectiveB.trim() ||
      !isStringArray(item.excerpts)
    ) {
      throw new Error(
        `Invalid contradictoryFeedback structure at index ${idx}.`
      );
    }
    return {
      id:
        typeof item.id === 'string' && item.id.trim()
          ? item.id.trim()
          : `contra_${idx + 1}`,
      topic: item.topic.trim(),
      perspectiveA: item.perspectiveA.trim(),
      perspectiveB: item.perspectiveB.trim(),
      excerpts: item.excerpts.map((s) => s.trim()).filter(Boolean),
    };
  });

  const minorityConcerns = raw.minorityConcerns.map((item, idx) => {
    if (
      !item ||
      typeof item.concern !== 'string' ||
      !item.concern.trim() ||
      typeof item.rationaleForImportance !== 'string' ||
      !item.rationaleForImportance.trim() ||
      !isStringArray(item.supportingExcerpts)
    ) {
      throw new Error(`Invalid minorityConcerns structure at index ${idx}.`);
    }
    return {
      id:
        typeof item.id === 'string' && item.id.trim()
          ? item.id.trim()
          : `minority_${idx + 1}`,
      concern: item.concern.trim(),
      rationaleForImportance: item.rationaleForImportance.trim(),
      supportingExcerpts: item.supportingExcerpts
        .map((s) => s.trim())
        .filter(Boolean),
      relatedComponent:
        typeof item.relatedComponent === 'string' &&
        item.relatedComponent.trim()
          ? item.relatedComponent.trim()
          : undefined,
    };
  });

  const componentMappings = raw.componentMappings.map((item, idx) => {
    if (
      !item ||
      typeof item.component !== 'string' ||
      !item.component.trim() ||
      typeof item.evidenceSummary !== 'string' ||
      !item.evidenceSummary.trim() ||
      !isStringArray(item.supportingExcerpts) ||
      !isStringArray(item.linkedThemeIds)
    ) {
      throw new Error(`Invalid componentMappings structure at index ${idx}.`);
    }
    return {
      id:
        typeof item.id === 'string' && item.id.trim()
          ? item.id.trim()
          : `mapping_${idx + 1}`,
      component: item.component.trim(),
      evidenceSummary: item.evidenceSummary.trim(),
      supportingExcerpts: item.supportingExcerpts
        .map((s) => s.trim())
        .filter(Boolean),
      linkedThemeIds: item.linkedThemeIds.map((s) => s.trim()).filter(Boolean),
    };
  });

  const improvementActions = raw.improvementActions.map((item, idx) => {
    if (
      !item ||
      typeof item.identifiedConcern !== 'string' ||
      !item.identifiedConcern.trim() ||
      !isStringArray(item.supportingEvidence) ||
      item.supportingEvidence.length === 0 ||
      typeof item.relatedComponent !== 'string' ||
      !item.relatedComponent.trim() ||
      typeof item.suggestedImprovement !== 'string' ||
      !item.suggestedImprovement.trim()
    ) {
      throw new Error(`Invalid improvementActions structure at index ${idx}.`);
    }
    return {
      id:
        typeof item.id === 'string' && item.id.trim()
          ? item.id.trim()
          : `action_${idx + 1}`,
      identifiedConcern: item.identifiedConcern.trim(),
      supportingEvidence: item.supportingEvidence
        .map((s) => s.trim())
        .filter(Boolean),
      relatedComponent: item.relatedComponent.trim(),
      suggestedImprovement: item.suggestedImprovement.trim(),
      // Enforce faculty review governance: AI suggestions are NEVER auto-accepted
      reviewStatus: 'pending',
    };
  });

  return {
    themes,
    contradictoryFeedback,
    minorityConcerns,
    componentMappings,
    improvementActions,
  };
}
