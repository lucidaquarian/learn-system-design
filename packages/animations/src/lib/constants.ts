/**
 * 1280x720 at 30fps. 720p keeps a 155-lesson full render tractable on modest
 * hardware while staying sharp for diagram-heavy content — see DECISIONS.md (D-004).
 */
export const FPS = 30;
export const WIDTH = 1280;
export const HEIGHT = 720;

/** Where captions sit, and how much room to leave for them in scene layouts. */
export const CAPTION_BAND_HEIGHT = 96;
export const SAFE_BOTTOM = HEIGHT - CAPTION_BAND_HEIGHT;

/**
 * The area a scene's content should occupy.
 *
 * A composition draws in absolute SVG coordinates, so nothing reflows to fill
 * the frame — a scene that lays its content out from the top leaves a third of
 * the video empty, which is how the first fan-out module came back. Centre
 * content on `centreY` and let it use the full `height`; the caption band and a
 * margin are already excluded.
 */
export const CONTENT = {
  top: 56,
  bottom: HEIGHT - CAPTION_BAND_HEIGHT - 24,
  left: 64,
  right: WIDTH - 64,
  get height() {
    return this.bottom - this.top;
  },
  get centreY() {
    return (this.top + this.bottom) / 2;
  },
  get centreX() {
    return WIDTH / 2;
  },
} as const;

/** Vertically centres `count` rows of `rowHeight` inside the content area. */
export const stackTop = (count: number, rowHeight: number, gap = 0): number =>
  CONTENT.centreY - (count * rowHeight + (count - 1) * gap) / 2;
