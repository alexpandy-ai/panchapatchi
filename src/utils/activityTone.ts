import { displayActivity } from "./activityLabel";
import { PANCHA_ACTIVITY_TA } from "./bilingual";

/** Colour family of an activity in the bird schedule tables. */
export type ActivityTone = "rule" | "eat" | "walk" | "sleep" | "die";

type ActivityTa = (typeof PANCHA_ACTIVITY_TA)[number];

/** அரசு green, ஊண் blue, நடை amber, துயில் purple, சாவு red. Adding an activity fails to compile until it has a tone. */
const ACTIVITY_TONE: Record<ActivityTa, ActivityTone> = {
  அரசு: "rule",
  ஊண்: "eat",
  நடை: "walk",
  துயில்: "sleep",
  சாவு: "die",
};

export const ACTIVITY_TONES: readonly ActivityTone[] = Object.values(ACTIVITY_TONE);

/** Tone for an activity id (full or short Tamil name); null when it is not one of the five. */
export function activityTone(activity: string): ActivityTone | null {
  const full = displayActivity(activity);
  const known = PANCHA_ACTIVITY_TA.find((item) => item === full);
  return known ? ACTIVITY_TONE[known] : null;
}
