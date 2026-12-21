import { useId } from "react";
import { LIMIT_PRESETS, resolveLimit } from "../lib/limits";
import { formatDuration } from "../lib/text";
import Summarize from "./Summarize";

const fmt = (n) => n.toLocaleString();

export function StatsCard({ stats }) {
  const rows = [
    ["Without spaces", fmt(stats.charactersNoSpaces)],
    ["Sentences", fmt(stats.sentences)],
    ["Paragraphs", fmt(stats.paragraphs)],
    ["Reading time", formatDuration(stats.readingSeconds)],
    ["Speaking time", formatDuration(stats.speakingSeconds)],
    ["Avg. sentence", stats.sentences ? `${Math.round(stats.words / stats.sentences)} words` : "–"],
  ];
  return (
    <section className="card" aria-labelledby="stats-title">
      <h2 id="stats-title" className="card__title">
        Overview
      </h2>
      <div className="headline-stats" aria-live="polite">
        <div className="headline-stat">
          <span className="headline-stat__num">{fmt(stats.words)}</span>
          <span className="headline-stat__label">{stats.words === 1 ? "word" : "words"}</span>
        </div>
        <div className="headline-stat">
          <span className="headline-stat__num">{fmt(stats.characters)}</span>
          <span className="headline-stat__label">{stats.characters === 1 ? "character" : "characters"}</span>
        </div>
      </div>
      <dl className="stat-grid">
        {rows.map(([label, value]) => (
          <div key={label} className="stat">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function LimitCard({ limit, onChange, stats }) {
  const id = useId();
  const target = resolveLimit(limit);
  const used = target ? stats[target.unit] : 0;
  const ratio = target ? used / target.max : 0;
  const over = target && used > target.max;
  const tone = over ? "over" : ratio >= 0.9 ? "near" : "ok";

  return (
    <section className="card" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`} className="card__title">
        Limit
      </h2>
      <label htmlFor={`${id}-preset`} className="sr-only">
        Limit preset
      </label>
      <select
        id={`${id}-preset`}
        className="field"
        value={limit.id}
        onChange={(e) => onChange({ ...limit, id: e.target.value })}
      >
        {LIMIT_PRESETS.map((p) => (
          <option key={p.id} value={p.id}>
            {p.max ? `${p.label} · ${fmt(p.max)} ${p.unit === "characters" ? "chars" : "words"}` : p.label}
          </option>
        ))}
      </select>

      {limit.id === "custom" && (
        <div className="custom-limit">
          <label htmlFor={`${id}-max`} className="sr-only">
            Custom limit
          </label>
          <input
            id={`${id}-max`}
            className="field"
            type="number"
            inputMode="numeric"
            min="1"
            value={limit.max}
            onChange={(e) => onChange({ ...limit, max: e.target.value })}
          />
          <label htmlFor={`${id}-unit`} className="sr-only">
            Limit unit
          </label>
          <select
            id={`${id}-unit`}
            className="field"
            value={limit.unit}
            onChange={(e) => onChange({ ...limit, unit: e.target.value })}
          >
            <option value="words">words</option>
            <option value="characters">characters</option>
          </select>
        </div>
      )}

      {target && (
        <div className={`limit limit--${tone}`}>
          <div
            className="meter"
            role="progressbar"
            aria-label={`${target.unit} used`}
            aria-valuemin={0}
            aria-valuemax={target.max}
            aria-valuenow={Math.min(used, target.max)}
          >
            <span className="meter__bar" style={{ width: `${Math.min(100, ratio * 100)}%` }} />
          </div>
          <p className="limit__text">
            <span>
              {fmt(used)} / {fmt(target.max)} {target.unit}
            </span>
            <strong>{over ? `${fmt(used - target.max)} over` : `${fmt(target.max - used)} left`}</strong>
          </p>
        </div>
      )}
    </section>
  );
}

export function KeywordsCard({ keywords }) {
  const top = keywords[0]?.count ?? 1;
  return (
    <section className="card" aria-labelledby="keywords-title">
      <h2 id="keywords-title" className="card__title">
        Top keywords
      </h2>
      {keywords.length ? (
        <ol className="keywords">
          {keywords.map((k) => (
            <li key={k.word} className="keyword">
              <span className="keyword__word">{k.word}</span>
              <span className="keyword__bar" aria-hidden="true">
                <span style={{ width: `${(k.count / top) * 100}%` }} />
              </span>
              <span className="keyword__meta">
                {k.count}× · {k.density.toFixed(1)}%
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="hint">Words you repeat show up here, with how often you use them.</p>
      )}
    </section>
  );
}

const shorten = (s, n = 90) => (s.length > n ? `${s.slice(0, n).trimEnd()}…` : s);

export function AssistCard({ text, stats, readability, longSentences, onSelectSentence, onCopy }) {
  return (
    <section className="card" aria-labelledby="assist-title">
      <h2 id="assist-title" className="card__title">
        Writing assist
      </h2>

      {readability ? (
        <div className="readability">
          <div className="readability__score">
            <span className="readability__num">{readability.score}</span>
            <span className="readability__max">/100</span>
          </div>
          <div>
            <p className="readability__label">{readability.label}</p>
            <p className="hint">Flesch reading ease. Aim for 60+ for the web.</p>
          </div>
        </div>
      ) : (
        <p className="hint">Readability appears once you have about 20 words.</p>
      )}

      {longSentences.length > 0 && (
        <div className="long">
          <p className="long__title">
            {longSentences.length} long {longSentences.length === 1 ? "sentence" : "sentences"} (25+ words)
          </p>
          <ul className="long__list">
            {longSentences.slice(0, 4).map((s, i) => (
              <li key={i}>
                <button type="button" className="long__item" onClick={() => onSelectSentence(s.sentence)}>
                  <span className="long__words">{s.words}w</span>
                  {shorten(s.sentence)}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Summarize text={text} words={stats.words} onCopy={onCopy} />
    </section>
  );
}
