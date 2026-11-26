
import { useContext } from "react";
import { ThemeContext } from "../context/theme-context";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext);

  return (
    <button
      onClick={toggleTheme}
      className="theme-toggle"
      aria-label="Toggle color theme"
    >
      {theme === "light" ? "🌙" : "☀️"}
    </button>
  );
}
