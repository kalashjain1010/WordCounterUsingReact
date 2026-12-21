import Icon from "./Icon";

const SAVE_LABEL = {
  saved: "Saved on this device",
  saving: "Saving…",
  error: "Couldn't save (storage is blocked)",
};

export default function Editor({
  ref,
  text,
  onChange,
  tools,
  onUndo,
  canUndo,
  onCopy,
  onDownload,
  onClear,
  saveStatus,
  words,
  characters,
}) {
  const empty = text.length === 0;
  return (
    <section className="card editor" aria-label="Editor">
      <div className="toolbar" role="toolbar" aria-label="Text tools">
        {tools.map((group) => (
          <div className="toolbar__group" role="group" aria-label={group.label} key={group.label}>
            {group.items.map((tool) => (
              <button key={tool.label} type="button" className="chip" onClick={tool.run} disabled={empty} title={tool.hint}>
                {tool.label}
              </button>
            ))}
          </div>
        ))}
        <div className="toolbar__group toolbar__group--end" role="group" aria-label="Actions">
          <button type="button" className="icon-btn" onClick={onUndo} disabled={!canUndo} aria-label="Undo last tool" title="Undo last tool">
            <Icon name="undo" />
          </button>
          <button type="button" className="icon-btn" onClick={onCopy} disabled={empty} aria-label="Copy text" title="Copy text">
            <Icon name="copy" />
          </button>
          <button type="button" className="icon-btn" onClick={onDownload} disabled={empty} aria-label="Download as .txt" title="Download as .txt">
            <Icon name="download" />
          </button>
          <button type="button" className="icon-btn icon-btn--danger" onClick={onClear} disabled={empty} aria-label="Clear text" title="Clear text">
            <Icon name="trash" />
          </button>
        </div>
      </div>

      <label htmlFor="text-input" className="sr-only">
        Your text
      </label>
      <textarea
        ref={ref}
        id="text-input"
        className="editor__input"
        value={text}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Start typing, or paste a draft, essay, post or caption…"
        spellCheck
        autoFocus
      />

      <div className="editor__foot">
        <span className="editor__counts" aria-hidden="true">
          {words.toLocaleString()} {words === 1 ? "word" : "words"} · {characters.toLocaleString()}{" "}
          {characters === 1 ? "character" : "characters"}
        </span>
        <span className={`save save--${saveStatus}`}>
          <span className="save__dot" aria-hidden="true" />
          {SAVE_LABEL[saveStatus]}
        </span>
      </div>
    </section>
  );
}
