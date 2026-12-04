import { useEffect, type RefObject } from "react";

/**
 * Pins each table header inside `rootRef` to the top of the viewport (below the app header, if it is on
 * screen) while its table is scrolled past, and releases it at the table's end.
 *
 * position: sticky does nothing on this page (html and body both set overflow-x: hidden), so the header is
 * moved with a transform instead. The table's own layout is untouched; the header just paints above the rows.
 */
export function useStickyTableHeads(
  rootRef: RefObject<HTMLElement | null>,
  /** Changes whenever the tables are rebuilt (period, paksha, language). */
  rebuildKey: string,
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const heads = Array.from(root.querySelectorAll<HTMLElement>("table > thead"));
    const applied = new Map<HTMLElement, number>(heads.map((head) => [head, 0]));
    let frame = 0;

    const update = () => {
      frame = 0;
      const appHeaderBottom = document.querySelector(".header")?.getBoundingClientRect().bottom ?? 0;
      const pinTop = Math.max(0, appHeaderBottom);
      for (const head of heads) {
        const table = head.parentElement;
        if (!table) continue;
        const naturalTop = head.getBoundingClientRect().top - (applied.get(head) ?? 0);
        const headHeight = head.getBoundingClientRect().height;
        const tableBottom = table.getBoundingClientRect().bottom;
        const shift =
          naturalTop < pinTop && tableBottom > pinTop + headHeight ? pinTop - naturalTop : 0;
        applied.set(head, shift);
        head.style.transform = shift ? `translateY(${shift}px)` : "";
      }
    };

    const schedule = () => {
      if (frame === 0) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(schedule);
    observer?.observe(root);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      observer?.disconnect();
      if (frame !== 0) window.cancelAnimationFrame(frame);
      for (const head of heads) head.style.removeProperty("transform");
    };
  }, [rootRef, rebuildKey]);
}
