import { getSmoothStepPath, Position } from '@xyflow/react';
import { RELATIONSHIP_LANE_GAP } from '@/lib/domain/db-relationship';

export type EdgeSide = 'left' | 'right';

/**
 * Vertical spacing between relationship lanes that share the same source or
 * target column. It needs to be large enough for the cardinality markers not
 * to overlap and matches the expanded field row height.
 */
export const TARGET_LANE_GAP = RELATIONSHIP_LANE_GAP;

/**
 * Distance from a column to the vertical stem shared by its lane forks.
 */
export const TARGET_STEM_OFFSET = 12;

/**
 * Distance from the shared stem to each lane tip. The lane marker sits on the
 * tip, leaving room for a smooth curved branch back into the stem.
 */
export const TARGET_JOIN_OFFSET = 14;

const LANE_BEND_RADIUS = 10;

export interface EdgeSideGeometry {
    sourceSide: EdgeSide;
    targetSide: EdgeSide;
    sourceLeftX: number;
    sourceRightX: number;
    targetLeftX: number;
    targetRightX: number;
}

export const getEdgeSideGeometry = ({
    sourceX,
    targetX,
    sourceWidth,
    targetWidth,
    sourceHandle,
}: {
    sourceX: number;
    targetX: number;
    sourceWidth: number;
    targetWidth: number;
    sourceHandle: EdgeSide;
}): EdgeSideGeometry => {
    const sourceLeftX =
        sourceHandle === 'left' ? sourceX + 3 : sourceX - sourceWidth - 10;
    const sourceRightX =
        sourceHandle === 'left' ? sourceX + sourceWidth + 9 : sourceX;

    const targetLeftX = targetX - 1;
    const targetRightX = targetX + targetWidth + 10;

    const distances = {
        leftToLeft: Math.abs(sourceLeftX - targetLeftX),
        leftToRight: Math.abs(sourceLeftX - targetRightX),
        rightToLeft: Math.abs(sourceRightX - targetLeftX),
        rightToRight: Math.abs(sourceRightX - targetRightX),
    };

    const minDistance = Math.min(
        distances.leftToLeft,
        distances.leftToRight,
        distances.rightToLeft,
        distances.rightToRight
    );

    const minDistanceKey = Object.keys(distances).find(
        (key) => distances[key as keyof typeof distances] === minDistance
    ) as keyof typeof distances;

    let sourceSide: EdgeSide = 'left';
    let targetSide: EdgeSide = 'left';

    switch (minDistanceKey) {
        case 'leftToRight':
            sourceSide = 'left';
            targetSide = 'right';
            break;
        case 'rightToLeft':
            sourceSide = 'right';
            targetSide = 'left';
            break;
        case 'rightToRight':
            sourceSide = 'right';
            targetSide = 'right';
            break;
        default:
            sourceSide = 'left';
            targetSide = 'left';
            break;
    }

    return {
        sourceSide,
        targetSide,
        sourceLeftX,
        sourceRightX,
        targetLeftX,
        targetRightX,
    };
};

export interface RelationshipEdgePathParams {
    sourceX: number;
    sourceY: number;
    targetX: number;
    targetY: number;
    sourceSide: EdgeSide;
    targetSide: EdgeSide;
    sourceLaneIndex: number;
    sourceLaneCount: number;
    targetLaneIndex: number;
    targetLaneCount: number;
    offset: number;
}

export interface RelationshipEdgePath {
    mainPath: string;
    sourceTailPath: string;
    targetTailPath: string;
    fullPath: string;
    labelX: number;
    labelY: number;
}

const getOutwardDirection = (side: EdgeSide): number =>
    side === 'left' ? -1 : 1;

const getLaneY = (
    anchorY: number,
    laneIndex: number,
    laneCount: number
): number => {
    if (laneCount <= 1) {
        return anchorY;
    }

    return Math.round(
        anchorY + (laneIndex - (laneCount - 1) / 2) * TARGET_LANE_GAP
    );
};

/**
 * Builds a polyline with every interior corner rounded into a smooth curve.
 * Used for the fork legs so the shared stem flows into each branch instead of
 * forming hard right angles.
 */
const buildSmoothForkPath = (rawPoints: { x: number; y: number }[]): string => {
    const points: { x: number; y: number }[] = [];

    rawPoints.forEach((point) => {
        const last = points[points.length - 1];
        if (
            !last ||
            Math.abs(last.x - point.x) > 0.5 ||
            Math.abs(last.y - point.y) > 0.5
        ) {
            points.push(point);
        }
    });

    if (points.length < 2) {
        return '';
    }

    if (points.length === 2) {
        return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
    }

    let path = `M ${points[0].x} ${points[0].y}`;

    for (let index = 1; index < points.length - 1; index++) {
        const previous = points[index - 1];
        const corner = points[index];
        const next = points[index + 1];
        const previousDx = corner.x - previous.x;
        const previousDy = corner.y - previous.y;
        const nextDx = next.x - corner.x;
        const nextDy = next.y - corner.y;
        const previousLength = Math.hypot(previousDx, previousDy);
        const nextLength = Math.hypot(nextDx, nextDy);

        if (previousLength < 0.5 || nextLength < 0.5) {
            continue;
        }

        const cross = previousDx * nextDy - previousDy * nextDx;

        if (Math.abs(cross) < 0.5) {
            path += ` L ${corner.x} ${corner.y}`;
            continue;
        }

        const bend = Math.min(
            LANE_BEND_RADIUS,
            previousLength / 2,
            nextLength / 2
        );
        const beforeCorner = {
            x: corner.x - (previousDx / previousLength) * bend,
            y: corner.y - (previousDy / previousLength) * bend,
        };
        const afterCorner = {
            x: corner.x + (nextDx / nextLength) * bend,
            y: corner.y + (nextDy / nextLength) * bend,
        };

        path += ` L ${beforeCorner.x} ${beforeCorner.y} Q ${corner.x} ${corner.y} ${afterCorner.x} ${afterCorner.y}`;
    }

    const lastPoint = points[points.length - 1];
    path += ` L ${lastPoint.x} ${lastPoint.y}`;

    return path;
};

export const getRelationshipEdgePath = ({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourceSide,
    targetSide,
    sourceLaneIndex,
    sourceLaneCount,
    targetLaneIndex,
    targetLaneCount,
    offset,
}: RelationshipEdgePathParams): RelationshipEdgePath => {
    const hasSourceLanes = sourceLaneCount > 1;
    const hasTargetLanes = targetLaneCount > 1;

    const sourceOutward = getOutwardDirection(sourceSide);
    const targetOutward = getOutwardDirection(targetSide);
    const sourceStemX = hasSourceLanes
        ? Math.round(sourceX + sourceOutward * TARGET_STEM_OFFSET)
        : sourceX;
    const targetStemX = hasTargetLanes
        ? Math.round(targetX + targetOutward * TARGET_STEM_OFFSET)
        : targetX;
    const sourceLaneX = hasSourceLanes
        ? Math.round(sourceStemX + sourceOutward * TARGET_JOIN_OFFSET)
        : sourceX;
    const targetLaneX = hasTargetLanes
        ? Math.round(targetStemX + targetOutward * TARGET_JOIN_OFFSET)
        : targetX;
    const sourceLaneY = getLaneY(sourceY, sourceLaneIndex, sourceLaneCount);
    const targetLaneY = getLaneY(targetY, targetLaneIndex, targetLaneCount);

    const [mainPath, labelX, labelY] = getSmoothStepPath({
        sourceX: sourceLaneX,
        sourceY: sourceLaneY,
        targetX: targetLaneX,
        targetY: targetLaneY,
        borderRadius: 14,
        sourcePosition: sourceSide === 'left' ? Position.Left : Position.Right,
        targetPosition: targetSide === 'left' ? Position.Left : Position.Right,
        offset,
    });

    const sourceTailPath = hasSourceLanes
        ? buildSmoothForkPath([
              { x: sourceX, y: sourceY },
              { x: sourceStemX, y: sourceY },
              { x: sourceStemX, y: sourceLaneY },
              { x: sourceLaneX, y: sourceLaneY },
          ])
        : '';
    const targetTailPath = hasTargetLanes
        ? buildSmoothForkPath([
              { x: targetLaneX, y: targetLaneY },
              { x: targetStemX, y: targetLaneY },
              { x: targetStemX, y: targetY },
              { x: targetX, y: targetY },
          ])
        : '';

    const fullPath = [sourceTailPath, mainPath, targetTailPath]
        .filter(Boolean)
        .join(' ');

    return {
        mainPath,
        sourceTailPath,
        targetTailPath,
        fullPath,
        labelX,
        labelY,
    };
};
