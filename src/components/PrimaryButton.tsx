import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";

const BASE =
  "w-full min-h-12 h-12 rounded-[14px] bg-primary-container text-on-primary font-button text-button flex items-center justify-center gap-space-xs active:scale-[0.99] transition-transform shadow-sm disabled:opacity-60 disabled:cursor-not-allowed";

interface Common {
  children: ReactNode;
  /** Material Symbols name shown after the label (Stitch: arrow_forward) */
  trailingIcon?: string;
}

type ButtonProps = Common & ButtonHTMLAttributes<HTMLButtonElement> & { to?: undefined };
type LinkButtonProps = Common & Omit<LinkProps, "className" | "children"> & { to: LinkProps["to"] };

/** One dominant primary action per screen. Minimum height 48px. Pass `to` to render a router link. */
export function PrimaryButton(props: ButtonProps | LinkButtonProps) {
  const { children, trailingIcon } = props;
  const inner = (
    <>
      <span>{children}</span>
      {trailingIcon && (
        <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
          {trailingIcon}
        </span>
      )}
    </>
  );
  if (props.to !== undefined) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { children: _c, trailingIcon: _t, ...rest } = props;
    return (
      <Link {...rest} className={BASE}>
        {inner}
      </Link>
    );
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { children: _c, trailingIcon: _t, type = "button", ...rest } = props;
  return (
    <button type={type} {...rest} className={BASE}>
      {inner}
    </button>
  );
}
