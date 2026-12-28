// The working name. Change it here and it changes everywhere.
export const SITE_NAME = "Nice Parking, Asshole";
export const SITE_BLURB = "Photos of truly terrible parking, sent in by the people who had to walk around it.";

export const OFFENSES = {
  "two-spots": "Two-Spot Hog",
  crosswalk: "Crosswalk Camper",
  diagonal: "Diagonal Visionary",
  sidewalk: "Sidewalk Squatter",
  "blocked-in": "Human Barricade",
  ramp: "Ramp Blocker",
  "bike-lane": "Bike Lane Bandit",
  hydrant: "Hydrant Hugger",
  other: "Beyond Category",
} as const;

export type Offense = keyof typeof OFFENSES;
export const isOffense = (v: unknown): v is Offense => typeof v === "string" && Object.hasOwn(OFFENSES, v);

export const SCORES = ["Careless", "Rude", "Jerk", "Asshole", "Total asshole"] as const;

export const CAPTION_MAX = 140;
export const PLACE_MAX = 60;
export const REASON_MAX = 1000;
export const UPLOAD_MAX = 15 * 1024 * 1024;
