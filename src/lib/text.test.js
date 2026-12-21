import { describe, expect, it } from "vitest";
import {
  countCharacters,
  countCharactersNoSpaces,
  countParagraphs,
  countSentences,
  countWords,
  formatDuration,
  longSentences,
  readability,
  readingSeconds,
  removeLineBreaks,
  speakingSeconds,
  tidySpaces,
  toSentenceCase,
  toTitleCase,
  topKeywords,
} from "./text";

describe("countWords", () => {
  it.each([
    ["", 0],
    ["     ", 0],
    ["\n\n\n", 0],
    [" \t \n ", 0],
    ["hello", 1],
    ["hello world", 2],
    ["hello    world", 2],
    ["hello\nworld", 2],
    ["hello\tworld", 2],
    ["  one two\n\nthree\tfour  ", 4],
    ["don't stop-me now", 3],
  ])("%j has %i words", (text, expected) => {
    expect(countWords(text)).toBe(expected);
  });
});

describe("characters", () => {
  it("counts every character including whitespace", () => {
    expect(countCharacters("")).toBe(0);
    expect(countCharacters("a b\n")).toBe(4);
  });

  it("counts an emoji as one character", () => {
    expect(countCharacters("hi 👍")).toBe(4);
  });

  it("can skip whitespace", () => {
    expect(countCharactersNoSpaces(" a b\n\tc 👍 ")).toBe(4);
  });
});

describe("sentences and paragraphs", () => {
  it("splits on terminators followed by space or a line break", () => {
    expect(countSentences("")).toBe(0);
    expect(countSentences("One. Two! Three? Four")).toBe(4);
    expect(countSentences('He said "hi." Then left.')).toBe(2);
    expect(countSentences("Pi is 3.14 today.")).toBe(1);
    expect(countSentences("Title\nBody line here.")).toBe(2);
    expect(countSentences("... !!!")).toBe(0);
  });

  it("counts paragraphs separated by blank lines", () => {
    expect(countParagraphs("")).toBe(0);
    expect(countParagraphs("one\ntwo")).toBe(1);
    expect(countParagraphs("one\n\n\ntwo\n \nthree")).toBe(3);
  });
});

describe("timing", () => {
  it("estimates reading and speaking time", () => {
    expect(readingSeconds(238)).toBe(60);
    expect(speakingSeconds(150)).toBe(60);
  });

  it.each([
    [0, "0 sec"],
    [12, "12 sec"],
    [89, "1 min"],
    [3600, "1 h 0 min"],
    [5430, "1 h 31 min"],
  ])("formats %i seconds as %s", (s, out) => {
    expect(formatDuration(s)).toBe(out);
  });
});

describe("topKeywords", () => {
  it("ranks repeated words, skipping stop words, short words and numbers", () => {
    const text = "React hooks make React apps simple. Hooks are great; react is fun. 2024 2024 to to to.";
    expect(topKeywords(text)).toEqual([
      { word: "react", count: 3, density: (3 / 17) * 100 },
      { word: "hooks", count: 2, density: (2 / 17) * 100 },
    ]);
  });

  it("treats curly and straight apostrophes the same and drops trailing punctuation", () => {
    expect(topKeywords("Kalash’s app. Kalash's app-")[0]).toMatchObject({ word: "app", count: 2 });
  });

  it("is empty with nothing repeated", () => {
    expect(topKeywords("every word here is unique")).toEqual([]);
  });
});

describe("readability", () => {
  it("needs at least 20 words", () => {
    expect(readability("Short text here.")).toBeNull();
  });

  it("scores simple text as easy and dense text as difficult", () => {
    const easy = "The cat sat on the mat. The dog ran to the park. We had fun in the sun. It was a good day.";
    const hard =
      "Notwithstanding considerable organisational complexities, interdepartmental collaboration facilitated unprecedented operational optimisation, substantially accelerating institutional transformation initiatives throughout multinational subsidiaries.";
    expect(readability(easy).score).toBeGreaterThanOrEqual(90);
    expect(readability(easy).label).toBe("Very easy");
    expect(readability(hard + " " + hard).score).toBeLessThan(30);
  });
});

describe("longSentences", () => {
  it("flags sentences over the word limit", () => {
    const long = Array.from({ length: 30 }, (_, i) => `w${i}`).join(" ") + ".";
    expect(longSentences(`Short one. ${long}`)).toEqual([{ sentence: long, words: 30 }]);
  });
});

describe("case tools", () => {
  it("title-cases each line, keeping small words lower except at the ends", () => {
    expect(toTitleCase("the lord OF the rings\nwhat it is for")).toBe("The Lord of the Rings\nWhat It Is For");
    expect(toTitleCase('"hello" world')).toBe('"Hello" World');
  });

  it("sentence-cases after terminators and line breaks", () => {
    expect(toSentenceCase("HELLO THERE. i AM HERE! what?\nnew LINE")).toBe("Hello there. I am here! What?\nNew line");
    expect(toSentenceCase('he said "hi." "then" left')).toBe('He said "hi." "Then" left');
  });
});

describe("whitespace tools", () => {
  it("tidies spaces and blank lines", () => {
    expect(tidySpaces("  a   b \t c \n\n\n\n d  \n e ")).toBe("a b c\n\nd\ne");
  });

  it("joins lines with single spaces", () => {
    expect(removeLineBreaks("one\ntwo  \r\n\n  three\n")).toBe("one two three");
  });
});
