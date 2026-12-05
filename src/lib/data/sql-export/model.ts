export const DEFAULT_LLM_MODEL_NAME = 'gpt-6-luna';

export const resolveLLMModelName = (modelName?: string): string =>
    modelName ?? DEFAULT_LLM_MODEL_NAME;
