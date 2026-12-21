export function countWords(text) {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

// Counts code points so an emoji is one character, not two UTF-16 units.
export function countCharacters(text) {
  return Array.from(text).length;
}
