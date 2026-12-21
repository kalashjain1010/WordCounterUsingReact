import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Editor from "./components/Editor";
import { AssistCard, KeywordsCard, LimitCard, StatsCard } from "./components/Sidebar";
import ThemeSwitch from "./components/ThemeSwitch";
import Toast from "./components/Toast";
import { useDraft } from "./hooks/useDraft";
import { useTheme } from "./hooks/useTheme";
import { LIMIT_KEY, loadLimit } from "./lib/limits";
import {
  countCharacters,
  countCharactersNoSpaces,
  countParagraphs,
  countSentences,
  countWords,
  longSentences,
  readability,
  readingSeconds,
  removeLineBreaks,
  speakingSeconds,
  tidySpaces,
  toSentenceCase,
  toTitleCase,
  topKeywords,
} from "./lib/text";

export default function App() {
  const [theme, setTheme] = useTheme();
  const { text, setText, apply, undo, canUndo, saveStatus } = useDraft();
  const [limit, setLimit] = useState(loadLimit);
  const [toast, setToast] = useState(null);
  const editorRef = useRef(null);

  // Headline counts stay instant; the heavier analysis can lag a frame behind on huge texts.
  const words = countWords(text);
  const characters = countCharacters(text);
  const deferred = useDeferredValue(text);
  const stats = useMemo(() => {
    const w = countWords(deferred);
    return {
      words: w,
      characters: countCharacters(deferred),
      charactersNoSpaces: countCharactersNoSpaces(deferred),
      sentences: countSentences(deferred),
      paragraphs: countParagraphs(deferred),
      readingSeconds: readingSeconds(w),
      speakingSeconds: speakingSeconds(w),
    };
  }, [deferred]);
  const analysis = useMemo(
    () => ({
      keywords: topKeywords(deferred),
      readability: readability(deferred),
      longSentences: longSentences(deferred),
    }),
    [deferred]
  );

  useEffect(() => {
    try {
      localStorage.setItem(LIMIT_KEY, JSON.stringify(limit));
    } catch {
      // Storage blocked: the limit still works for this visit.
    }
  }, [limit]);

  const dismissToast = useCallback(() => setToast(null), []);
  const notify = (message, action) => setToast((prev) => ({ id: (prev?.id ?? 0) + 1, message, action }));

  const runTool = (label, transform) => () => {
    const next = transform(text);
    if (next === text) return notify("Nothing to change");
    apply(next);
    notify(label, { label: "Undo", onClick: undo });
  };

  const tools = [
    {
      label: "Case",
      items: [
        { label: "UPPERCASE", run: runTool("Converted to UPPERCASE", (t) => t.toUpperCase()) },
        { label: "lowercase", run: runTool("Converted to lowercase", (t) => t.toLowerCase()) },
        { label: "Title Case", run: runTool("Converted to Title Case", toTitleCase) },
        { label: "Sentence case", run: runTool("Converted to Sentence case", toSentenceCase) },
      ],
    },
    {
      label: "Clean up",
      items: [
        { label: "Tidy spaces", hint: "Collapse repeated spaces and blank lines", run: runTool("Tidied spaces", tidySpaces) },
        { label: "Join lines", hint: "Remove line breaks", run: runTool("Removed line breaks", removeLineBreaks) },
      ],
    },
  ];

  const copy = async (value = text, message = "Copied to clipboard") => {
    try {
      await navigator.clipboard.writeText(value);
      notify(message);
    } catch {
      notify("Copy failed. Select the text and press Ctrl+C.");
    }
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `text-${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    notify("Downloaded .txt");
  };

  const selectSentence = (sentence) => {
    const el = editorRef.current;
    const start = text.indexOf(sentence);
    if (!el || start < 0) return;
    el.focus();
    el.setSelectionRange(start, start + sentence.length);
  };

  return (
    <div className="app">
      <header className="masthead">
        <a className="brand" href="/" aria-label="Word Counter home">
          <span className="brand__mark" aria-hidden="true">
            W
          </span>
          <span>
            <span className="brand__name">Word Counter</span>
            <span className="brand__tag">Count, check and tidy your writing</span>
          </span>
        </a>
        <ThemeSwitch theme={theme} onChange={setTheme} />
      </header>

      <h1 className="sr-only">Word Counter: live word, character and reading-time counts</h1>

      <main className="layout">
        <Editor
          ref={editorRef}
          text={text}
          onChange={setText}
          tools={tools}
          onUndo={() => {
            undo();
            notify("Undone");
          }}
          canUndo={canUndo}
          onCopy={() => copy()}
          onDownload={download}
          onClear={runTool("Cleared the text", () => "")}
          saveStatus={saveStatus}
          words={words}
          characters={characters}
        />
        <aside className="sidebar" aria-label="Statistics">
          <StatsCard stats={stats} />
          <LimitCard limit={limit} onChange={setLimit} stats={stats} />
          <AssistCard
            text={deferred}
            stats={stats}
            readability={analysis.readability}
            longSentences={analysis.longSentences}
            onSelectSentence={selectSentence}
            onCopy={copy}
          />
          <KeywordsCard keywords={analysis.keywords} />
        </aside>
      </main>

      <footer className="site-foot">
        Everything stays in your browser. ·{" "}
        <a href="https://github.com/kalashjain1010/WordCounterUsingReact" target="_blank" rel="noreferrer">
          Source on GitHub
        </a>
      </footer>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
