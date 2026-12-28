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
import { ChevronRight, MailCheck } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";

type Status = "idle" | "sending" | "sent" | "failed";

export function Form({ email }: { email?: string }) {
  const t = useTranslations("contact");
  const locale = useLocale();
  const reduceMotion = useReducedMotion();
  const [status, setStatus] = useState<Status>("idle");
  const challenge = useRef<TurnstileHandle>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormValues>();

  const onSubmit = async (values: ContactFormValues) => {
    setStatus("sending");
    try {
      await submitContactForm(values, locale, await challenge.current?.solve());
      setStatus("sent");
    } catch (error) {
      console.error(error);
      setStatus("failed");
    }
  };

  if (status === "sent") {
    return (
      <motion.div
        role="status"
        aria-live="polite"
        initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="shadow-sticker flex flex-col items-center gap-5 border-2 border-gray-900 bg-pink-50 px-6 py-12 text-center"
      >
        <motion.span
          initial={reduceMotion ? false : { rotate: -8, scale: 0.6 }}
          animate={{ rotate: -4, scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 16,
            delay: 0.1,
          }}
          className="shadow-sticker-sm flex size-16 items-center justify-center border-2 border-gray-900 bg-gray-900 text-white md:size-20"
        >
          <MailCheck className="size-8 md:size-10" strokeWidth={2.25} />
        </motion.span>
        <div>
          <p className="font-display text-2xl font-bold tracking-tight text-gray-900 md:text-3xl">
            {t("form.successTitle")}
          </p>
          <p className="mx-auto mt-2 max-w-xs text-base text-gray-700">
            {t("form.success")}
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <form
      className="grid items-start gap-4"
      onSubmit={(event) => handleSubmit(onSubmit)(event)}
    >
      <label className="hidden" aria-hidden="true">
        Don&apos;t fill this out if you&apos;re human:
        <input tabIndex={-1} autoComplete="off" {...register("bot-field")} />
      </label>
      <Input
        label={t("form.name.label")}
        type="text"
        placeholder={t("form.name.placeholder")}
        maxLength={CONTACT_LIMITS.naam}
        error={errors.naam}
        {...register("naam", { required: t("form.name.error") })}
      />
      <Input
        label={t("form.email.label")}
        type="email"
        placeholder={t("form.email.placeholder")}
        maxLength={CONTACT_LIMITS.email}
        error={errors.email}
        {...register("email", {
          required: t("form.email.error"),
          pattern: { value: EMAIL_PATTERN, message: t("form.email.error") },
        })}
      />
      <Input
        label={t("form.phone.label")}
        type="tel"
        placeholder={t("form.phone.placeholder")}
        maxLength={CONTACT_LIMITS.telefoon}
        {...register("telefoon")}
      />
      <Input
        label={t("form.subject.label")}
        type="text"
        placeholder={t("form.subject.placeholder")}
        maxLength={CONTACT_LIMITS.onderwerp}
        error={errors.onderwerp}
        {...register("onderwerp", { required: t("form.subject.error") })}
      />
      <Textarea
        label={t("form.message.label")}
        placeholder={t("form.message.placeholder")}
        maxLength={CONTACT_LIMITS.bericht}
        error={errors.bericht}
        {...register("bericht", { required: t("form.message.error") })}
      />
      {status === "failed" && (
        <motion.div
          role="alert"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-2 border-gray-900 bg-pink-50 p-5 text-gray-900"
        >
          <p className="font-display text-xl font-bold tracking-tight">
            {t("form.errorTitle")}
          </p>
          <p className="mt-1 text-base text-gray-700">{t("form.error")}</p>
          {email && (
            <p className="mt-1 text-base text-gray-700">
              {t("form.errorMail")}{" "}
              <a
                href={`mailto:${email}`}
                className="hover:text-brand-500 font-bold wrap-anywhere text-gray-900 underline underline-offset-2"
              >
                {email}
              </a>
            </p>
          )}
        </motion.div>
      )}

      <TurnstileChallenge ref={challenge} />

      <Button
        type="submit"
        size="lg"
        variant="brand"
        sticker
        iconRight={<ChevronRight />}
        loading={status === "sending"}
        disabled={status === "sending"}
        className="mt-2 md:justify-self-start"
      >
        {t("form.button")}
      </Button>
    </form>
  );
}
