import { useEffect, useRef, useState } from "react";
import type { ClipRequest } from "./dogClips";
import type { PoseRequest } from "./useDogPose";
import type { DogReactions } from "./useDogInteractions";

/** Minimum petting time from the first stroke: about 2 s to lie down from standing, then about 2 s happy loaf. */
export const PET_MIN_HOLD = 4_200;

/**
 * Stroke-to-pet and click-to-bark on top of the companion's pose requests and clips. Petting asks the
 * pose controller to lie down and shows the happy face (visual only, mood is not saved); bark plays the
 * existing single-bark clip, which works in any pose.
 */
export function useDogReactions(setRequest: (update: (previous: PoseRequest) => PoseRequest) => void,
  setClip: (clip: ClipRequest | null) => void) {
  const [petting, setPetting] = useState(false);
  const startedAt = useRef(0);
  const ending = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(ending.current), []);
  const request = (kind: "pet" | "unpet") => setRequest((previous) => ({ kind, id: (previous?.id ?? 0) + 1 }));
  function finish() { setPetting(false); request("unpet"); }
  const reactions: DogReactions = {
    petStart() {
      clearTimeout(ending.current);
      if (petting) return;
      startedAt.current = Date.now();
      setPetting(true);
      setClip(null);
      request("pet");
    },
    petEnd() {
      if (!petting) return;
      clearTimeout(ending.current);
      ending.current = setTimeout(finish, Math.max(0, startedAt.current + PET_MIN_HOLD - Date.now()));
    },
    // The bark clip layers onto the current pose (standing, sitting or lying), so petting carries on.
    bark() { setClip({ clip: "12-single-bark", demo: false }); },
  };
  return { petting, reactions };
}
