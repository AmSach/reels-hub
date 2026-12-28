// Variable, Adjustable & Unique Polaroid Slots + Forever Pier Keepsake Config.
// When real photos are supplied later, set customSrc (e.g., "./assets/photos/photo_01.png")
// and tune aspectRatio, frameColor, matteTint, tiltDeg, or focalPoint per slot.

export const POLAROID_SLOTS_CONFIG = {
  "p1": {
    aspectRatio: "4:3",
    frameColor: "#fff4e2",
    matteTint: "#f8bcc8",
    tiltDeg: -1.8,
    focalPoint: [0.5, 0.45],
    stickerAccent: "poppy",
    customSrc: "",
  },
  "p2": {
    aspectRatio: "1:1",
    frameColor: "#fce4bc",
    matteTint: "#fad672",
    tiltDeg: 1.4,
    focalPoint: [0.5, 0.5],
    stickerAccent: "apple",
    customSrc: "",
  },
  "p3": {
    aspectRatio: "3:4",
    frameColor: "#eef6fa",
    matteTint: "#c9ebf2",
    tiltDeg: -1.2,
    focalPoint: [0.5, 0.42],
    stickerAccent: "umbrella",
    customSrc: "",
  },
  "p4": {
    aspectRatio: "16:10",
    frameColor: "#fff4e2",
    matteTint: "#b6d86c",
    tiltDeg: 1.6,
    focalPoint: [0.5, 0.48],
    stickerAccent: "lantern",
    customSrc: "",
  },
};

export const KEEPSAKE_POSTER_CONFIG = {
  includeOutfitTag: true,
  includePaintedLantern: true,
  includeBarkusBadge: true,
  includeFinishTimestamp: true,
  frameBg: "#2c1b33",
  frameBorder: "#fad672",
};
