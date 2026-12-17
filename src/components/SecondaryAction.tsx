import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "react-router-dom";

const BASE =
  "w-full min-h-12 px-space-base py-space-sm rounded-xl text-ink-muted hover:text-ink active:text-primary transition-colors inline-flex items-center justify-center gap-space-xs font-body-sm text-body-sm font-medium";

type ButtonProps = {
  children: ReactNode;
  to?: undefined;
} & ButtonHTMLAttributes<HTMLButtonElement>;
type LinkActionProps = { children: ReactNode; to: LinkProps["to"] } & Omit<
  LinkProps,
  "className" | "children"
>;

/** Quiet text action for customising / alternative routes. Must not compete with the primary action. */
export function SecondaryAction(props: ButtonProps | LinkActionProps) {
  if (props.to !== undefined) {
    const { children, ...rest } = props;
    return (
      <Link {...rest} className={BASE}>
        {children}
      </Link>
    );
  }
  const { children, type = "button", ...rest } = props;
  return (
    <button type={type} {...rest} className={BASE}>
      {children}
    </button>
  );
}
