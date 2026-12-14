/**
 * Simulované dáta prototypu. Aplikácia nemá server: komentáre sa generujú
 * deterministicky z odkazu, takže rovnaký odkaz dá vždy rovnaké komentáre.
 */
import seedComments from "./comments.json";
import { daysBefore } from "../lib/dates";
import type { Network } from "../lib/networks";

export type Comment = {
  id: string;
  author: string;
  text: string;
  /** ISO dátum. */
  date: string;
  reply: boolean;
};

export type Download = {
  id: string;
  url: string;
  network: Network;
  title: string;
  /** Celkový počet komentárov pri príspevku. */
  totalComments: number;
  /** Koľko komentárov sa stiahlo (menej, ak používateľ sťahovanie prerušil). */
  downloadedComments: number;
  downloadedAt: string;
  exports: number;
};

/** Príspevky so známym výsledkom pre ukážkové scenáre z testovania. */
export const DEMO_POSTS: Record<string, { title?: string; total?: number; private?: boolean }> = {
  C8xYz12AbCd: { title: "kampaň SportLine SK", total: 300 },
  Dk3Pr1vAt9X: { private: true },
};

/** Ukážkový odkaz, ktorý tlačidlo „Vložiť odkaz“ použije, ak prehliadač nedovolí čítať schránku. */
export const DEMO_LINK = "https://www.instagram.com/p/C8xYz12AbCd/";

/** Ukážka už stiahnutého príspevku bez komentárov (problémový stav). */
export const INITIAL_DOWNLOADS: Download[] = [
  {
    id: "reddit-1k7x2qp",
    url: "https://www.reddit.com/r/Slovakia/comments/1k7x2qp/",
    network: "Reddit",
    title: "diskusia v r/Slovakia",
    totalComments: 0,
    downloadedComments: 0,
    downloadedAt: "2026-11-10T18:20:00.000Z",
    exports: 0,
  },
];

const AUTHORS = [
  "Jana P.",
  "Michal S.",
  "Katarína V.",
  "Martin D.",
  "Simona L.",
  "Lukáš T.",
  "Ema H.",
  "Patrik O.",
  "Veronika N.",
  "Samuel K.",
  "Natália B.",
  "Adam Č.",
  "Kristína F.",
  "Dominik Ž.",
  "Barbora G.",
  "Filip M.",
  "Lenka R.",
  "Juraj Š.",
  "Monika J.",
  "Tomáš K.",
];

const TEXTS = [
  "Super video, kedy bude ďalšie?",
  "Cena je podľa mňa v poriadku, kvalita sa platí.",
  "Je to dostupné aj v Košiciach?",
  "Kúpil som minulý týždeň, zatiaľ spokojnosť.",
  "Dúfam, že bude aj zľava pre študentov.",
  "Hudba v reklame je skvelá, ako sa volá tá pesnička?",
  "Moc drahé, za tú cenu si kúpim niečo iné.",
  "Dodanie trvalo len dva dni, odporúčam.",
  "Prečo nie je aj v iných farbách?",
  "Na fotke to vyzerá lepšie ako naživo.",
  "Konečne niečo slovenské, držím palce!",
  "Aká je veľkosť? Beriem bežne M.",
  "Reklama je fajn, ale cena ma odrádza.",
  "Mám to už rok a stále drží.",
  "Kto ide na akciu do predajne v sobotu?",
  "Zákaznícka podpora mi odpísala do hodiny, palec hore.",
];

const REPLIES = [
  "Súhlasím s tebou.",
  "Presne toto som chcel napísať.",
  "Mne to prišlo včas, asi záleží od kuriéra.",
  "Skús sa opýtať priamo v predajni.",
  "Tiež by som privítal nižšiu cenu.",
];

/** Jednoduchý deterministický generátor (mulberry32), aby boli dáta pri každom načítaní rovnaké. */
function random(seed: number) {
  let t = seed;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Počet komentárov pri príspevku, ktorý nie je medzi ukážkovými. */
export function totalCommentsFor(postId: string): number {
  return DEMO_POSTS[postId]?.total ?? 40 + (hash(postId) % 220);
}

/** Vygeneruje komentáre stiahnutého príspevku. Prvé komentáre ukážky sú tie z testovania. */
export function generateComments(download: Download): Comment[] {
  const next = random(hash(download.id));
  const count = download.downloadedComments;
  const comments: Comment[] = [];
  const known = download.id === "instagram-C8xYz12AbCd" ? seedComments : [];
  known.slice(0, count).forEach((seed, index) => {
    comments.push({
      id: `${download.id}-${index}`,
      author: seed.author,
      text: seed.text,
      date: daysBefore(download.downloadedAt, seed.daysBeforeDownload).toISOString(),
      reply: seed.reply,
    });
  });
  for (let index = comments.length; index < count; index += 1) {
    const previous = comments[index - 1];
    const isReply = Boolean(previous) && !previous.reply && next() < 0.25;
    const daysAgo = isReply
      ? Math.max(
          0,
          (Date.parse(download.downloadedAt) - Date.parse(previous.date)) / 86400000 - next(),
        )
      : next() * 28;
    comments.push({
      id: `${download.id}-${index}`,
      author: AUTHORS[Math.floor(next() * AUTHORS.length)],
      text: isReply
        ? REPLIES[Math.floor(next() * REPLIES.length)]
        : TEXTS[Math.floor(next() * TEXTS.length)],
      date: daysBefore(download.downloadedAt, daysAgo).toISOString(),
      reply: isReply,
    });
  }
  return comments;
}
