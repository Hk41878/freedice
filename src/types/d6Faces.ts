const spacing = 0.0038;
const diagonal = [[-spacing, spacing], [spacing, -spacing]] as const;
const corners = [...diagonal, [-spacing, -spacing], [spacing, spacing]] as const;

/** Canonical local D6 face normals and procedural pip layout. */
export const D6_FACES = [
  { value: 1, normal: [0, 1, 0], pips: [[0, 0]] },
  { value: 2, normal: [0, 0, 1], pips: diagonal },
  { value: 3, normal: [1, 0, 0], pips: [...diagonal, [0, 0]] },
  { value: 4, normal: [-1, 0, 0], pips: corners },
  { value: 5, normal: [0, 0, -1], pips: [...corners, [0, 0]] },
  { value: 6, normal: [0, -1, 0], pips: [...corners, [-spacing, 0], [spacing, 0]] },
] as const;

