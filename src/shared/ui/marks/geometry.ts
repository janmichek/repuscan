type Arc = {
  cx: number;
  cy: number;
  radius: number;
  start: number;
  sweep: number;
};

type Star = {
  cx: number;
  cy: number;
  outer: number;
  inner: number;
  rotation: number;
};

export function starPath({ cx, cy, outer, inner, rotation }: Star): string {
  const vertices: string[] = [];

  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = ((-90 + rotation + i * 36) * Math.PI) / 180;

    vertices.push(
      `${i === 0 ? 'M' : 'L'}${cx + Math.cos(angle) * radius} ${cy + Math.sin(angle) * radius}`
    );
  }

  return `${vertices.join(' ')} Z`;
}

export function arcPath({ cx, cy, radius, start, sweep }: Arc): string {
  const from = (start * Math.PI) / 180;
  const to = ((start + sweep) * Math.PI) / 180;
  const x1 = cx + Math.cos(from) * radius;
  const y1 = cy + Math.sin(from) * radius;
  const x2 = cx + Math.cos(to) * radius;
  const y2 = cy + Math.sin(to) * radius;
  const large = sweep > 180 ? 1 : 0;

  return `M${x1} ${y1} A${radius} ${radius} 0 ${large} 1 ${x2} ${y2}`;
}
