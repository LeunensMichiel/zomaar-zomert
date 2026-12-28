import { type Locale, routing } from "@lib/i18n/routing";
import { getEdition } from "@lib/models";
import { type Brand, SITE_URL, WINTERT_URL } from "@lib/sites";
import { getWintertDate, isWintertUpcoming } from "@lib/wintert";
import { Button, Heading, Link, Section, Text } from "react-email";

import type { WintertEdition } from "@/sanity/lib/types";

import { EMAIL_BRANDS } from "../brands";
import { getEmailTranslator } from "../messages";
import { DateStickers } from "./date-stickers";
import { EmailLayout, FooterText } from "./email-layout";

type Props = {
  brand: Brand;
  locale: Locale;
  /** From Sanity; only used for the wintert brand. */
  wintert?: Pick<WintertEdition, "startsAt" | "endsAt" | "venue"> | null;
  assetsUrl?: string;
};

const getInfoUrl = (brand: Brand, locale: Locale) =>
  brand === "wintert"
    ? `${WINTERT_URL}/${locale}#info`
    : `${SITE_URL}/${locale}${routing.pathnames["/info"][locale]}`;

/** The next edition, or null once this winter's is over. */
const getEvent = ({ brand, locale, wintert = null, assetsUrl }: Props) => {
  const t = getEmailTranslator(locale);

  if (brand === "wintert") {
    if (!isWintertUpcoming(wintert)) return null;
    const { day, month, time } = getWintertDate(wintert.startsAt, locale);
    return {
      date: `${day} ${month}`,
      place: `${wintert.venue}, ${t("wintert.hero.from", { time })}`,
      price: t("wintert.hero.free"),
      signOff: t("emails.confirmation.wintert.signOff"),
    };
  }

  const { year, friday, saturday, sunday } = getEdition();
  const month = new Intl.DateTimeFormat(locale, { month: "long" }).format(
    new Date(`${sunday}T12:00:00`),
  );
  return {
    date: (
      <DateStickers
        days={[friday, saturday, sunday].map((date) => date.slice(-2))}
        month={`${month} ${String(year)}`}
        assetsUrl={assetsUrl}
      />
    ),
    place: t("emails.confirmation.zomert.place"),
    price: t("emails.confirmation.zomert.price"),
    signOff: null,
  };
};

// Says nothing the visitor typed: anyone can enter a stranger's address, so an
// echo would let them send that stranger any text from our domain.
export function ContactConfirmation(props: Props) {
  const { brand, locale, assetsUrl } = props;
  const t = getEmailTranslator(locale);
  const { url } = EMAIL_BRANDS[brand];
  const event = getEvent(props);
  const body = [t(`emails.confirmation.${brand}.body`), event?.signOff]
    .filter(Boolean)
    .join(" ");

  return (
    <EmailLayout
      brand={brand}
      locale={locale}
      subject={t("emails.confirmation.subject")}
      preview={body}
      header="hero"
      assetsUrl={assetsUrl}
      footer={
        <>
          <FooterText>{t("emails.confirmation.why")}</FooterText>
          <Link
            href={`${url}/${locale}`}
            className="font-display mt-4 inline-block text-base font-bold text-white uppercase underline"
          >
            {new URL(url).host}
          </Link>
        </>
      }
      band={
        event && (
          <>
            <Heading
              as="h2"
              className={`font-headline text-band-title m-0 leading-none font-bold uppercase ${
                brand === "wintert"
                  ? "text-[42px] sm:text-[56px]"
                  : "text-[34px] sm:text-[42px]"
              }`}
            >
              {event.date}
            </Heading>
            <Text className="font-display mt-3 mb-0 text-lg font-bold uppercase">
              {event.place}
              <br />
              {event.price}
            </Text>
            <Text className="mt-5 mb-5 text-base">
              {t("emails.confirmation.answers")}
            </Text>
            <Button
              href={getInfoUrl(brand, locale)}
              className="bg-button text-button-ink border-ink font-display border-2 border-solid px-6 py-3.5 text-lg font-bold uppercase [box-shadow:5px_5px_0_#1a1a1a]"
            >
              {t("emails.confirmation.cta")}
            </Button>
          </>
        )
      }
    >
      <Section
        align="left"
        width="auto"
        className={
          brand === "wintert"
            ? "[transform:rotate(-2deg)]"
            : "[transform:rotate(2deg)]"
        }
      >
        <Heading className="font-headline bg-title-block text-title m-0 px-4 pt-2 pb-3 text-[46px] leading-none font-bold uppercase sm:px-5 sm:text-[64px]">
          {t.rich(`emails.confirmation.${brand}.title`, {
            br: () => <br />,
          })}
        </Heading>
      </Section>
      <Section>
        <Text className="mt-6 mb-0 text-lg">{body}</Text>
        <Text className="mt-4 mb-0 text-lg font-bold">
          {t("emails.confirmation.reply")}
        </Text>
      </Section>
    </EmailLayout>
  );
}
