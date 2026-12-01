import { Fragment, useRef } from "react";
import { createPortal } from "react-dom";
import { Listbox, Transition } from "@headlessui/react";
import { LuCheck, LuChevronDown } from "react-icons/lu";
import clsx from "clsx";
import useOverlayPosition from "../../hooks/useOverlayPosition";

const normalizeOptions = (options = []) =>
  options.map((o) =>
    typeof o === "object" && o !== null
      ? { value: o.value, label: o.label ?? String(o.value) }
      : { value: o, label: String(o) }
  );

// Portaled to <body> and positioned by useOverlayPosition so the panel
// flips above the trigger and clamps horizontally instead of rendering
// outside the viewport near a screen edge - this is its own component
// (not inlined in Select's render-prop body) so its hook call always runs
// at the top level of a function component, as the rules of hooks require.
function FloatingOptions({ open, triggerRef, panelClassName, opts }) {
  const { style } = useOverlayPosition({ open, triggerRef, maxHeight: 256 });
  const portalRoot = typeof document !== "undefined" ? document.body : null;
  if (!portalRoot || !style) return null;

  return createPortal(
    <Transition
      as={Fragment}
      enter="transition ease-out duration-120"
      enterFrom="opacity-0 scale-95"
      enterTo="opacity-100 scale-100"
      leave="transition ease-in duration-90"
      leaveFrom="opacity-100 scale-100"
      leaveTo="opacity-0 scale-95"
    >
      <Listbox.Options
        style={style}
        className={clsx(
          "z-50 min-w-[9rem] overflow-auto rounded-xl border border-line bg-white p-1.5 shadow-pop focus:outline-none",
          panelClassName
        )}
      >
        {opts.map((o) => (
          <Listbox.Option
            key={o.value}
            value={o.value}
            className={({ active, selected }) =>
              clsx(
                "flex cursor-pointer select-none items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm",
                active && "bg-surface-sunk",
                selected ? "font-semibold text-red-600" : "font-medium text-ink-700"
              )
            }
          >
            {({ selected }) => (
              <>
                <span className="truncate">{o.label}</span>
                {selected && <LuCheck className="h-4 w-4 shrink-0" />}
              </>
            )}
          </Listbox.Option>
        ))}
      </Listbox.Options>
    </Transition>,
    portalRoot
  );
}

/**
 * Custom div-based dropdown (Headless UI Listbox) replacing native <select>
 * so the open/closed state renders with our own styling in every browser/OS.
 * The options panel is portaled and viewport-aware (see FloatingOptions /
 * useOverlayPosition) so it never renders cut off near a screen edge.
 */
export default function Select({
  value,
  onChange,
  options = [],
  placeholder = "Select…",
  disabled = false,
  variant = "field", // "field" (bordered form control) | "ghost" (transparent, for toolbar/filter chrome)
  className = "",
  buttonClassName = "",
  panelClassName = "",
}) {
  const opts = normalizeOptions(options);
  const current = opts.find((o) => String(o.value) === String(value));
  const triggerRef = useRef(null);

  return (
    <Listbox value={value} onChange={onChange} disabled={disabled}>
      {({ open }) => (
        <div ref={triggerRef} className={clsx("relative", className)}>
          <Listbox.Button
            className={clsx(
              "flex w-full items-center justify-between gap-2 text-left",
              variant === "field" ? "field-select" : "bg-transparent font-semibold text-ink-700 outline-none",
              disabled && "cursor-not-allowed opacity-60",
              buttonClassName
            )}
          >
            <span className={clsx("truncate", !current && "text-ink-500/60")}>
              {current ? current.label : placeholder}
            </span>
            <LuChevronDown className="h-4 w-4 shrink-0 text-ink-500/60" aria-hidden="true" />
          </Listbox.Button>

          <FloatingOptions open={open} triggerRef={triggerRef} panelClassName={panelClassName} opts={opts} />
        </div>
      )}
    </Listbox>
  );
}
