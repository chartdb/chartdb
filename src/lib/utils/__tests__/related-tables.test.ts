import { describe, expect, it } from 'vitest';
import { findRelatedTables } from '../related-tables';
import type { DBRelationship } from '../../domain';

const relationship = (
    sourceTableId: string,
    targetTableId: string
): DBRelationship => ({
    id: `${sourceTableId}-${targetTableId}`,
    name: `${sourceTableId}_${targetTableId}`,
    sourceTableId,
    targetTableId,
    sourceFieldId: `${sourceTableId}.id`,
    targetFieldId: `${targetTableId}.fk`,
    sourceCardinality: 'one',
    targetCardinality: 'many',
    createdAt: 0,
});

describe('findRelatedTables', () => {
    const relationships = [
        relationship('company', 'canteen'),
        relationship('canteen', 'carte_day'),
        relationship('canteen', 'carte_slot'),
        relationship('carte_slot', 'order_slot'),
        relationship('user', 'order_slot'),
    ];

    it('returns the direct neighbours split by relationship side', () => {
        expect(findRelatedTables(['canteen'], relationships)).toEqual({
            sourceTableIds: ['company'],
            targetTableIds: ['carte_day', 'carte_slot'],
        });
    });

    it('does not follow relationships transitively', () => {
        const { sourceTableIds, targetTableIds } = findRelatedTables(
            ['canteen'],
            relationships
        );
        expect([...sourceTableIds, ...targetTableIds]).not.toContain(
            'order_slot'
        );
    });

    it('combines neighbours of several tables and excludes the tables themselves', () => {
        expect(
            findRelatedTables(['canteen', 'carte_slot'], relationships)
        ).toEqual({
            sourceTableIds: ['company'],
            targetTableIds: ['carte_day', 'order_slot'],
        });
    });

    it('reports a table linked on both sides once, on the target side', () => {
        const both = [
            relationship('a', 'b'),
            relationship('b', 'a'),
            relationship('c', 'a'),
        ];
        expect(findRelatedTables(['a'], both)).toEqual({
            sourceTableIds: ['c'],
            targetTableIds: ['b'],
        });
    });

    it('ignores self references and unrelated tables', () => {
        expect(
            findRelatedTables(
                ['a'],
                [relationship('a', 'a'), relationship('x', 'y')]
            )
        ).toEqual({ sourceTableIds: [], targetTableIds: [] });
    });

    it('returns nothing for a table without relationships', () => {
        expect(findRelatedTables(['lonely'], relationships)).toEqual({
            sourceTableIds: [],
            targetTableIds: [],
        });
    });
});
