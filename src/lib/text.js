const WORDS_PER_MINUTE_READING = 238;
const WORDS_PER_MINUTE_SPEAKING = 150;

const STOP_WORDS = new Set(
  (
    "a about above after again against all am an and any are as at be because been before being below between both but by " +
    "can could did do does doing down during each few for from further had has have having he her here hers herself him " +
    "himself his how i if in into is it its itself just me more most my myself no nor not now of off on once only or other " +
    "our ours ourselves out over own same she should so some such than that the their theirs them themselves then there " +
    "these they this those through to too under until up very was we were what when where which while who whom why will " +
    "with would you your yours yourself yourselves also get got like one will just really much many may might must shall " +
    "it's i'm don't can't won't isn't aren't wasn't weren't didn't doesn't you're we're they're that's there's let's"
  ).split(" ")
);

const SMALL_WORDS = new Set(
  "a an and as at but by en for if in nor of on or per the to up via vs".split(" ")
);

export function countWords(text) {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

// Counts code points so an emoji is one character, not two UTF-16 units.
export function countCharacters(text) {
  return Array.from(text).length;
}

export function countCharactersNoSpaces(text) {
  return Array.from(text.replace(/\s/g, "")).length;
}

export function splitSentences(text) {
  return text
    .split(/(?<=[.!?…])["'”’)\]]*\s+|\n+/u)
    .map((s) => s.trim())
    .filter((s) => /[\p{L}\p{N}]/u.test(s));
}

export function countSentences(text) {
  return splitSentences(text).length;
}

export function countParagraphs(text) {
  return text.split(/\n\s*\n/).filter((p) => p.trim()).length;
}

/** Seconds needed to read or say `words` words. */
export function readingSeconds(words) {
  return Math.round((words / WORDS_PER_MINUTE_READING) * 60);
}

export function speakingSeconds(words) {
  return Math.round((words / WORDS_PER_MINUTE_SPEAKING) * 60);
}

export function formatDuration(seconds) {
  if (seconds === 0) return "0 sec";
  if (seconds < 60) return `${seconds} sec`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

function tokens(text) {
  return (text.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).map((w) =>
    w.replace(/’/g, "'").replace(/['-]+$/, "")
  );
}

/** Most repeated meaningful words, ignoring stop words, numbers and words under 3 letters. */
export function topKeywords(text, limit = 8) {
  const words = tokens(text);
  const counts = new Map();
  for (const w of words) {
    if (w.length < 3 || STOP_WORDS.has(w) || /^\d+$/.test(w)) continue;
    counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  const total = countWords(text);
  return [...counts]
    .filter(([, count]) => count > 1)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([word, count]) => ({ word, count, density: (count / total) * 100 }));
}

function syllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const groups = w
    .replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "")
    .replace(/^y/, "")
    .match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups?.length ?? 0);
}

const READABILITY_BANDS = [
  [90, "Very easy"],
  [80, "Easy"],
  [70, "Fairly easy"],
  [60, "Plain English"],
  [50, "Fairly difficult"],
  [30, "Difficult"],
  [-Infinity, "Very difficult"],
];

/** Flesch reading ease (0–100, higher is easier). Null until there's enough English text to judge. */
export function readability(text) {
  const words = tokens(text).filter((w) => /[a-z]/.test(w));
  const sentences = countSentences(text);
  if (words.length < 20 || sentences === 0) return null;
  const syllableCount = words.reduce((sum, w) => sum + syllables(w), 0);
  const raw = 206.835 - 1.015 * (words.length / sentences) - 84.6 * (syllableCount / words.length);
  const score = Math.round(Math.min(100, Math.max(0, raw)));
  return { score, label: READABILITY_BANDS.find(([min]) => score >= min)[1] };
}

export function longSentences(text, maxWords = 25) {
  return splitSentences(text)
    .map((sentence) => ({ sentence, words: countWords(sentence) }))
    .filter((s) => s.words > maxWords);
}

const capitalize = (word) => word.replace(/\p{L}/u, (c) => c.toUpperCase());

export function toTitleCase(text) {
  return text
    .split("\n")
    .map((line) => {
      const parts = line.toLowerCase().split(/(\s+)/);
      const wordIdx = parts.flatMap((p, i) => (/\S/.test(p) ? [i] : []));
      const first = wordIdx[0];
      const last = wordIdx[wordIdx.length - 1];
      return parts
        .map((p, i) => {
          if (!/\S/.test(p)) return p;
          if (i !== first && i !== last && SMALL_WORDS.has(p.replace(/[^\p{L}]/gu, ""))) return p;
          return capitalize(p);
        })
        .join("");
    })
    .join("\n");
}

export function toSentenceCase(text) {
  return text
    .toLowerCase()
    .replace(/(^|[.!?…]["'”’)\]]*\s+|\n\s*)(\P{L}*)(\p{L})/gu, (_, before, lead, letter) => before + lead + letter.toUpperCase())
    .replace(/\bi\b/g, "I");
}

export function tidySpaces(text) {
  return text
    .replace(/[ \t]+/g, " ")
    .replace(/ ?\n ?/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function removeLineBreaks(text) {
  return text.replace(/[ \t]*(\r?\n)+[ \t]*/g, " ").trim();
}
