import { describe, it, expect, vi, beforeEach } from 'vitest';
import { exportSQL } from '../export-sql-script';
import { DatabaseType } from '@/lib/domain/database-type';
import type { Diagram } from '@/lib/domain/diagram';

vi.mock('@/lib/env', () => ({
    OPENAI_API_KEY: 'test-key',
    OPENAI_API_ENDPOINT: undefined,
    LLM_MODEL_NAME: undefined,
}));

const openaiModel = vi.fn((modelName: string) => ({ modelName }));

vi.mock('@ai-sdk/openai', () => ({
    createOpenAI: vi.fn(() => openaiModel),
}));

vi.mock('ai', () => ({
    generateText: vi.fn(async () => ({ text: 'CREATE TABLE users ();' })),
    streamText: vi.fn(),
}));

describe('exportSQL LLM model', () => {
    beforeEach(() => {
        openaiModel.mockClear();
        localStorage.clear();
    });

    it('falls back to a supported OpenAI model when LLM_MODEL_NAME is not set', async () => {
        const diagram = {
            id: 'diagram-1',
            name: 'diagram',
            databaseType: DatabaseType.GENERIC,
            tables: [],
            relationships: [],
            createdAt: new Date(),
            updatedAt: new Date(),
        } as Diagram;

        const result = await exportSQL(diagram, DatabaseType.POSTGRESQL);

        expect(result).toBe('CREATE TABLE users ();');
        expect(openaiModel).toHaveBeenCalledWith('gpt-6-luna');
    });
});
