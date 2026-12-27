import React, { useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import type { Edge, EdgeProps, InternalNode } from '@xyflow/react';
import { Position, useReactFlow } from '@xyflow/react';
import type { DBRelationship, Cardinality } from '@/lib/domain/db-relationship';
import {
    LEFT_HANDLE_ID_PREFIX,
    RIGHT_HANDLE_ID_PREFIX,
    TARGET_ID_PREFIX,
} from '../table-node/table-node-field';
import { TABLE_FIELD_HEIGHT, TABLE_HEADER_HEIGHT } from '@/lib/domain/db-table';
import { useChartDB } from '@/hooks/use-chartdb';
import { cn } from '@/lib/utils';
import { getCardinalityMarkerId } from '../canvas-utils';
import { useDiff } from '@/context/diff-context/use-diff';
import { useLocalConfig } from '@/hooks/use-local-config';
import { useCanvas } from '@/hooks/use-canvas';
import { EditRelationshipPopover } from './edit-relationship-popover';
import { EllipsisIcon } from 'lucide-react';
import {
    getEdgeSideGeometry,
    getRelationshipEdgePath,
    type EdgeSide,
} from './relationship-edge-utils';

const getNodeHandlePoint = (
    node: InternalNode | undefined,
    handleType: 'source' | 'target',
    handleId?: string
): { x: number; y: number } | null => {
    if (!node) {
        return null;
    }

    const handles = node.internals.handleBounds?.[handleType];
    if (!handles || handles.length === 0) {
        return null;
    }

    const handle = handleId
        ? handles.find((candidate) => candidate.id === handleId)
        : handles[0];

    if (!handle) {
        return null;
    }

    const x = node.internals.positionAbsolute.x + handle.x;
    const y = node.internals.positionAbsolute.y + handle.y;
    const width = handle.width ?? 1;
    const height = handle.height ?? 1;

    switch (handle.position) {
        case Position.Left:
            return { x, y: y + height / 2 };
        case Position.Right:
            return { x: x + width, y: y + height / 2 };
        case Position.Top:
            return { x: x + width / 2, y };
        case Position.Bottom:
            return { x: x + width / 2, y: y + height };
        default:
            return { x, y: y + height / 2 };
    }
};

export type RelationshipEdgeType = Edge<
    {
        relationship: DBRelationship;
        highlighted?: boolean;
    },
    'relationship-edge'
>;

export const RelationshipEdge: React.FC<EdgeProps<RelationshipEdgeType>> =
    React.memo(
        ({
            id,
            sourceX,
            sourceY,
            targetX,
            targetY,
            source,
            target,
            selected,
            data,
        }) => {
            const { getInternalNode, getEdge } = useReactFlow();
            const { checkIfRelationshipRemoved, checkIfNewRelationship } =
                useDiff();
            const { showCardinality, forkRelationships } = useLocalConfig();

            const {
                relationships,
                tables,
                updateRelationship,
                removeRelationship,
            } = useChartDB();
            const {
                editRelationshipPopover,
                openRelationshipPopover,
                closeRelationshipPopover,
            } = useCanvas();

            const relationship = data?.relationship;

            const isPopoverOpen = useMemo(
                () => editRelationshipPopover?.relationshipId === id,
                [editRelationshipPopover, id]
            );

            const handleEdgeClick = useCallback(
                (e: React.MouseEvent) => {
                    if (e.detail === 2) {
                        // Double click - open popover
                        openRelationshipPopover({
                            relationshipId: id,
                            position: { x: e.clientX, y: e.clientY },
                        });
                    }
                    // Single click just selects the edge, doesn't open popover
                },
                [openRelationshipPopover, id]
            );

            const handleContextMenu = useCallback(
                (e: React.MouseEvent) => {
                    e.preventDefault();
                    e.stopPropagation();
                    openRelationshipPopover({
                        relationshipId: id,
                        position: { x: e.clientX, y: e.clientY },
                    });
                },
                [id, openRelationshipPopover]
            );

            const handleIndicatorClick = useCallback(
                (e: React.MouseEvent) => {
                    e.stopPropagation();
                    openRelationshipPopover({
                        relationshipId: id,
                        position: { x: e.clientX, y: e.clientY },
                    });
                },
                [id, openRelationshipPopover]
            );

            const handleSwitchTables = useCallback(async () => {
                if (!relationship) return;

                const sameCardinality =
                    relationship.sourceCardinality ===
                    relationship.targetCardinality;

                if (sameCardinality) {
                    // Equal cardinalities: swap everything (tables, fields, schemas, cardinalities)
                    await updateRelationship(
                        id,
                        {
                            sourceSchema: relationship.targetSchema,
                            targetSchema: relationship.sourceSchema,
                            sourceTableId: relationship.targetTableId,
                            targetTableId: relationship.sourceTableId,
                            sourceFieldId: relationship.targetFieldId,
                            targetFieldId: relationship.sourceFieldId,
                            sourceCardinality: relationship.targetCardinality,
                            targetCardinality: relationship.sourceCardinality,
                        },
                        { updateHistory: true }
                    );
                } else if (relationship.sourceCardinality === 'many') {
                    // many:one → one:many (swap cardinalities so "many" moves to target)
                    await updateRelationship(
                        id,
                        {
                            sourceCardinality: 'one',
                            targetCardinality: 'many',
                        },
                        { updateHistory: true }
                    );
                } else {
                    // one:many → swap tables/fields/schemas (keeps one:many with different tables)
                    await updateRelationship(
                        id,
                        {
                            sourceSchema: relationship.targetSchema,
                            targetSchema: relationship.sourceSchema,
                            sourceTableId: relationship.targetTableId,
                            targetTableId: relationship.sourceTableId,
                            sourceFieldId: relationship.targetFieldId,
                            targetFieldId: relationship.sourceFieldId,
                        },
                        { updateHistory: true }
                    );
                }

                closeRelationshipPopover();
            }, [
                id,
                relationship,
                updateRelationship,
                closeRelationshipPopover,
            ]);

            const handleCardinalityChange = useCallback(
                async (
                    newSourceCardinality: Cardinality,
                    newTargetCardinality: Cardinality
                ) => {
                    if (!relationship) return;

                    // Ensure "many" is always on target side when cardinalities differ
                    // If trying to set many:one (N:1), swap tables and set one:many
                    if (
                        newSourceCardinality === 'many' &&
                        newTargetCardinality === 'one'
                    ) {
                        await updateRelationship(
                            id,
                            {
                                // Swap tables/fields/schemas
                                sourceSchema: relationship.targetSchema,
                                targetSchema: relationship.sourceSchema,
                                sourceTableId: relationship.targetTableId,
                                targetTableId: relationship.sourceTableId,
                                sourceFieldId: relationship.targetFieldId,
                                targetFieldId: relationship.sourceFieldId,
                                // Set one:many (many on target)
                                sourceCardinality: 'one',
                                targetCardinality: 'many',
                            },
                            { updateHistory: true }
                        );
                    } else {
                        await updateRelationship(
                            id,
                            {
                                sourceCardinality: newSourceCardinality,
                                targetCardinality: newTargetCardinality,
                            },
                            { updateHistory: true }
                        );
                    }
                    closeRelationshipPopover();
                },
                [id, relationship, updateRelationship, closeRelationshipPopover]
            );

            const handleDelete = useCallback(() => {
                removeRelationship(id, { updateHistory: true });
                closeRelationshipPopover();
            }, [id, removeRelationship, closeRelationshipPopover]);

            const edgeNumber = useMemo(() => {
                let index = 0;
                for (const rel of relationships) {
                    if (
                        (rel.targetTableId === target &&
                            rel.sourceTableId === source) ||
                        (rel.targetTableId === source &&
                            rel.sourceTableId === target)
                    ) {
                        if (rel.id === id) return index;
                        index++;
                    }
                }
                return -1;
            }, [relationships, id, source, target]);

            const sourceNode = useMemo(
                () => getInternalNode(source),
                [getInternalNode, source]
            );
            const targetNode = useMemo(
                () => getInternalNode(target),
                [getInternalNode, target]
            );
            const edge = useMemo(() => getEdge(id), [getEdge, id]);

            const sourceHandle: 'left' | 'right' = useMemo(
                () =>
                    edge?.sourceHandle?.startsWith?.(RIGHT_HANDLE_ID_PREFIX)
                        ? 'right'
                        : 'left',
                [edge?.sourceHandle]
            );

            const sourceWidth = sourceNode?.measured.width ?? 0;
            const targetWidth = targetNode?.measured.width ?? 0;

            const {
                sourceSide,
                targetSide,
                sourceLeftX,
                sourceRightX,
                targetLeftX,
                targetRightX,
            } = useMemo(
                () =>
                    getEdgeSideGeometry({
                        sourceX,
                        targetX,
                        sourceWidth,
                        targetWidth,
                        sourceHandle,
                    }),
                [sourceX, targetX, sourceWidth, targetWidth, sourceHandle]
            );

            // Relationship edges that share a source or target column need
            // separate lanes near that column. Every edge in a group shares a
            // short trunk from the column, then forks to its lane marker while
            // the rest of the path keeps the original smooth-step routing.
            const endpointLanes = useMemo(() => {
                const singleLane = {
                    source: { index: 0, count: 1 },
                    target: { index: 0, count: 1 },
                };

                if (!relationship || !forkRelationships) {
                    return singleLane;
                }

                const tableById = new Map(
                    tables.map((table) => [table.id, table])
                );
                type SourceEndpoint = {
                    x: number;
                    y: number;
                    width: number;
                    handleSide: EdgeSide;
                };
                type TargetEndpoint = {
                    x: number;
                    y: number;
                    width: number;
                };

                const getSourceEndpoint = (
                    rel: DBRelationship
                ): SourceEndpoint => {
                    const siblingNode = getInternalNode(rel.sourceTableId);
                    const siblingTable = tableById.get(rel.sourceTableId);
                    const siblingEdge = getEdge(rel.id);
                    const handleId =
                        siblingEdge?.sourceHandle ??
                        `${LEFT_HANDLE_ID_PREFIX}${rel.sourceFieldId}`;
                    const handleSide: EdgeSide =
                        siblingEdge?.sourceHandle?.startsWith?.(
                            RIGHT_HANDLE_ID_PREFIX
                        )
                            ? 'right'
                            : 'left';
                    const width =
                        siblingNode?.measured.width ?? siblingTable?.width ?? 0;
                    const point = getNodeHandlePoint(
                        siblingNode,
                        'source',
                        handleId
                    );

                    if (point) {
                        return { ...point, width, handleSide };
                    }

                    const fieldIndex = Math.max(
                        0,
                        siblingTable?.fields.findIndex(
                            (field) => field.id === rel.sourceFieldId
                        ) ?? 0
                    );
                    const nodeX =
                        siblingNode?.internals.positionAbsolute.x ??
                        siblingTable?.x ??
                        0;
                    const nodeY =
                        siblingNode?.internals.positionAbsolute.y ??
                        siblingTable?.y ??
                        0;

                    return {
                        x: nodeX + (handleSide === 'right' ? width : 0),
                        y:
                            nodeY +
                            TABLE_HEADER_HEIGHT +
                            fieldIndex * TABLE_FIELD_HEIGHT +
                            TABLE_FIELD_HEIGHT / 2,
                        width,
                        handleSide,
                    };
                };

                const getTargetEndpoint = (
                    rel: DBRelationship
                ): TargetEndpoint => {
                    const siblingNode = getInternalNode(rel.targetTableId);
                    const siblingTable = tableById.get(rel.targetTableId);
                    const siblingEdge = getEdge(rel.id);
                    const handleId =
                        siblingEdge?.targetHandle ??
                        `${TARGET_ID_PREFIX}0_${rel.targetFieldId}`;
                    const width =
                        siblingNode?.measured.width ?? siblingTable?.width ?? 0;
                    const point = getNodeHandlePoint(
                        siblingNode,
                        'target',
                        handleId
                    );

                    if (point) {
                        return { ...point, width };
                    }

                    const fieldIndex = Math.max(
                        0,
                        siblingTable?.fields.findIndex(
                            (field) => field.id === rel.targetFieldId
                        ) ?? 0
                    );
                    const nodeX =
                        siblingNode?.internals.positionAbsolute.x ??
                        siblingTable?.x ??
                        0;
                    const nodeY =
                        siblingNode?.internals.positionAbsolute.y ??
                        siblingTable?.y ??
                        0;

                    return {
                        x: nodeX,
                        y:
                            nodeY +
                            TABLE_HEADER_HEIGHT +
                            fieldIndex * TABLE_FIELD_HEIGHT +
                            TABLE_FIELD_HEIGHT / 2,
                        width,
                    };
                };

                const getSourceEndpointFor = (
                    rel: DBRelationship
                ): SourceEndpoint =>
                    rel.id === id
                        ? {
                              x: sourceX,
                              y: sourceY,
                              width: sourceWidth,
                              handleSide: sourceHandle,
                          }
                        : getSourceEndpoint(rel);

                const getTargetEndpointFor = (
                    rel: DBRelationship
                ): TargetEndpoint =>
                    rel.id === id
                        ? { x: targetX, y: targetY, width: targetWidth }
                        : getTargetEndpoint(rel);

                const targetSiblings: { id: string; sourceY: number }[] = [];
                for (const rel of relationships) {
                    if (
                        rel.targetTableId !== target ||
                        rel.targetFieldId !== relationship.targetFieldId
                    ) {
                        continue;
                    }

                    const siblingSource = getSourceEndpointFor(rel);
                    const siblingSides = getEdgeSideGeometry({
                        sourceX: siblingSource.x,
                        targetX,
                        sourceWidth: siblingSource.width,
                        targetWidth,
                        sourceHandle: siblingSource.handleSide,
                    });

                    if (siblingSides.targetSide !== targetSide) {
                        continue;
                    }

                    targetSiblings.push({
                        id: rel.id,
                        sourceY: siblingSource.y,
                    });
                }

                if (!targetSiblings.some((sibling) => sibling.id === id)) {
                    targetSiblings.push({ id, sourceY });
                }

                targetSiblings.sort(
                    (a, b) =>
                        a.sourceY - b.sourceY ||
                        (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
                );

                const sourceSiblings: { id: string; targetY: number }[] = [];
                for (const rel of relationships) {
                    if (
                        rel.sourceTableId !== source ||
                        rel.sourceFieldId !== relationship.sourceFieldId
                    ) {
                        continue;
                    }

                    const siblingSource = getSourceEndpointFor(rel);
                    const siblingTarget = getTargetEndpointFor(rel);
                    const siblingSides = getEdgeSideGeometry({
                        sourceX: siblingSource.x,
                        targetX: siblingTarget.x,
                        sourceWidth: siblingSource.width,
                        targetWidth: siblingTarget.width,
                        sourceHandle: siblingSource.handleSide,
                    });

                    if (siblingSides.sourceSide !== sourceSide) {
                        continue;
                    }

                    sourceSiblings.push({
                        id: rel.id,
                        targetY: siblingTarget.y,
                    });
                }

                if (!sourceSiblings.some((sibling) => sibling.id === id)) {
                    sourceSiblings.push({ id, targetY });
                }

                sourceSiblings.sort(
                    (a, b) =>
                        a.targetY - b.targetY ||
                        (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
                );

                const targetIndex = targetSiblings.findIndex(
                    (sibling) => sibling.id === id
                );
                const sourceIndex = sourceSiblings.findIndex(
                    (sibling) => sibling.id === id
                );

                return {
                    source: {
                        index: sourceIndex < 0 ? 0 : sourceIndex,
                        count: sourceSiblings.length,
                    },
                    target: {
                        index: targetIndex < 0 ? 0 : targetIndex,
                        count: targetSiblings.length,
                    },
                };
            }, [
                relationships,
                tables,
                id,
                relationship,
                source,
                target,
                sourceX,
                sourceY,
                sourceWidth,
                sourceHandle,
                targetX,
                targetY,
                targetWidth,
                sourceSide,
                targetSide,
                getInternalNode,
                getEdge,
                forkRelationships,
            ]);

            const edgePaths = useMemo(() => {
                // Round values to prevent tiny changes from triggering recalculation
                const roundedSourceX = Math.round(
                    sourceSide === 'left' ? sourceLeftX : sourceRightX
                );
                const roundedTargetX = Math.round(
                    targetSide === 'left' ? targetLeftX : targetRightX
                );
                const roundedSourceY = Math.round(sourceY);
                const roundedTargetY = Math.round(targetY);

                return getRelationshipEdgePath({
                    sourceX: roundedSourceX,
                    sourceY: roundedSourceY,
                    targetX: roundedTargetX,
                    targetY: roundedTargetY,
                    sourceSide,
                    targetSide,
                    sourceLaneIndex: endpointLanes.source.index,
                    sourceLaneCount: endpointLanes.source.count,
                    targetLaneIndex: endpointLanes.target.index,
                    targetLaneCount: endpointLanes.target.count,
                    offset: (edgeNumber + 1 + (showCardinality ? 1.5 : 0)) * 14,
                });
            }, [
                sourceLeftX,
                sourceRightX,
                targetLeftX,
                targetRightX,
                sourceY,
                targetY,
                sourceSide,
                targetSide,
                edgeNumber,
                showCardinality,
                endpointLanes.source.index,
                endpointLanes.source.count,
                endpointLanes.target.index,
                endpointLanes.target.count,
            ]);

            const sourceMarker = useMemo(
                () =>
                    getCardinalityMarkerId({
                        cardinality: relationship?.sourceCardinality ?? 'one',
                        selected: selected ?? false,
                        side: sourceSide as 'left' | 'right',
                    }),
                [relationship?.sourceCardinality, selected, sourceSide]
            );
            const targetMarker = useMemo(
                () =>
                    getCardinalityMarkerId({
                        cardinality: relationship?.targetCardinality ?? 'one',
                        selected: selected ?? false,
                        side: targetSide as 'left' | 'right',
                    }),
                [relationship?.targetCardinality, selected, targetSide]
            );

            const isDiffNewRelationship = useMemo(
                () =>
                    relationship?.id
                        ? checkIfNewRelationship({
                              relationshipId: relationship.id,
                          })
                        : false,
                [checkIfNewRelationship, relationship?.id]
            );

            const isDiffRelationshipRemoved = useMemo(
                () =>
                    relationship?.id
                        ? checkIfRelationshipRemoved({
                              relationshipId: relationship.id,
                          })
                        : false,
                [checkIfRelationshipRemoved, relationship?.id]
            );

            // Use the point calculated by the edge router so the edit button
            // always sits on the actual (possibly shifted) track.
            const edgeMidpoint = useMemo(
                () => ({
                    x: edgePaths.labelX,
                    y: edgePaths.labelY,
                }),
                [edgePaths.labelX, edgePaths.labelY]
            );

            const edgePathClassName = cn([
                'react-flow__edge-path',
                `!stroke-2 ${selected ? '!stroke-pink-600' : '!stroke-slate-400'}`,
                {
                    '!stroke-green-500 !stroke-[3px]': isDiffNewRelationship,
                    '!stroke-red-500 !stroke-[3px]': isDiffRelationshipRemoved,
                },
            ]);

            return (
                <>
                    {edgePaths.sourceTailPath ? (
                        <path
                            d={edgePaths.sourceTailPath}
                            fill="none"
                            className={edgePathClassName}
                            onClick={handleEdgeClick}
                            onContextMenu={handleContextMenu}
                        />
                    ) : null}
                    <path
                        id={id}
                        d={edgePaths.mainPath}
                        markerStart={`url(#${sourceMarker})`}
                        markerEnd={`url(#${targetMarker})`}
                        fill="none"
                        className={edgePathClassName}
                        onClick={handleEdgeClick}
                        onContextMenu={handleContextMenu}
                    />
                    {edgePaths.targetTailPath ? (
                        <path
                            d={edgePaths.targetTailPath}
                            fill="none"
                            className={edgePathClassName}
                            onClick={handleEdgeClick}
                            onContextMenu={handleContextMenu}
                        />
                    ) : null}
                    <path
                        d={edgePaths.fullPath}
                        fill="none"
                        strokeOpacity={0}
                        strokeWidth={20}
                        // eslint-disable-next-line tailwindcss/no-custom-classname
                        className="react-flow__edge-interaction"
                        onClick={handleEdgeClick}
                        onContextMenu={handleContextMenu}
                    />
                    {selected && (
                        <foreignObject
                            width={24}
                            height={24}
                            x={edgeMidpoint.x - 12}
                            y={edgeMidpoint.y - 12}
                            className="overflow-visible"
                            style={{ pointerEvents: 'all' }}
                        >
                            <button
                                onClick={handleIndicatorClick}
                                className="relative flex size-6 items-center justify-center rounded-full border-2 border-pink-600 bg-background shadow-lg transition-all hover:scale-110 hover:bg-pink-50"
                                title="Edit relationship"
                                style={{ zIndex: 10 }}
                            >
                                <EllipsisIcon className="size-4 text-pink-600" />
                            </button>
                        </foreignObject>
                    )}
                    {relationship &&
                        isPopoverOpen &&
                        editRelationshipPopover?.position &&
                        createPortal(
                            <EditRelationshipPopover
                                anchorPosition={
                                    editRelationshipPopover.position
                                }
                                relationshipId={id}
                                sourceCardinality={
                                    relationship.sourceCardinality ?? 'one'
                                }
                                targetCardinality={
                                    relationship.targetCardinality ?? 'one'
                                }
                                onCardinalityChange={handleCardinalityChange}
                                onSwitch={handleSwitchTables}
                                onDelete={handleDelete}
                            />,
                            document.body
                        )}
                </>
                // <BaseEdge
                //     id={id}
                //     path={edgePath}
                //     markerStart="url(#cardinality_one)"
                //     markerEnd="url(#cardinality_one)"
                //     className={`!stroke-2 ${selected ? '!stroke-slate-500' : '!stroke-slate-300'}`}
                // />
            );
        }
    );

RelationshipEdge.displayName = 'RelationshipEdge';
