/** A back-and-forth stroke: this many direction reversals, each after enough travel, inside the window. */
export const STROKE_REVERSALS = 2;
export const STROKE_TRAVEL = 6;
export const STROKE_WINDOW = 700;
/** Petting ends after this long without movement, or when the pointer leaves. */
export const PET_IDLE_END = 900;
/** Pressing and moving at least this far is a drag; less is a click (bark). */
export const DRAG_THRESHOLD = 5;

export type GestureEvent = "pet-start" | "pet-end" | "bark" | "drag" | null;

/** Pure pointer recognizer. Feed it events with timestamps; it reports what the dog should do. */
export function createPetGestures() {
  let lastX: number | undefined;
  let direction = 0;
  let travel = 0;
  let reversals: number[] = [];
  let petting = false;
  let lastMove = 0;
  let pressed: { x: number; y: number } | undefined;
  let dragging = false;

  function resetStroke() { lastX = undefined; direction = 0; travel = 0; reversals = []; }

  function hover(x: number, time: number): GestureEvent {
    if (petting) { lastMove = time; return null; }
    if (lastX === undefined) { lastX = x; return null; }
    const dx = x - lastX;
    lastX = x;
    if (dx === 0) return null;
    const next = Math.sign(dx);
    if (next === direction) travel += Math.abs(dx);
    else {
      if (direction !== 0 && travel >= STROKE_TRAVEL) reversals.push(time);
      direction = next;
      travel = Math.abs(dx);
    }
    reversals = reversals.filter((at) => time - at <= STROKE_WINDOW);
    if (reversals.length < STROKE_REVERSALS) return null;
    petting = true;
    lastMove = time;
    resetStroke();
    return "pet-start";
  }

  function move(x: number, y: number, time: number, buttons: number): GestureEvent {
    if (!buttons || !pressed) return hover(x, time);
    if (dragging || Math.hypot(x - pressed.x, y - pressed.y) < DRAG_THRESHOLD) return null;
    dragging = true;
    return "drag";
  }

  function down(x: number, y: number) { pressed = { x, y }; dragging = false; resetStroke(); }

  function up(): GestureEvent {
    const click = pressed !== undefined && !dragging;
    pressed = undefined;
    dragging = false;
    if (!click) return null;
    petting = false;
    return "bark";
  }

  function idle(time: number): GestureEvent {
    if (!petting || time - lastMove < PET_IDLE_END) return null;
    petting = false;
    return "pet-end";
  }

  function leave(): GestureEvent {
    resetStroke();
    pressed = undefined;
    dragging = false;
    if (!petting) return null;
    petting = false;
    return "pet-end";
  }

  return { move, down, up, idle, leave };
}
