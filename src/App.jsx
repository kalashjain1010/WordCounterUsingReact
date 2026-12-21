import React, { useEffect, useState } from "react";
import Navbar from "./components/Navbar";
import Textbox from "./components/Textbox";

const STORAGE_KEY = "mode";

function getInitialMode() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function App() {
  const [mode, setMode] = useState(getInitialMode);

  useEffect(() => {
    document.documentElement.setAttribute("data-bs-theme", mode);
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Storage can be unavailable (e.g. blocked cookies); the toggle still works for this visit.
    }
  }, [mode]);

  const toggleMode = () => {
    setMode((current) => (current === "light" ? "dark" : "light"));
  };

  return (
    <>
      <Navbar mode={mode} toggleMode={toggleMode} />
      <Textbox mode={mode} />
    </>
  );
}

export default App;
