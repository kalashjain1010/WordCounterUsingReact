import Icon from "./Icon";

const OPTIONS = [
  { value: "light", label: "Light", icon: "sun" },
  { value: "system", label: "System", icon: "monitor" },
  { value: "dark", label: "Dark", icon: "moon" },
];

export default function ThemeSwitch({ theme, onChange }) {
  return (
    <div className="segmented" role="group" aria-label="Theme">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={theme === o.value}
          aria-label={`${o.label} theme`}
          title={`${o.label} theme`}
          className="segmented__opt"
          onClick={() => onChange(o.value)}
        >
          <Icon name={o.icon} />
        </button>
      ))}
    </div>
  );
}
