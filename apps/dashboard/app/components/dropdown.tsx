import { Check, ChevronDown } from "lucide-react";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
}

/**
 * Styled replacement for <select>: a button that opens a list of options. Works with the
 * keyboard (arrows, Home/End, Enter, Escape) and closes on an outside click. `up` opens the
 * list above the button (for the drawer footer); `dark` styles it for the navy drawer.
 */
export function Dropdown<T extends string>({
  label,
  value,
  options,
  onChange,
  icon,
  dark = false,
  up = false,
  className = "",
}: {
  label: string;
  value: T;
  options: readonly DropdownOption<T>[];
  onChange: (value: T) => void;
  icon?: React.ReactNode;
  dark?: boolean;
  up?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const selectedIndex = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const current = options[selectedIndex];

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  const show = () => {
    setActive(selectedIndex);
    setOpen(true);
  };
  const choose = (index: number) => {
    const option = options[index];
    if (option) onChange(option.value);
    setOpen(false);
    button.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        show();
      }
      return;
    }
    const last = options.length - 1;
    const moves: Record<string, () => void> = {
      ArrowDown: () => setActive((i) => Math.min(i + 1, last)),
      ArrowUp: () => setActive((i) => Math.max(i - 1, 0)),
      Home: () => setActive(0),
      End: () => setActive(last),
      Enter: () => choose(active),
      " ": () => choose(active),
      Escape: () => setOpen(false),
      Tab: () => setOpen(false),
    };
    const move = moves[e.key];
    if (!move) return;
    if (e.key !== "Tab") e.preventDefault();
    move();
  };

  const buttonStyle = dark
    ? "border-white/20 bg-white/10 text-white hover:bg-white/15"
    : "border-slate-200 bg-white text-slate-800 shadow-sm hover:border-slate-300";

  return (
    <div ref={root} className={`relative ${className}`}>
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className={`flex w-full items-center gap-2 rounded-xl border px-3 py-2 text-start text-sm font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-navy-light ${buttonStyle}`}
      >
        {icon ? (
          <span className={dark ? "text-white/70" : "text-slate-400"} aria-hidden="true">
            {icon}
          </span>
        ) : null}
        <span className="min-w-0 flex-1 truncate">{current?.label}</span>
        <ChevronDown
          className={`size-4 shrink-0 opacity-60 transition ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>
      {open && (
        <div
          id={listId}
          role="listbox"
          aria-label={label}
          className={`absolute end-0 z-50 max-h-72 min-w-full overflow-auto rounded-xl border border-slate-200 bg-white p-1 text-slate-800 shadow-xl ${up ? "bottom-full mb-2" : "top-full mt-2"}`}
        >
          {options.map((option, i) => {
            const selected = option.value === value;
            return (
              // biome-ignore lint/a11y/useKeyWithClickEvents: keyboard is handled on the button (aria-activedescendant)
              <div
                key={option.value}
                id={`${listId}-${i}`}
                role="option"
                tabIndex={-1}
                aria-selected={selected}
                onPointerEnter={() => setActive(i)}
                onClick={() => choose(i)}
                className={`flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm ${i === active ? "bg-slate-100" : ""} ${selected ? "font-bold text-navy" : ""}`}
              >
                <span className="flex-1">{option.label}</span>
                {selected ? (
                  <Check className="size-4 shrink-0 text-brand-green" aria-hidden="true" />
                ) : (
                  <span className="size-4" />
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
