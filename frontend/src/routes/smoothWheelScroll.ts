const wheelDistanceScale = 0.85;
const easingTimeMs = 95;
const lineHeightPx = 16;

function usesNativeWheelTarget(event: WheelEvent) {
  for (const target of event.composedPath()) {
    if (target === document.body || target === document.documentElement) break;
    if (!(target instanceof Element)) continue;
    if (target.matches("input, select, textarea, [contenteditable], [role='dialog']")) return true;
    if (
      target.scrollHeight > target.clientHeight &&
      /^(auto|scroll|overlay)$/.test(getComputedStyle(target).overflowY)
    ) return true;
  }
  return false;
}

export function enableSmoothWheelScroll() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const listeners = new AbortController();
  const passive = { passive: true, capture: true, signal: listeners.signal };
  let frame: number | undefined;
  let position = 0;
  let destination = 0;
  let previousTime = 0;

  function stop() {
    if (frame !== undefined) window.cancelAnimationFrame(frame);
    frame = undefined;
  }

  function animate(time: number) {
    frame = undefined;
    // Yield if the browser moved the viewport between frames, for example on focus.
    if (Math.abs(window.scrollY - position) > 1) return;

    const elapsed = Math.max(0, time - previousTime);
    previousTime = time;
    const previousPosition = Math.round(position);
    position += (destination - position) * (1 - Math.exp(-elapsed / easingTimeMs));
    const finished = Math.abs(destination - position) < 1;
    if (finished) position = destination;
    const nextPosition = Math.round(position);
    if (nextPosition !== previousPosition) {
      window.scrollTo({ top: nextPosition, behavior: "instant" });
    }

    if (!finished) frame = window.requestAnimationFrame(animate);
  }

  function onWheel(event: WheelEvent) {
    const mode = event.deltaMode;
    if (
      !event.cancelable || event.defaultPrevented ||
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
      Math.abs(event.deltaY) < 1 || Math.abs(event.deltaX) >= Math.abs(event.deltaY) ||
      (window.visualViewport?.scale ?? 1) > 1 ||
      usesNativeWheelTarget(event)
    ) {
      stop();
      return;
    }

    const current = window.scrollY;
    const viewport = document.documentElement.clientHeight;
    const max = (document.scrollingElement?.scrollHeight ?? viewport) - viewport;
    const scrollingPastEdge = event.deltaY < 0 ? current <= 0 : current >= max;
    if (current < 0 || current > max || scrollingPastEdge) {
      stop();
      return;
    }

    if (frame !== undefined && Math.abs(current - position) > 1) stop();
    let delta = event.deltaY;
    if (mode === WheelEvent.DOM_DELTA_LINE) delta *= lineHeightPx;
    if (mode === WheelEvent.DOM_DELTA_PAGE) delta *= viewport;

    const continuing = frame !== undefined && (destination - current) * delta > 0;
    const next = (continuing ? destination : current) + delta * wheelDistanceScale;
    // Bound queued movement so a fast gesture cannot keep scrolling long after input stops.
    const minDestination = Math.max(0, current - viewport);
    const maxDestination = Math.min(max, current + viewport);
    destination = Math.min(maxDestination, Math.max(minDestination, next));
    event.preventDefault();

    if (frame === undefined) {
      // Take over from any in-progress browser scroll when the user turns the wheel.
      window.scrollTo({ top: current, behavior: "instant" });
      position = current;
      previousTime = performance.now();
      frame = window.requestAnimationFrame(animate);
    }
  }

  function applyMotionPreference() {
    window.removeEventListener("wheel", onWheel);
    stop();
    if (!reducedMotion.matches) window.addEventListener("wheel", onWheel, { passive: false });
  }

  reducedMotion.addEventListener("change", applyMotionPreference, { signal: listeners.signal });
  for (const event of ["keydown", "pointerdown", "touchstart", "focusin"]) {
    window.addEventListener(event, stop, passive);
  }
  applyMotionPreference();

  return () => {
    stop();
    window.removeEventListener("wheel", onWheel);
    listeners.abort();
  };
}
