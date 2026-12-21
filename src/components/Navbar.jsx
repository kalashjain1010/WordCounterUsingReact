import React from "react";

export default function Navbar({ mode, toggleMode }) {
  return (
    <nav className="navbar bg-body-tertiary">
      <div className="container">
        <span className="navbar-brand mb-0 h1">Word Counter App</span>
        <div className="form-check form-switch mb-0">
          <input
            className="form-check-input"
            type="checkbox"
            role="switch"
            id="darkModeSwitch"
            checked={mode === "dark"}
            onChange={toggleMode}
          />
          <label className="form-check-label" htmlFor="darkModeSwitch">
            Dark mode
          </label>
        </div>
      </div>
    </nav>
  );
}
