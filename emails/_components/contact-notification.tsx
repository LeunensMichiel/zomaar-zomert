import type { ContactMessage } from "@lib/contact-form";
import { type Locale, routing } from "@lib/i18n/routing";
import type { Brand } from "@lib/sites";
import { Fragment, type ReactNode } from "react";
import { Heading, Link, Section, Text } from "react-email";

import { EMAIL_BRANDS } from "../brands";
import { getEmailTranslator } from "../messages";
import { EmailLayout, FooterText } from "./email-layout";

type Props = {
  brand: Brand;
  message: ContactMessage;
  /** The language the visitor used the site in. */
  visitorLocale: Locale;
  assetsUrl?: string;
};

// The crew reads this one, so it is always in Dutch.
const LOCALE = routing.defaultLocale;

export function ContactNotification({
  brand,
  message,
  visitorLocale,
  assetsUrl,
}: Props) {
  const t = getEmailTranslator(LOCALE);
  const { naam, email, telefoon, onderwerp, bericht } = message;
  const language = new Intl.DisplayNames(LOCALE, { type: "language" });

  const rows: [label: string, value: ReactNode][] = [
    [t("emails.notification.name"), naam],
    [
      t("emails.notification.email"),
      <Link
        key="email"
        href={`mailto:${encodeURIComponent(email).replace("%40", "@")}`}
        className="text-ink underline"
      >
        {email}
      </Link>,
    ],
  ];
  if (telefoon) rows.push([t("emails.notification.phone"), telefoon]);
  rows.push([t("emails.notification.language"), language.of(visitorLocale)]);

  return (
    <EmailLayout
      brand={brand}
      locale={LOCALE}
      subject={onderwerp}
      preview={bericht}
      header="strip"
      assetsUrl={assetsUrl}
      footer={
        <FooterText>
          {t("emails.notification.source", {
            site: new URL(EMAIL_BRANDS[brand].url).host,
          })}
        </FooterText>
      }
    >
      <Heading className="font-display mt-2 mb-5 text-[28px] leading-tight font-bold [overflow-wrap:anywhere] sm:text-[34px]">
        {onderwerp}
      </Heading>
      <table cellPadding="0" cellSpacing="0" data-text-format="dataTable">
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <th
                scope="row"
                className="font-display py-1 pr-5 text-left align-top text-base font-bold"
              >
                {label}
              </th>
              <td className="py-1 text-left align-top text-base [overflow-wrap:anywhere]">
                {value}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <Section className="border-ink mt-6 border-2 border-solid bg-white p-5">
        <Text className="m-0 text-base [overflow-wrap:anywhere]">
          {bericht.split("\n").map((line, i) => (
            <Fragment key={i}>
              {i > 0 && <br />}
              {line}
            </Fragment>
          ))}
        </Text>
      </Section>
      <Text className="mt-5 mb-0 text-base">
        {t("emails.notification.reply", { name: naam })}
      </Text>
    </EmailLayout>
  );
}
