"use client";

import { cn } from "@lib/utils";
import { useLocale } from "next-intl";
import {
  type Ref,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

type TurnstileApi = {
  render: (container: HTMLElement, options: Record<string, unknown>) => string;
  execute: (widgetId: string) => void;
  reset: (widgetId: string) => void;
  remove: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
// Cloudflare requires the script from this exact URL, never proxied or bundled.
const SCRIPT_URL =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
// Long enough for a visitor to finish an interactive challenge.
const CHALLENGE_TIMEOUT_MS = 120_000;

let scriptLoad: Promise<TurnstileApi> | undefined;

function loadTurnstile() {
  scriptLoad ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script");
    const fail = () => {
      scriptLoad = undefined;
      script.remove();
      reject(new Error("Turnstile did not load"));
    };
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      if (window.turnstile) resolve(window.turnstile);
      else fail();
    };
    script.onerror = fail;
    document.head.append(script);
  });
  return scriptLoad;
}

export type TurnstileHandle = {
  /** Null when there is no site key, or when the visitor didn't pass. */
  solve: () => Promise<string | null>;
};

export function TurnstileChallenge({ ref }: { ref: Ref<TurnstileHandle> }) {
  const locale = useLocale();
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<{ api: TurnstileApi; id: string } | null>(null);
  const settle = useRef<((token: string | null) => void) | null>(null);
  const [interactive, setInteractive] = useState(false);

  const ensureWidget = useCallback(async () => {
    const api = await loadTurnstile();
    if (widget.current || !container.current) return widget.current;

    const finish = (token: string | null) => {
      settle.current?.(token);
      settle.current = null;
    };
    const id = api.render(container.current, {
      sitekey: SITE_KEY,
      language: locale,
      theme: "light",
      size: "flexible",
      appearance: "interaction-only",
      execution: "execute",
      callback: finish,
      // Returning true marks the error handled, so Turnstile doesn't throw it.
      "error-callback": () => {
        finish(null);
        return true;
      },
      "expired-callback": () => {
        finish(null);
      },
      "timeout-callback": () => {
        finish(null);
      },
      "before-interactive-callback": () => {
        setInteractive(true);
      },
      "after-interactive-callback": () => {
        setInteractive(false);
      },
    });
    widget.current = { api, id };
    return widget.current;
  }, [locale]);

  useEffect(() => {
    // Most visitors never use the form, so the script waits for its first focus.
    const form = container.current?.closest("form");
    const prepare = () => {
      if (SITE_KEY) ensureWidget().catch(() => undefined);
    };
    form?.addEventListener("focusin", prepare, { once: true });

    return () => {
      form?.removeEventListener("focusin", prepare);
      settle.current?.(null);
      settle.current = null;
      widget.current?.api.remove(widget.current.id);
      widget.current = null;
    };
  }, [ensureWidget]);

  useImperativeHandle(
    ref,
    () => ({
      solve: async () => {
        if (!SITE_KEY) return null;
        // A script that failed on focus is fetched again here, so a retry can still pass.
        const current = await ensureWidget().catch(() => null);
        if (!current) return null;

        settle.current?.(null);
        const token = new Promise<string | null>((resolve) => {
          settle.current = resolve;
          setTimeout(() => {
            if (settle.current !== resolve) return;
            settle.current = null;
            resolve(null);
          }, CHALLENGE_TIMEOUT_MS);
        });
        // Tokens are single-use: every send starts a fresh challenge.
        current.api.reset(current.id);
        current.api.execute(current.id);
        return token;
      },
    }),
    [ensureWidget],
  );

  return <div ref={container} className={cn(interactive && "my-2")} />;
}
