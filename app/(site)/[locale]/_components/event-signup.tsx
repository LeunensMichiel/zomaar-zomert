import { Button } from "@components/ui/button";
import type { Locale } from "@lib/i18n/routing";
import { type EventGates, getSignupState } from "@lib/models";
import { ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ComponentProps } from "react";

type Props = Pick<
  ComponentProps<typeof Button>,
  "variant" | "size" | "className"
> & { event: EventGates; locale: Locale };

/** Nothing for events that are over or only take sign-ups on site. */
export async function EventSignup({ event, locale, ...button }: Props) {
  const state = getSignupState(event);
  if (state === "none") return null;
  const t = await getTranslations({ locale, namespace: "common.signup" });

  return (
    <Button
      as="a"
      {...button}
      {...(state === "open" && {
        href: event.signupUrl ?? undefined,
        target: "_blank",
        rel: "noreferrer noopener",
      })}
      disabled={state !== "open"}
      sticker
      iconRight={<ChevronRight />}
    >
      {t(state)}
    </Button>
  );
}
