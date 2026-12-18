export type Fortune = { title: string; content: string };

// ZeroBot-Plugin/plugin/fortune/fortune.go: nine glyphs per column, right to left.
// The two-column case balances the lengths and staggers the starts.
export function fortuneGlyphs(content: string) {
  const chars = Array.from(content);
  const columns = Math.ceil(chars.length / 9);
  const perColumn = columns === 2 ? Math.ceil(chars.length / 2) : 9;
  return chars.map((char, i) => {
    const col = Math.floor(i / perColumn);
    const count = Math.min(perColumn, chars.length - col * perColumn);
    const start = columns === 2 ? (col === 0 ? 0 : 9 - count) : (9 - count) / 2;
    return {
      char,
      x: 140 + ((columns - 1) / 2 - col) * 33,
      y: 177 + (start + (i % perColumn)) * 31,
    };
  });
}

// All 843 original illustrations have a 480 × 480 coordinate system.
// Use glyph centres so font ascenders on different platforms stay inside the frame.
export function drawFortune(
  ctx: CanvasRenderingContext2D,
  card: Fortune,
  left: number,
  top: number,
  side: number,
  font = "serif",
) {
  const scale = side / 480;
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  ctx.font = 45 * scale + "px " + font;
  // Some themes have a pale gold or translucent header instead of red.
  if (typeof ctx.strokeText === "function") {
    ctx.lineWidth = 2.5 * scale;
    ctx.strokeStyle = "rgba(60, 18, 12, .65)";
    ctx.strokeText(
      card.title,
      left + 140 * scale,
      top + 99 * scale,
      154 * scale,
    );
  }
  ctx.fillText(card.title, left + 140 * scale, top + 99 * scale, 154 * scale);
  ctx.fillStyle = "#111";
  ctx.font = 23 * scale + "px " + font;
  for (const { char, x, y } of fortuneGlyphs(card.content)) {
    ctx.fillText(char, left + x * scale, top + y * scale);
  }
  ctx.restore();
}
