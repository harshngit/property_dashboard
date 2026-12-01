import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

const GUTTER = 8;

/**
 * Shared viewport-aware positioning for portaled dropdown/menu panels
 * (Listbox options, row-action menus, etc). Anchors a fixed-position panel
 * to a trigger element, flipping it above the trigger when there isn't
 * enough room below and clamping it horizontally so it never renders
 * outside the viewport near a screen edge.
 *
 * Pass an existing ref via `triggerRef` when the trigger element is
 * rendered by the caller (e.g. inside a Headless UI render-prop); otherwise
 * an internal ref is created and returned.
 */
export default function useOverlayPosition({
  open,
  align = "left", // "left" | "right" - which edge of the trigger the panel's edge lines up with
  gap = 6,
  maxHeight = 280,
  width, // explicit panel width in px; defaults to the trigger's own width
  triggerRef: externalRef,
} = {}) {
  const internalRef = useRef(null);
  const triggerRef = externalRef ?? internalRef;
  const [style, setStyle] = useState(null);

  const update = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const panelWidth = width ?? rect.width;

    const spaceBelow = vh - rect.bottom - gap;
    const spaceAbove = rect.top - gap;
    const flipUp = spaceBelow < Math.min(maxHeight, 180) && spaceAbove > spaceBelow;
    const available = Math.max(140, (flipUp ? spaceAbove : spaceBelow) - GUTTER);

    let left = align === "right" ? rect.right - panelWidth : rect.left;
    left = Math.min(Math.max(GUTTER, left), vw - panelWidth - GUTTER);

    setStyle({
      position: "fixed",
      left,
      top: flipUp ? undefined : rect.bottom + gap,
      bottom: flipUp ? vh - rect.top + gap : undefined,
      width: panelWidth,
      maxWidth: vw - GUTTER * 2,
      maxHeight: Math.min(maxHeight, available),
    });
  }, [align, gap, maxHeight, width, triggerRef]);

  useLayoutEffect(() => {
    if (!open) {
      setStyle(null);
      return;
    }
    update();
  }, [open, update]);

  useEffect(() => {
    if (!open) return undefined;
    const onScrollOrResize = () => update();
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [open, update]);

  return { triggerRef, style, update };
}
