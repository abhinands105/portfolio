interface Props {
  x1: number;

  y1: number;

  x2: number;

  y2: number;

  weight: number;
}

export default function Connection({ x1, y1, x2, y2, weight }: Props) {
  const midX = (x1 + x2) / 2;

  const midY = (y1 + y2) / 2;

  return (
    <g>
      <path
        d={`M${x1} ${y1} C${midX} ${y1} ${midX} ${y2} ${x2} ${y2}`}
        stroke={weight < 0 ? "#ff86cf" : "#56e6ff"}
        strokeWidth={1 + Math.min(3, Math.abs(weight))}
        fill="none"
        opacity=".55"
      />
      <path
        className="network-pulse"
        d={`M${x1} ${y1} C${midX} ${y1} ${midX} ${y2} ${x2} ${y2}`}
        stroke="#fff"
        strokeDasharray="5 80"
        fill="none"
      />

      <text
        x={midX}
        y={midY - 6}
        fill="#eef1ff"
        stroke="#0c0d18"
        strokeWidth="3"
        paintOrder="stroke"
        fontSize="10"
        fontWeight="600"
        textAnchor="middle"
      >
        W:{weight.toFixed(2)}
      </text>
    </g>
  );
}
