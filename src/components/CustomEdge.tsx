import React from 'react';
import { BaseEdge, EdgeProps, getBezierPath } from 'reactflow';

export default function CustomEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  data,
}: EdgeProps) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetPosition,
    targetX,
    targetY,
  });

  return (
    <>
      <BaseEdge 
        path={edgePath} 
        markerEnd={markerEnd} 
        style={{ 
          ...style, 
          strokeWidth: 2, 
          stroke: '#3b82f6',
          opacity: 0.6
        }} 
      />
      
      {/* Animated Pulse Circle */}
      <circle r="3" fill="#3b82f6">
        <animateMotion 
          dur="2s" 
          repeatCount="indefinite" 
          path={edgePath} 
        />
        <animate 
          attributeName="opacity" 
          values="0;1;0" 
          dur="2s" 
          repeatCount="indefinite" 
        />
      </circle>

      {/* Glow Effect */}
      <path
        d={edgePath}
        fill="none"
        stroke="#3b82f6"
        strokeWidth={6}
        strokeOpacity={0.1}
        className="animate-pulse"
      />
    </>
  );
}
