/**
 * 1280x720 at 30fps. 720p keeps a 118-lesson full render tractable on modest
 * hardware while staying sharp for diagram-heavy content — see DECISIONS.md (D-004).
 */
export const FPS = 30;
export const WIDTH = 1280;
export const HEIGHT = 720;

/** Where captions sit, and how much room to leave for them in scene layouts. */
export const CAPTION_BAND_HEIGHT = 96;
export const SAFE_BOTTOM = HEIGHT - CAPTION_BAND_HEIGHT;
