export type Network = "Facebook" | "Instagram" | "X" | "Reddit";

export const SUPPORTED_NETWORKS: Network[] = ["Facebook", "Instagram", "X", "Reddit"];

export type LinkCheck =
  | { ok: true; url: string; network: Network; postId: string }
  | { ok: false; reason: "empty" | "invalid" | "unsupported"; message: string };

const UNSUPPORTED_NAMES: Record<string, string> = {
  "linkedin.com": "LinkedInu",
  "tiktok.com": "TikToku",
  "youtube.com": "YouTubu",
  "youtu.be": "YouTubu",
  "threads.net": "Threads",
  "pinterest.com": "Pinterestu",
};

const INVALID_MESSAGE =
  "Toto nevyzerá ako odkaz na príspevok. Skontroluj, či si skopíroval celý odkaz.";

/** Doplní https://, ak používateľ vložil odkaz bez neho (napr. instagram.com/p/…). */
function toUrl(value: string): URL | null {
  const trimmed = value.trim();
  const withProtocol = /^[a-z]+:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withProtocol);
    return url.hostname.includes(".") ? url : null;
  } catch {
    return null;
  }
}

function networkFromHost(host: string): Network | null {
  if (host === "facebook.com" || host.endsWith(".facebook.com") || host === "fb.com")
    return "Facebook";
  if (host === "instagram.com" || host.endsWith(".instagram.com")) return "Instagram";
  if (host === "x.com" || host === "twitter.com" || host.endsWith(".twitter.com")) return "X";
  if (host === "reddit.com" || host.endsWith(".reddit.com") || host === "redd.it") return "Reddit";
  return null;
}

/** Vráti identifikátor príspevku, ak cesta zodpovedá formátu odkazu na príspevok danej siete. */
function postIdFromPath(network: Network, url: URL): string | null {
  const path = url.pathname;
  const patterns: Record<Network, RegExp[]> = {
    Instagram: [/^\/(?:p|reel|tv)\/([A-Za-z0-9_-]{8,})\/?$/],
    Facebook: [
      /^\/[^/]+\/posts\/([A-Za-z0-9._-]+)\/?$/,
      /^\/(?:share\/p|reel|watch)\/([A-Za-z0-9._-]+)\/?$/,
      /^\/permalink\.php$/,
    ],
    X: [/^\/[A-Za-z0-9_]{1,15}\/status\/(\d{5,})\/?$/],
    Reddit: [/^\/r\/[A-Za-z0-9_]+\/comments\/([a-z0-9]{4,})(?:\/[^/]*)?\/?$/i],
  };
  for (const pattern of patterns[network]) {
    const match = path.match(pattern);
    if (match) return match[1] ?? url.searchParams.get("story_fbid") ?? path;
  }
  return null;
}

/** Overí vložený odkaz a rozpozná sieť. Hlášky sú v jazyku používateľa a hovoria, čo ďalej. */
export function checkLink(value: string): LinkCheck {
  if (!value.trim()) return { ok: false, reason: "empty", message: "" };
  const url = toUrl(value);
  if (!url) return { ok: false, reason: "invalid", message: INVALID_MESSAGE };
  const host = url.hostname.replace(/^(www|m|mobile|old)\./, "");
  const network = networkFromHost(host);
  if (!network) {
    const known = Object.entries(UNSUPPORTED_NAMES).find(([domain]) => host.endsWith(domain));
    const name = known ? `z ${known[1]}` : `zo stránky ${host}`;
    return {
      ok: false,
      reason: "unsupported",
      message: `Odkazy ${name} zatiaľ nepodporujeme. Komentáre vieme stiahnuť z Facebooku, Instagramu, X a Redditu.`,
    };
  }
  const postId = postIdFromPath(network, url);
  if (!postId) return { ok: false, reason: "invalid", message: INVALID_MESSAGE };
  return { ok: true, url: url.toString(), network, postId };
}

/** Rýchle rozpoznanie siete počas písania (bez kontroly celej cesty). */
export function detectNetwork(value: string): Network | null {
  const url = toUrl(value);
  return url ? networkFromHost(url.hostname.replace(/^(www|m|mobile|old)\./, "")) : null;
}

/** Skrátený zápis odkazu na zobrazenie, napr. instagram.com/p/C8xYz12AbCd */
export function shortLink(url: string): string {
  try {
    const parsed = new URL(url);
    return `${parsed.hostname.replace(/^www\./, "")}${parsed.pathname.replace(/\/$/, "")}`;
  } catch {
    return url;
  }
}

/** Tvar názvu siete v lokáli, napr. „na Instagrame“. */
export const NETWORK_LOCATIVE: Record<Network, string> = {
  Facebook: "na Facebooku",
  Instagram: "na Instagrame",
  X: "na X",
  Reddit: "na Reddite",
};
