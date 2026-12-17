import type { ElementType, ReactNode } from "react";

/** Stitch white card: rounded-2xl (16px), shadow-sm, p-6 (24px). */
export function SurfaceCard({
  children,
  as: Tag = "div",
  className = "",
  "aria-label": ariaLabel,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <Tag aria-label={ariaLabel} className={`bg-surface rounded-2xl shadow-sm p-6 ${className}`}>
      {children}
    </Tag>
  );
}
