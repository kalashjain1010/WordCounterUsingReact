import { useEffect, useState } from "react";
import Icon from "./Icon";

const MIN_WORDS = 40;

// Chrome's built-in, on-device Summarizer API: free, private, no key. Hidden where unsupported.
const api = typeof self !== "undefined" ? self.Summarizer : undefined;

export default function Summarize({ text, words, onCopy }) {
  const [availability, setAvailability] = useState(api ? "checking" : "unavailable");
  const [result, setResult] = useState({ status: "idle" });

  useEffect(() => {
    if (!api) return;
    let live = true;
    api.availability().then(
      (a) => live && setAvailability(a),
      () => live && setAvailability("unavailable")
    );
    return () => {
      live = false;
    };
  }, []);

  if (availability === "unavailable" || availability === "checking") return null;

  async function summarize() {
    setResult({ status: "working", progress: availability === "available" ? null : 0 });
    try {
      const summarizer = await api.create({
        type: "tldr",
        format: "plain-text",
        length: "short",
        monitor(m) {
          m.addEventListener("downloadprogress", (e) => setResult({ status: "working", progress: e.loaded }));
        },
      });
      const summary = await summarizer.summarize(text);
      summarizer.destroy();
      setAvailability("available");
      setResult({ status: "done", summary });
    } catch (error) {
      setResult({ status: "error", message: error.message || "Summary failed" });
    }
  }

  const tooShort = words < MIN_WORDS;
  return (
    <div className="summary">
      <button type="button" className="btn btn--accent" onClick={summarize} disabled={tooShort || result.status === "working"}>
        <Icon name="sparkles" />
        {result.status === "working"
          ? result.progress != null
            ? `Downloading model… ${Math.round(result.progress * 100)}%`
            : "Summarizing…"
          : "Summarize with on-device AI"}
      </button>
      <p className="hint">
        {tooShort
          ? `Write at least ${MIN_WORDS} words to summarize.`
          : "Runs in Chrome on your device. Your text never leaves this browser."}
      </p>
      {result.status === "done" && (
        <div className="summary__out">
          <p>{result.summary}</p>
          <button type="button" className="link-btn" onClick={() => onCopy(result.summary, "Summary copied")}>
            Copy summary
          </button>
        </div>
      )}
      {result.status === "error" && <p className="hint hint--error">{result.message}</p>}
    </div>
  );
}
