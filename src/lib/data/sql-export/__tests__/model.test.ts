import { describe, expect, it } from 'vitest';
import {
    DEFAULT_LLM_MODEL_NAME,
    resolveLLMModelName,
} from '../model';

describe('resolveLLMModelName', () => {
    it('uses the current default when no model is configured', () => {
        expect(resolveLLMModelName()).toBe(DEFAULT_LLM_MODEL_NAME);
        expect(DEFAULT_LLM_MODEL_NAME).toBe('gpt-6-luna');
    });

    it('preserves an explicit model override', () => {
        expect(resolveLLMModelName('custom-model')).toBe('custom-model');
    });
});
