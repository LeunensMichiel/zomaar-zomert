"use client";

import {
  TurnstileChallenge,
  type TurnstileHandle,
} from "@components/turnstile-challenge";
import { Button } from "@components/ui/button";
import { Input } from "@components/ui/input";
import { Textarea } from "@components/ui/textarea";
import {
  CONTACT_LIMITS,
  type ContactFormValues,
  EMAIL_PATTERN,
  submitContactForm,
} from "@lib/contact-form";
import { ChevronRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useForm } from "react-hook-form";

import { useSnow } from "./snow";

type Status = "idle" | "sending" | "sent" | "failed";

const showOnMount = (el: HTMLElement | null) => {
  el?.focus({ preventScroll: true });
  el?.scrollIntoView({ block: "nearest" });
};

export function WintertContactForm({
  email,
  successArt,
  errorArt,
}: {
  email?: string;
  successArt: ReactNode;
  errorArt: ReactNode;
}) {
  const t = useTranslations("wintert.contact");
  const tForm = useTranslations("contact.form");
  const locale = useLocale();
  const snow = useSnow();
  const reduceMotion = useReducedMotion();
  const [status, setStatus] = useState<Status>("idle");
  const challenge = useRef<TurnstileHandle>(null);
  const {
    register,
    handleSubmit,
    reset,
    setFocus,
    formState: { errors },
  } = useForm<ContactFormValues>({
    defaultValues: { onderwerp: "Zomaar Wintert" },
  });

  const onSubmit = async (values: ContactFormValues) => {
    setStatus("sending");
    try {
      await submitContactForm(values, locale, await challenge.current?.solve());
      reset();
      setStatus("sent");
      for (let i = 0; i < 7; i++) {
        snow.burst(
          window.innerWidth * (0.2 + i * 0.1),
          window.innerHeight * 0.45,
          16,
          0,
          -420,
          520,
        );
      }
    } catch (error) {
      console.error(error);
      setStatus("failed");
    }
  };

  if (status === "sent") {
    return (
      <motion.div
        ref={showOnMount}
        role="status"
        tabIndex={-1}
        initial={reduceMotion ? false : { scale: 0.9, rotate: -3 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className="-m-5 flex min-h-[30rem] flex-col justify-end overflow-clip p-5 outline-none md:-m-10 md:p-10"
      >
        <motion.div
          initial={reduceMotion ? false : { x: 180, rotate: 10 }}
          animate={{ x: 0, rotate: 0 }}
          transition={{ type: "spring", stiffness: 170, damping: 12 }}
          className="-mr-24 self-end md:-mr-36"
        >
          {successArt}
        </motion.div>
        <p className="font-headline mt-6 text-[2.5rem] leading-none uppercase md:text-[3.3rem]">
          {t("successTitle")}
        </p>
        <p className="mt-3 max-w-[36ch] text-lg">{t("success")}</p>
        <button
          type="button"
          onClick={() => {
            // The form has to be back before its first field can take focus.
            flushSync(() => {
              setStatus("idle");
            });
            setFocus("naam");
          }}
          className="font-display text-winter-purple-deep mt-5 w-fit cursor-pointer text-lg font-bold uppercase underline decoration-2 underline-offset-4 hover:text-blue-900"
        >
          {t("again")}
        </button>
      </motion.div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(event) => handleSubmit(onSubmit)(event)}
      className="grid gap-3"
    >
      <input type="hidden" {...register("onderwerp")} />
      <label className="hidden" aria-hidden="true">
        Don&apos;t fill this out if you&apos;re human:
        <input tabIndex={-1} autoComplete="off" {...register("bot-field")} />
      </label>
      <Input
        label={tForm("name.label")}
        type="text"
        autoComplete="name"
        placeholder={t("namePlaceholder")}
        maxLength={CONTACT_LIMITS.naam}
        error={errors.naam}
        {...register("naam", { required: tForm("name.error") })}
      />
      <div className="grid gap-3 md:grid-cols-2 md:gap-5">
        <Input
          label={tForm("email.label")}
          type="email"
          autoComplete="email"
          placeholder={t("emailPlaceholder")}
          maxLength={CONTACT_LIMITS.email}
          error={errors.email}
          {...register("email", {
            required: tForm("email.error"),
            pattern: { value: EMAIL_PATTERN, message: tForm("email.error") },
          })}
        />
        <Input
          label={tForm("phone.label")}
          type="tel"
          autoComplete="tel"
          placeholder={tForm("phone.placeholder")}
          maxLength={CONTACT_LIMITS.telefoon}
          {...register("telefoon")}
        />
      </div>
      <Textarea
        label={tForm("message.label")}
        placeholder={tForm("message.placeholder")}
        maxLength={CONTACT_LIMITS.bericht}
        error={errors.bericht}
        className="lg:min-h-[clamp(10rem,12vw,15rem)]"
        {...register("bericht", { required: tForm("message.error") })}
      />

      {status === "failed" && (
        <motion.div
          role="alert"
          initial={reduceMotion ? false : { x: 0 }}
          animate={reduceMotion ? {} : { x: [0, -12, 10, -7, 4, 0] }}
          transition={{ duration: 0.5 }}
          className="relative grid border-2 border-gray-900 bg-yellow-400 md:grid-cols-[1fr_13rem]"
        >
          <div className="p-5">
            <p className="font-headline text-[2rem] leading-none uppercase">
              {t("errorTitle")}
            </p>
            <p className="mt-2 text-base">{t("error")}</p>
            {email && (
              <p className="mt-2 text-base">
                {t("mail")}{" "}
                <a
                  href={`mailto:${email}`}
                  className="block font-bold wrap-anywhere text-gray-900 underline underline-offset-2 hover:text-blue-900"
                >
                  {email}
                </a>
              </p>
            )}
          </div>
          <div className="bg-winter-turquoise flex items-end border-gray-900 max-md:border-t-2 md:border-l-2">
            {errorArt}
          </div>
        </motion.div>
      )}

      <TurnstileChallenge ref={challenge} />

      <Button
        type="submit"
        size="lg"
        variant="winter-purple"
        sticker
        iconRight={<ChevronRight />}
        loading={status === "sending"}
        disabled={status === "sending"}
        className="mt-1 justify-self-start"
      >
        {tForm("button")}
      </Button>
    </form>
  );
}
