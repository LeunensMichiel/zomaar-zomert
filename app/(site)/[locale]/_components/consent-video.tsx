"use client";

import { type CONSENT } from "@components/cookie-banner";
import { getLocalStorage } from "@lib/utils/storage";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const ReactPlayer = dynamic(() => import("react-player"), { ssr: false });

export function ConsentVideo({ youtubeId }: { youtubeId: string }) {
  const [consent, setConsent] = useState<CONSENT | undefined>(undefined);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is not SSR-safe
    setConsent(getLocalStorage<CONSENT>("cookie_consent", "pending"));
  }, []);

  return (
    <section className="section-y-sm bg-brand-500 w-full pt-10!">
      <div className="container-wide relative z-10">
        <div className="relative h-0 overflow-hidden pb-[56.25%]">
          <div className="absolute inset-0 z-[1] h-full w-full">
            {consent && consent !== "denied" && (
              <ReactPlayer
                width="100%"
                height="100%"
                controls
                src={`https://www.youtube.com/embed/${youtubeId}`}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
