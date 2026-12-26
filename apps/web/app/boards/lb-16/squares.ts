// Numbers on a grid as one SVG path: a square in every cell, as big as its number. One path for a whole grid keeps the
// page light when 24 of them change on every frame.

/** Draws the positive numbers of a grid as squares whose area grows with the number; `most` fills its cell. */
export function squaresPath(values: readonly number[], across: number, most: number): string {
  let path = ''
  for (const [at, value] of values.entries()) {
    const side = Math.sqrt(Math.min(1, Math.max(0, value / most)))
    // Under a tenth of a cell a square is dust: it would cost more to draw than it says.
    if (side < 0.1) continue
    const left = (at % across) + (1 - side) / 2
    const top = Math.floor(at / across) + (1 - side) / 2
    path += `M${left.toFixed(2)} ${top.toFixed(2)}h${side.toFixed(2)}v${side.toFixed(2)}h-${side.toFixed(2)}z`
  }
  return path
}
