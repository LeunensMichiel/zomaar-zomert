import { FitText } from "@components/fit-text";
import { cn } from "@lib/utils";
import Image from "next/image";
import type { ComponentProps, ReactNode } from "react";

import type { Partner } from "@/sanity/lib/types";

/** The logo, or the name for partners without one. */
export function PartnerLogo({
  partner,
  className,
  nameClassName,
}: {
  partner: Partner;
  className?: string;
  nameClassName?: string;
}) {
  const { url, width, height, alt } = partner.logo ?? {};
  if (!url || !width || !height) {
    return (
      <FitText
        text={partner.name}
        className={cn("font-display leading-none text-white", nameClassName)}
      />
    );
  }
  return (
    <Image
      src={url}
      alt={alt || partner.name}
      width={width}
      height={height}
      unoptimized
      className={cn("h-full w-full object-contain", className)}
    />
  );
}

/** Links to the partner's website, if there is one. */
export function PartnerLink({
  partner,
  children,
  ...props
}: Pick<ComponentProps<"a">, "className" | "style"> & {
  partner: Partner;
  children: ReactNode;
}) {
  return partner.website ? (
    <a
      {...props}
      href={partner.website}
      target="_blank"
      rel="noreferrer noopener"
    >
      {children}
    </a>
  ) : (
    <div {...props}>{children}</div>
  );
}
