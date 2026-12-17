import { createContext, useContext, useId, type ReactNode } from "react";

interface GroupCtx {
  name: string;
  value: string | null;
  onChange: (value: string) => void;
}
const Ctx = createContext<GroupCtx | null>(null);

/**
 * Accessible radio group: <fieldset>+<legend>, native radio inputs (so Tab/Arrow/Space work as
 * the platform expects). Prefer for 2-5 mutually exclusive options (Stitch decision cards).
 */
export function RadioCardGroup({
  legend,
  value,
  onChange,
  children,
  hideLegend = false,
}: {
  legend: string;
  value: string | null;
  onChange: (value: string) => void;
  children: ReactNode;
  hideLegend?: boolean;
}) {
  const name = useId();
  return (
    <Ctx.Provider value={{ name, value, onChange }}>
      <fieldset className="flex flex-col space-y-space-base border-0 p-0 m-0 min-w-0">
        <legend className={hideLegend ? "sr-only" : "font-label text-label text-ink mb-space-sm"}>
          {legend}
        </legend>
        {children}
      </fieldset>
    </Ctx.Provider>
  );
}

export function RadioCard({
  value,
  title,
  description,
  badge,
  icon,
  indicator = "right",
}: {
  value: string;
  title: string;
  description?: ReactNode;
  /** e.g. "Recommended starting point" */
  badge?: string;
  /** Material Symbols name */
  icon?: string;
  /** Side of the selection indicator. Stitch uses the left in anchor / review screens, the right elsewhere. */
  indicator?: "left" | "right";
}) {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("RadioCard must be used inside RadioCardGroup");
  const selected = ctx.value === value;
  const marker =
    indicator === "left" ? (
      <span
        aria-hidden="true"
        data-indicator="left"
        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
          selected ? "bg-primary" : "bg-surface-subtle border border-field-border"
        }`}
      >
        {selected && <span className="w-2 h-2 rounded-full bg-on-primary" />}
      </span>
    ) : (
      <span
        aria-hidden="true"
        data-indicator="right"
        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
          selected ? "bg-primary" : "bg-surface border border-field-border"
        }`}
      >
        {selected && (
          <span className="material-symbols-outlined text-on-primary text-[16px]">check</span>
        )}
      </span>
    );
  return (
    <label className="relative block cursor-pointer select-none">
      <input
        type="radio"
        name={ctx.name}
        value={value}
        checked={selected}
        onChange={() => ctx.onChange(value)}
        className="peer sr-only"
      />
      <div
        className={`flex flex-col min-h-12 p-space-base rounded-xl transition-all duration-150 peer-focus-visible:shadow-[0_0_0_2px_#1d2433,0_0_0_5px_#ffd966,0_0_0_6px_#1d2433] ${
          selected ? "bg-surface shadow-sm" : "bg-surface-subtle hover:bg-surface"
        }`}
      >
        {badge && (
          <span className="mb-space-sm self-start inline-flex items-center px-space-sm py-0.5 rounded-full bg-secondary-container text-on-secondary-container font-fine-print text-fine-print font-medium">
            {badge}
          </span>
        )}
        <div className="flex items-start gap-space-base">
          {indicator === "left" && marker}
          <div className="flex flex-col space-y-space-xs flex-1 min-w-0">
            <span className="flex items-center gap-space-xs font-headline-sm text-headline-sm text-ink">
              {icon && (
                <span
                  className="material-symbols-outlined text-[18px] text-ink-muted"
                  aria-hidden="true"
                >
                  {icon}
                </span>
              )}
              {title}
            </span>
            {description && (
              <div className="font-body-sm text-body-sm text-ink-muted">{description}</div>
            )}
          </div>
          {indicator === "right" && marker}
        </div>
      </div>
    </label>
  );
}
