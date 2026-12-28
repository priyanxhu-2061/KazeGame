const clamp = v => Math.max(-1, Math.min(1, v));

// Push the plane towards a point and ease off as it gets there.
export function towards(plane, target) {
  return {
    x: clamp((target.x - plane.x) / 45 - plane.vx / 420),
    y: clamp((target.y - plane.y) / 45 - plane.vy / 420 - .17),
  };
}
