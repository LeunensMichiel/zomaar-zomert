/** The video id in any YouTube link: watch, youtu.be, embed or shorts. */
export const getYoutubeId = (link: string): string | null => {
  const url = URL.parse(link);
  if (!url) return null;
  if (url.hostname === "youtu.be") return url.pathname.slice(1) || null;
  if (!/(^|\.)youtube(-nocookie)?\.com$/.test(url.hostname)) return null;
  const [kind, id = null] = url.pathname.split("/").filter(Boolean);
  return (
    url.searchParams.get("v") ??
    (kind === "embed" || kind === "shorts" ? id : null)
  );
};
