import type { Cardinality, DBRelationship } from '@/lib/domain/db-relationship';
import { type TableNodeType } from './table-node/table-node';
import { addEdge, createGraph, removeEdge, type Graph } from '@/lib/graph';
import {
    getTableDimensions,
    calcTableHeight,
    calcTableHeightWithCounts,
    type DBTable,
    MIN_TABLE_SIZE,
} from '@/lib/domain/db-table';

export { calcTableHeight, getTableDimensions };

export const getCardinalityMarkerId = ({
    cardinality,
    selected,
    side,
}: {
    cardinality: Cardinality;
    selected: boolean;
    side: 'left' | 'right';
}) =>
    `cardinality_${selected ? 'selected' : 'not_selected'}_${cardinality}_${side}`;

const calcRect = (
    { node, table }: ExactlyOne<{ table: DBTable; node: TableNodeType }>,
    relationships?: DBRelationship[],
    forkRelationships = false
) => {
    const id = node?.id ?? table?.id ?? '';
    const x = node?.position.x ?? table?.x ?? 0;
    const y = node?.position.y ?? table?.y ?? 0;
    const width =
        node?.measured?.width ??
        node?.data.table.width ??
        table?.width ??
        MIN_TABLE_SIZE;
    const height = node
        ? (node?.measured?.height ??
          calcTableHeightWithCounts(
              node.data.table,
              node.data.fieldConnectionCounts ?? node.data.targetEdgeCounts,
              undefined,
              forkRelationships
          ))
        : calcTableHeight(table, relationships, forkRelationships);

    return {
        id,
        left: x,
        right: x + width,
        top: y,
        bottom: y + height,
    };
};

export const findTableOverlapping = (
    {
        node,
        table,
    }: ExactlyOne<{
        node: TableNodeType;
        table: DBTable;
    }>,
    {
        nodes,
        tables,
    }: ExactlyOne<{
        nodes: TableNodeType[];
        tables: DBTable[];
    }>,
    graph: Graph<string>,
    relationships?: DBRelationship[],
    forkRelationships = false
): Graph<string> => {
    const id = node?.id ?? table?.id ?? '';
    const tableRect = calcRect(
        node ? { node } : { table },
        relationships,
        forkRelationships
    );

    for (const otherTable of nodes ?? tables ?? []) {
        if (id === otherTable.id) {
            continue;
        }

        const isNode = !!nodes;

        const otherTableRect = isNode
            ? calcRect(
                  { node: otherTable as TableNodeType },
                  relationships,
                  forkRelationships
              )
            : calcRect(
                  { table: otherTable as DBTable },
                  relationships,
                  forkRelationships
              );

        if (
            tableRect.left < otherTableRect.right &&
            tableRect.right > otherTableRect.left &&
            tableRect.top < otherTableRect.bottom &&
            tableRect.bottom > otherTableRect.top
        ) {
            graph = addEdge(graph, id, otherTable.id);
        } else {
            graph = removeEdge(graph, id, otherTable.id);
        }
    }

    return graph;
};

export const findOverlappingTables = ({
    tables,
    nodes,
    relationships,
    forkRelationships = false,
}: ExactlyOne<{
    nodes: TableNodeType[];
    tables: DBTable[];
}> & {
    relationships?: DBRelationship[];
    forkRelationships?: boolean;
}): Graph<string> => {
    let graph = createGraph<string>();

    if (tables) {
        for (const table of tables) {
            graph = findTableOverlapping(
                { table },
                { tables },
                graph,
                relationships,
                forkRelationships
            );
        }
    } else {
        for (const node of nodes) {
            graph = findTableOverlapping(
                { node },
                { nodes },
                graph,
                relationships,
                forkRelationships
            );
        }
    }

    return graph;
};
