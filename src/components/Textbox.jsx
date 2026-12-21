import React, { useState } from "react";
import { countCharacters, countWords } from "../countText";

function pluralize(count, noun) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

export default function Textbox({ mode }) {
  const [text, setText] = useState("");
  const buttonClass = mode === "dark" ? "btn btn-light" : "btn btn-dark";

  return (
    <main className="container my-5">
      <label htmlFor="text-input" className="form-label">
        Enter text below
      </label>
      <textarea
        id="text-input"
        className="form-control p-3"
        rows={8}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="d-flex flex-wrap gap-2 my-2">
        <button
          type="button"
          className={buttonClass}
          onClick={() => setText(text.toUpperCase())}
        >
          Convert to uppercase
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={() => setText(text.toLowerCase())}
        >
          Convert to lowercase
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={() => setText("")}
        >
          Clear
        </button>
      </div>
      <h2 className="h3 mt-4">Word and character count</h2>
      <p aria-live="polite">
        {pluralize(countWords(text), "word")} and{" "}
        {pluralize(countCharacters(text), "character")}
      </p>
    </main>
  );
}
