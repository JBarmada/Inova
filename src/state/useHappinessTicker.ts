import { useEffect } from "react";
import { now } from "../shared/actions";
import type { AppState } from "../shared/schema";
import { dispatch } from "./store";
import { happinessNeedsTick } from "./happiness";

const CHECK_EVERY = 5 * 60_000;

/** Applies overdue droops and daily drift on load, every five minutes, and on focus; silent and only when needed. */
export function useHappinessTicker(state: AppState) {
  useEffect(() => {
    if (!state.pet.adopted) return;
    const check = () => {
      const at = now();
      if (happinessNeedsTick(state, at)) void dispatch({ type: "happiness-tick", at }).catch(console.error);
    };
    check();
    const timer = setInterval(check, CHECK_EVERY);
    window.addEventListener("focus", check);
    return () => { clearInterval(timer); window.removeEventListener("focus", check); };
  }, [state]);
}
