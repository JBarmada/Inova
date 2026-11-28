import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";
import { isTauri } from "@tauri-apps/api/core";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { createPetGestures, PET_IDLE_END, type GestureEvent } from "./petGestures";
import { playCue } from "../../services/audio";

export type DogReactions = { petStart(): void; petEnd(): void; bark(): void };

/**
 * Stroke to pet, click (or Enter/Space) to bark. In floating mode a press that moves
 * becomes a native window drag, replacing the old drag region so clicks can bark.
 */
export function useDogInteractions({ enabled, floating, muted, reactions }: {
  enabled: boolean; floating: boolean; muted: boolean; reactions?: DogReactions;
}) {
  const gestures = useRef(createPetGestures());
  const idleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef({ enabled, floating, muted, reactions });
  latest.current = { enabled, floating, muted, reactions };
  useEffect(() => () => clearTimeout(idleTimer.current), []);

  function handle(event: GestureEvent) {
    const { enabled: active, floating: inWindow, muted: silent, reactions: dog } = latest.current;
    if (!event || !active || !dog) return;
    if (event === "pet-start") { playCue("squeak", silent); dog.petStart(); }
    else if (event === "pet-end") dog.petEnd();
    else if (event === "bark") dog.bark(); // the bark clip plays its own synced bark sound
    else if (event === "drag" && inWindow && isTauri()) void getCurrentWindow().startDragging().catch(console.error);
  }
  function watchIdle() {
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => handle(gestures.current.idle(performance.now())), PET_IDLE_END + 20);
  }

  return {
    onPointerMove(event: PointerEvent) {
      handle(gestures.current.move(event.clientX, event.clientY, performance.now(), event.buttons));
      watchIdle();
    },
    onPointerDown(event: PointerEvent) {
      if (event.button === 0) gestures.current.down(event.clientX, event.clientY);
    },
    onPointerUp(event: PointerEvent) { if (event.button === 0) handle(gestures.current.up()); },
    onPointerLeave() { clearTimeout(idleTimer.current); handle(gestures.current.leave()); },
    onKeyDown(event: KeyboardEvent) {
      if (event.target !== event.currentTarget || (event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      handle("bark");
    },
  };
}
