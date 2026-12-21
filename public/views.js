// Both the painter and the rain layer use these native pixel rectangles.
// Each side sash has three separate panes. The middle opening has no glass.
export const unit = 1536 / 480
function windowPlan(x, y, width, height, side, rail, horizon, beacon, boat) {
  const edges = [x, x + width - side]
  const row = Math.floor((height - 2 * rail) / 3)
  return {
    x,
    y,
    width,
    height,
    side,
    rail,
    horizon,
    beacon,
    boat,
    open: [x + side + rail, y, width - 2 * (side + rail), height],
    panes: edges.map((left) => [
      [left, y, side, row],
      [left, y + row + rail, side, row],
      [left, y + 2 * (row + rail), side, height - 2 * (row + rail)],
    ]),
  }
}
export const windows = {
  room: windowPlan(102, 24, 122, 72, 19, 3, 66, [188, 46], [149, 83, 0.66]),
  desk: windowPlan(140, 16, 200, 136, 28, 5, 99, [282, 67], [225, 125, 1.12]),
}
