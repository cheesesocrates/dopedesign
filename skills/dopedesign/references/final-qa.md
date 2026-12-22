# Final fix pass (mandatory, last step of every build)

Finished sites often keep small bugs: text that overlaps an element, text that spills out of its box, a near-miss alignment. A site is not done until this pass finds nothing.

## 1. Check every screen at five widths, at rest and mid-motion

Widths 1440, 1280, 1024, 768, 390. For each, scroll the whole page in steps of half a viewport, waiting for scrubbed timelines to settle, and also capture **mid-handover** frames (25%, 50% and 75% through each pinned section). Overlaps often appear only mid-motion or at 1024.

## 2. Run the overlap and alignment script in the page

Paste into the browser console (or `page.evaluate` in a script) at each step. It returns text that collides with other visible elements or other text, text cut by the viewport or its container, and stacked blocks whose left edges almost line up. Lines split into letters for animation count as one line when the parent has an `aria-label`.

It can't see inside a full-screen canvas or behind it: if a 3D or canvas object shares the screen with text, check that pair in the screenshots.

```js
(() => {
  const css = (el) => getComputedStyle(el), box = (el) => el.getBoundingClientRect(), name = (el) => el.tagName.toLowerCase() + (el.getAttribute("class") ? "." + el.getAttribute("class").trim().split(/\s+/)[0] : "");
  // on screen, painted, and not hidden inside a clipping parent
  const inside = (r, el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (/hidden|clip/.test(css(p).overflowY)) { const q = box(p); if (r.bottom <= q.top || r.top >= q.bottom || r.right <= q.left || r.left >= q.right) return false; } return true; };
  const painted = (el) => { const r = box(el); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && inside(r, el); };
  const shown = (el) => painted(el) && (!split(el) || [...el.querySelectorAll("*")].some((c) => !c.childElementCount && painted(c)));
  // letters and words split for animation count as the line they belong to
  const words = (el) => (el.getAttribute("aria-label") || el.textContent).trim().replace(/\s+/g, " ").slice(0, 40);
  const own = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
  const split = (el) => el.childElementCount > 0 && el.hasAttribute("aria-label") && !el.matches("svg,a,button,nav,section,header,footer,main");
  const texts = [...document.querySelectorAll("body *")].filter((el) => (own(el) || split(el)) && !el.closest("script,style,noscript,svg") && !el.parentElement.closest("[aria-hidden=true]") && shown(el));
  // full-screen layers (a fixed canvas, a backdrop) are the stage, not a collision: check those by eye
  const things = [...document.querySelectorAll("img,video,canvas,svg,button,a")].filter((el) => { const r = box(el); return shown(el) && !(r.width > innerWidth * 0.8 && r.height > innerHeight * 0.6); });
  const cut = (el) => { for (let p = el.parentElement; p; p = p.parentElement) if (/hidden|clip|auto|scroll/.test(css(p).overflowX)) return true; return false; };
  // the visible ink, not the block: a short line in a wide block doesn't reach its neighbour
  const ink = (el) => { const g = document.createRange(); g.selectNodeContents(el); const c = /hidden|clip/.test(css(el).overflowY) ? box(el) : null;
    return [...g.getClientRects()].map((r) => c ? new DOMRect(Math.max(r.left, c.left), Math.max(r.top, c.top), Math.max(0, Math.min(r.right, c.right) - Math.max(r.left, c.left)), Math.max(0, Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top))) : r).filter((r) => r.width > 2 && r.height > 2); };
  const shared = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  const meet = (A, B, part) => A.some((a) => B.some((b) => shared(a, b) > part * Math.min(a.width * a.height, b.width * b.height)));
  const out = [], inks = new Map(texts.map((t) => [t, ink(t)]));
  for (const t of texts) {
    const R = inks.get(t);
    if (R.some((r) => r.left < -1 || r.right > innerWidth + 1)) out.push([cut(t) ? "cut by the edge (fine if it travels)" : "off-screen", words(t), ""]);
    if (t.scrollWidth > t.clientWidth + 1 && t.clientWidth && /hidden|clip/.test(css(t).overflowX)) out.push(["clipped", words(t), ""]);
    for (const o of things) if (o !== t && !o.contains(t) && !t.contains(o) && meet(R, [box(o)], 0.08)) out.push(["text over element", words(t), name(o)]);
  }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j];
    if (!a.contains(b) && !b.contains(a) && meet(inks.get(a), inks.get(b), 0.12)) out.push(["text over text", words(a), words(b)]);
  }
  // blocks stacked in one column whose left edges almost line up
  for (const p of new Set(texts.map((t) => t.parentElement))) {
    const kids = [...p.children].filter((el) => shown(el) && !/inline|contents/.test(css(el).display) && !/absolute|fixed/.test(css(el).position));
    for (let i = 1; i < kids.length; i++) { const a = box(kids[i - 1]), b = box(kids[i]), d = Math.abs(a.left - b.left); if (b.top >= a.bottom - 1 && d > 0.5 && d < 6) out.push(["near-miss alignment", name(kids[i - 1]) + " / " + name(kids[i]), d.toFixed(1) + "px"]); }
  }
  console.table(out);
  return out;
})();
```

Some rows are meant: words that travel past the edge, a heading caught halfway through its entry (wait a second and run it again), objects thrown over a wordmark. Name each one you leave and why. Text that sits over an image or video on purpose (a hero headline over a film) is fine when the direction says so and the contrast holds; everything else gets fixed.

## 3. Check the padding around text

Run this at the same steps and widths. For every button, pill, tag, event block or panel on screen it measures the gap from the letters to all four edges, and returns text that pokes out of its box or is cut by it, text that sits too tight, and padding that is clearly uneven. It prints how many boxes it checked: 0 means nothing was measured, not that all is well. It can't read text inside inputs, SVG or canvas, so check those by eye.

```js
(() => {
  const css = (el) => getComputedStyle(el), box = (el) => el.getBoundingClientRect(), out = [];
  const name = (el) => el.tagName.toLowerCase() + (el.getAttribute("class") ? "." + el.getAttribute("class").trim().split(/\s+/)[0] : "");
  const shown = (el) => { const r = box(el); return r.width > 2 && r.height > 2 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && el.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
  const clear = (c) => c === "transparent" || /[,/]\s*0(\.0\d*)?\)$/.test(c);
  const behind = (el) => { for (let p = el.parentElement; p; p = p.parentElement) if (!clear(css(p).backgroundColor)) return css(p).backgroundColor; return "rgb(255, 255, 255)"; };
  // a box the eye can see: its own fill, or a border on three sides or more
  const isBox = (el) => {
    const s = css(el), r = box(el);
    if (s.display === "contents" || (s.display === "inline" && el.getClientRects().length > 1) || /text/.test(s.backgroundClip || s.webkitBackgroundClip)) return false;
    if (r.width * r.height > innerWidth * innerHeight * 0.6) return false; // a section, not a box
    const edges = ["Top", "Right", "Bottom", "Left"].filter((k) => parseFloat(s[`border${k}Width`]) > 0 && s[`border${k}Style`] !== "none" && !clear(s[`border${k}Color`])).length;
    return edges > 2 || s.backgroundImage !== "none" || (!clear(s.backgroundColor) && s.backgroundColor !== behind(el));
  };
  // measure the letters, not the line box: capital top to baseline for the gaps, real descenders for overflow
  const pen = document.createElement("canvas").getContext("2d");
  const letters = (node) => {
    const el = node.parentElement, s = css(el), g = document.createRange(); g.selectNodeContents(node);
    pen.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
    const m = pen.measureText("H"), t = pen.measureText(node.textContent.trim()), full = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
    return [...g.getClientRects()].filter((r) => r.width > 1).map((r) => { const k = r.height / full, base = r.top + m.fontBoundingBoxAscent * k; return { left: r.left, right: r.right, top: base - m.actualBoundingBoxAscent * k, bottom: base, low: base + Math.max(0, t.actualBoundingBoxDescent) * k, size: parseFloat(s.fontSize) * k }; });
  };
  const boxes = new Map(), walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode()); ) {
    if (!n.textContent.trim() || n.parentElement.closest("script,style,noscript,svg,[aria-hidden=true]") || !shown(n.parentElement)) continue;
    let b = n.parentElement; while (b && b !== document.body && !isBox(b)) b = b.parentElement;
    if (!b || b === document.body) continue;
    if (!boxes.has(b)) boxes.set(b, []);
    boxes.get(b).push(...letters(n));
  }
  for (const [el, ink] of boxes) {
    if (!ink.length) continue;
    const r = box(el), say = el.innerText.trim().replace(/\s+/g, " ").slice(0, 40), size = Math.max(...ink.map((i) => i.size));
    // icons and pictures inside count as content too, unless they fill the box
    const media = [...el.querySelectorAll("img,svg,video,canvas,input")].filter(shown).map(box).filter((m) => m.width * m.height < r.width * r.height * 0.8), all = [...ink, ...media];
    const gap = { top: Math.min(...all.map((i) => i.top)) - r.top, right: r.right - Math.max(...all.map((i) => i.right)), bottom: r.bottom - Math.max(...all.map((i) => i.bottom)), left: Math.min(...all.map((i) => i.left)) - r.left };
    const low = r.bottom - Math.max(...ink.map((i) => i.low)), sides = Object.entries(gap).map(([k, v]) => `${k} ${Math.round(v)}`).join(", ");
    const add = (what) => out.push([what, name(el), say, sides]);
    const poke = ["top", "right", "left"].filter((k) => gap[k] < -1).concat(low < -1 ? ["bottom"] : []);
    if (poke.length) { add(`text ${/hidden|clip/.test(css(el).overflowY + css(el).overflowX) ? "cut off by" : "pokes out of"} its box: ${poke.join(", ")}`); continue; }
    const tight = ["top", "bottom"].filter((k) => gap[k] < Math.max(4, size * 0.25)).concat(["left", "right"].filter((k) => gap[k] < Math.max(6, size * 0.4)));
    if (tight.length) { add(`too tight: ${tight.join(", ")}`); continue; }
    const far = (a, b) => Math.abs(a - b) > Math.max(4, size * 0.25) && Math.max(a, b) > Math.min(a, b) * 1.5;
    const tall = r.height - gap.top - gap.bottom, roomy = gap.bottom + gap.top > tall * 1.6 + size * 2; // a tall panel with text at one end is a layout, not padding
    if (far(gap.top, gap.bottom) && !roomy) add("uneven top and bottom");
    if (gap.right < gap.left && far(gap.left, gap.right)) add("less room on the right than the left");
    else if (css(el).textAlign === "center" && far(gap.left, gap.right)) add("not centred");
  }
  console.log(`${boxes.size} boxes checked`); console.table(out);
  return out;
})();
```

How to fix each one:

- **Pokes out or cut off:** the box has a fixed height that is smaller than its text. Use `min-height` with padding and let the text set the height. If the height carries meaning (a 30 minute slot in a calendar), make the content fit the smallest box: put the title and time on one line, drop the second line, or make the scale taller. Never hide it with `overflow: hidden`.
- **Too tight:** add padding until the letters clear the edge by about half their font size or more at top and bottom, and about as much or more at the sides (buttons and pills usually take twice as much at the sides).
- **Uneven top and bottom:** give both sides the same `padding-block` and remove what pushes the text: a leftover margin on the first or last line, a `line-height` taller than the box, a fixed height. For one line in a fixed-height box, use `display: flex; align-items: center`. If the font itself sits high or low, correct it by 1-2px and check again.
- **Less room on the right, or not centred:** match `padding-inline` on both sides, and let long text wrap or the box grow.

Then look at the boxes in a screenshot: text should look centred, or sit the same distance from the top and the left. Leave a row only when the direction asks for it, and say why.

## 4. Look at it, then fix

Screenshot each step and look for what a script misses: a heading touching the nav, a pinned section leaving a gap or a jump when it unpins, an element popping in late, a handover ending one frame off its final layout, a footer link under a fixed element, a caption under a moving object, uneven gaps between sections, a horizontal scrollbar at 390px.

Fix each one at the cause (layout, `z-index`, the timeline's end state, `ScrollTrigger.refresh()` after fonts and images), not with a one-off nudge. Then run the whole pass again. Stop only when both scripts return 0 unintended rows at every width and the screenshots are clean.

## 5. Motion check in the same pass

- Every section has an element move (not only text) and every break has a handover (`transitions.md`).
- Fast moves carry motion blur and it clears to 0 at rest.
- No jank: 55-60fps on the heaviest handover (rule 11); no layout shift when a pin starts or ends. Measure it with the frame check below.
- Reduced motion: the page still reads, nothing is stuck at opacity 0.

### Frame check

Run this on the finished page from the browser console, or through your browser tool's script runner. It scrolls from top to bottom and returns the numbers. Reload and scroll nothing first, so it catches one-time stalls. Use a real browser with a GPU (`3d-product.md`).

**Visitors only ever see the site.** Never build a frame counter, stats panel or `?fps` switch into the page or its code. The check lives here, and its result goes in your report.

```js
await (async () => {
  const gaps = [], end = () => document.documentElement.scrollHeight - innerHeight;
  let last = performance.now(), y = 0;
  scrollTo({ top: 0, behavior: "instant" });
  await new Promise((done) => requestAnimationFrame(function step(now) {
    const ms = now - last; last = now;
    if (y > 0) gaps.push({ ms, screen: +(y / innerHeight).toFixed(1) });
    y += Math.min(ms, 50) * innerHeight / 1200; // one screen every 1.2 seconds
    scrollTo({ top: y, behavior: "instant" });
    y < end() ? requestAnimationFrame(step) : done();
  }));
  const sorted = gaps.map((g) => g.ms).sort((a, b) => a - b);
  return {
    fps: Math.round(1000 * gaps.length / sorted.reduce((a, b) => a + b, 0)),
    p95ms: +sorted[Math.floor(sorted.length * 0.95)].toFixed(1),
    slow: gaps.filter((g) => g.ms > 20).map((g) => `${g.ms.toFixed(0)}ms at screen ${g.screen}`),
  };
})();
```

Target: 55 or more fps, and under 5% of frames over 20ms. `slow` says which screen to fix.
