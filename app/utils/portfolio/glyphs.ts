export type GridPoint = [number, number]

/** One-pixel stroke dot-matrix. Each "#" is a single square. */
const GLYPHS: Record<string, readonly string[]> = {
  a: [".....", ".....", ".###.", "....#", ".####", "#...#", ".####"],
  b: ["#....", "#....", "####.", "#...#", "#...#", "#...#", "####."],
  c: ["....", "....", ".###", "#...", "#...", "#...", ".###"],
  d: ["....#", "....#", ".####", "#...#", "#...#", "#...#", ".####"],
  e: [".....", ".....", ".###.", "#...#", "#####", "#....", ".####"],
  h: ["#...", "#...", "###.", "#..#", "#..#", "#..#", "#..#"],
  i: ["#", ".", "#", "#", "#", "#", "#"],
  k: ["#...", "#...", "#..#", "#.#.", "##..", "#.#.", "#..#"],
  l: ["#", "#", "#", "#", "#", "#", "#"],
  m: [".....", ".....", "####.", "#.#.#", "#.#.#", "#.#.#", "#.#.#"],
  n: ["....", "....", "###.", "#..#", "#..#", "#..#", "#..#"],
  o: [".....", ".....", ".###.", "#...#", "#...#", "#...#", ".###."],
  r: ["....", "....", "#.##", "##..", "#...", "#...", "#..."],
  s: ["....", "....", ".###", "#...", ".##.", "...#", "###."],
  t: [".#..", ".#..", "####", ".#..", ".#..", ".#..", "..##"],
  u: ["....", "....", "#..#", "#..#", "#..#", "#..#", ".###"],
  w: [".....", ".....", "#...#", "#...#", "#.#.#", "#.#.#", ".#.#."],
  y: ["....", "....", "#..#", "#..#", "#..#", "#..#", ".###", "...#", "###."],
  ",": [".", ".", ".", ".", ".", "#", "#", "#"],
  " ": [".."],
}

export const LINE_HEIGHT = 10

function glyph(char: string) {
  return GLYPHS[char] ?? GLYPHS[" "]!
}

export function lineWidth(line: string) {
  const chars = [...line]
  return (
    chars.reduce((sum, char) => sum + (glyph(char)[0]?.length ?? 0), 0) + chars.length - 1
  )
}

/** Rasterise text into grid cells, ordered left-to-right with a little shuffle. */
export function sampleText(text: string, cols: number, centerY: number) {
  const lines = text.split("\n")
  const points: GridPoint[] = []
  const originX = Math.max(1, Math.round(cols * 0.07))
  const originY = Math.round(centerY - (lines.length * LINE_HEIGHT) / 2) + 1

  lines.forEach((line, lineIndex) => {
    let x = originX
    for (const char of line) {
      const rowsOfGlyph = glyph(char)
      rowsOfGlyph.forEach((row, rowIndex) => {
        ;[...row].forEach((value, columnIndex) => {
          if (value === "#") {
            points.push([x + columnIndex, originY + lineIndex * LINE_HEIGHT + rowIndex])
          }
        })
      })
      x += (rowsOfGlyph[0]?.length ?? 0) + 1
    }
  })

  return points
    .map((point) => ({ point, key: point[0] + Math.random() * 6 }))
    .sort((a, b) => a.key - b.key)
    .map((entry) => entry.point)
}
