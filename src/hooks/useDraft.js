import { useCallback, useEffect, useReducer, useState } from "react";

export const DRAFT_KEY = "word-counter:draft";
const MAX_UNDO = 20;

function loadDraft() {
  try {
    return localStorage.getItem(DRAFT_KEY) ?? "";
  } catch {
    return "";
  }
}

function reducer(state, action) {
  switch (action.type) {
    case "type":
      return { ...state, text: action.text };
    case "apply":
      return action.text === state.text
        ? state
        : { text: action.text, past: [...state.past.slice(1 - MAX_UNDO), state.text] };
    case "undo":
      return state.past.length ? { text: state.past.at(-1), past: state.past.slice(0, -1) } : state;
    default:
      return state;
  }
}

/**
 * The text being edited, autosaved to localStorage. Typing goes through `setText`;
 * tool actions (case changes, clear…) go through `apply` so they can be undone.
 */
export function useDraft() {
  const [state, dispatch] = useReducer(reducer, undefined, () => ({ text: loadDraft(), past: [] }));
  const [savedText, setSavedText] = useState(state.text);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(DRAFT_KEY, state.text);
        setSaveFailed(false);
      } catch {
        setSaveFailed(true);
      }
      setSavedText(state.text);
    }, 400);
    return () => clearTimeout(timer);
  }, [state.text]);

  return {
    text: state.text,
    canUndo: state.past.length > 0,
    saveStatus: saveFailed ? "error" : savedText === state.text ? "saved" : "saving",
    setText: useCallback((text) => dispatch({ type: "type", text }), []),
    apply: useCallback((text) => dispatch({ type: "apply", text }), []),
    undo: useCallback(() => dispatch({ type: "undo" }), []),
  };
}
