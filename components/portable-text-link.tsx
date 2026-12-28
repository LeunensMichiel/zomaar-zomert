import { cn } from "@lib/utils";
import type { ReactNode } from "react";

/** The link mark of rich text from Sanity. */
export function PortableTextLink({
  value,
  className,
  children,
}: {
  value?: { href?: string };
  className?: string;
  children: ReactNode;
}) {
  const href = value?.href ?? "";
  const isExternal = /^(https?:|mailto:)/.test(href);
  return (
    <a
      href={href}
      {...(isExternal && { target: "_blank", rel: "noreferrer noopener" })}
      className={cn(
        "underline decoration-2 underline-offset-2 hover:decoration-4",
        className,
      )}
    >
      {children}
    </a>
  );
}
