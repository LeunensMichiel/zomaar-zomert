// Inlined by build.mjs into the generator page and the guide.
const STRIP_URL = "https://zomaarzomert.be/assets/signature/zomaar-zomert.png";

// Arial Narrow leads because classic Outlook shows Times when it lacks the first font.
// The others are the condensed faces of iOS and Android.
const CONDENSED =
  "'Arial Narrow','Avenir Next Condensed','Roboto Condensed',sans-serif-condensed,Arial,sans-serif";

// Numeric entities survive every charset a mail client may guess.
const escapeHtml = (value) =>
  value.replace(/[&<>"'\u0080-\u{10ffff}]/gu, (c) => `&#${c.codePointAt(0)};`);

const toTel = (phone) => {
  const digits = phone.replace(/\(0\)/g, "").replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return digits;
  if (digits.startsWith("00")) return `+${digits.slice(2)}`;
  return digits.replace(/^0/, "+32");
};

// Plain text gets no colour, so every client picks its own in light and dark. The role
// tag sets both text and background, so it stays readable on either.
// "inherit" has to be spelled out, or Safari adds black to whatever it copies.
// The link red is a touch lighter than Summer Red so it reads equally well on both.
// max-height keeps Apple Mail from showing a blocked image as a 430px square.
function signatureHtml({ name, role, phone }, strip = STRIP_URL) {
  const link = (href, label) =>
    `<a href="${href}" style="color:#e54017;font-weight:bold;text-decoration:none;white-space:nowrap;">${label}</a>`;
  const links = [
    phone && link(`tel:${toTel(phone)}`, escapeHtml(phone)),
    link("https://zomaarzomert.be", "zomaarzomert.be"),
    link("https://www.instagram.com/zomaarzomert/", "Instagram"),
    link("https://www.facebook.com/zomaarzomert", "Facebook"),
  ];
  // Classic Outlook drops the padding of inline text, so the spaces do that job.
  const tag = role
    ? `&nbsp; <span style="display:inline-block;padding:0 2px;background-color:#ffb600;color:#1a1a1a;font-family:${CONDENSED};font-size:13px;line-height:20px;font-weight:bold;text-transform:uppercase;">&nbsp;${escapeHtml(role)}&nbsp;</span>`
    : "";
  return (
    `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;color:inherit;">` +
    `<tr><td style="padding:0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:24px;">` +
    `<strong style="font-family:${CONDENSED};font-size:18px;line-height:24px;text-transform:uppercase;">${escapeHtml(name)}</strong>${tag}<br>` +
    `${links.filter(Boolean).join(`&nbsp; <span style="color:#ffb600;font-weight:bold;">/</span>&nbsp; `)}</td></tr>` +
    `<tr><td style="padding:8px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:21px;">` +
    `<a href="https://zomaarzomert.be" style="color:#e54017;text-decoration:none;"><img src="${strip}" width="430" height="158" alt="Zomaar Zomert" border="0" style="display:block;width:430px;max-width:100%;height:auto;max-height:158px;border:0;"></a>` +
    `</td></tr></table>`
  );
}

function signatureText({ name, role, phone }) {
  return [name, role, "Zomaar Zomert", phone, "zomaarzomert.be"]
    .filter(Boolean)
    .join("\n");
}
