import type { DBRelationship } from '../domain/db-relationship';

export interface RelatedTables {
    // Tables on the source side of a relationship with one of the given tables.
    sourceTableIds: string[];
    // Tables on the target side of a relationship with one of the given tables.
    targetTableIds: string[];
}

/**
 * Finds the tables directly linked to any of the given tables by a relationship.
 * The given tables themselves are never returned. A table linked on both sides
 * is reported once, on the target side.
 */
export const findRelatedTables = (
    tableIds: string[],
    relationships: DBRelationship[]
): RelatedTables => {
    const selected = new Set(tableIds);
    const sources = new Set<string>();
    const targets = new Set<string>();

    for (const relationship of relationships) {
        const { sourceTableId, targetTableId } = relationship;
        if (selected.has(sourceTableId) && !selected.has(targetTableId)) {
            targets.add(targetTableId);
        } else if (
            selected.has(targetTableId) &&
            !selected.has(sourceTableId)
        ) {
            sources.add(sourceTableId);
        }
    }

    targets.forEach((id) => sources.delete(id));

    return {
        sourceTableIds: [...sources],
        targetTableIds: [...targets],
    };
};
