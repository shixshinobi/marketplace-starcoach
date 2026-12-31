import type { Shape } from "./geometry";

export function Shapes({ shapes }: { shapes: readonly Shape[] }) {
  return shapes.map((shape, i) => {
    const colour = `var(--${shape.colour})`;
    if (shape.kind === "path") {
      if (!shape.edge) return <path key={i} d={shape.d} fill={colour} />;
      return (
        <path
          key={i}
          d={shape.d}
          fill={colour}
          stroke="var(--surface)"
          strokeWidth={shape.edge}
          strokeLinejoin="round"
        />
      );
    }
    if (shape.kind === "line") {
      return (
        <path
          key={i}
          d={shape.d}
          fill="none"
          stroke={colour}
          strokeWidth={shape.width}
          strokeLinecap="round"
          strokeDasharray={shape.dash ? `0 ${shape.dash}` : undefined}
        />
      );
    }
    return (
      <ellipse
        key={i}
        cx={shape.cx}
        cy={shape.cy}
        rx={shape.rx}
        ry={shape.ry}
        fill={colour}
        transform={shape.rotate ? `rotate(${shape.rotate} ${shape.cx} ${shape.cy})` : undefined}
      />
    );
  });
}
