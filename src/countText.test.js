import { describe, expect, it } from "vitest";
import { countCharacters, countWords } from "./countText";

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

describe("countCharacters", () => {
  it("counts every character including whitespace", () => {
    expect(countCharacters("")).toBe(0);
    expect(countCharacters("a b\n")).toBe(4);
  });

  it("counts an emoji as one character", () => {
    expect(countCharacters("hi 👍")).toBe(4);
  });
});
