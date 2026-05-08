import { Lang } from "../data/i18n";

type Props = {
  lang: Lang;
  setLang: (l: Lang) => void;
};

export function LangToggle({ lang, setLang }: Props) {
  return (
    <div
      className="flex rounded-lg p-0.5 gap-0.5"
      style={{
        background: "var(--color-surface-2)",
        border: "1px solid var(--color-border)",
      }}
    >
      {(["ja", "en"] as Lang[]).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          className="px-3 py-1 rounded-md text-xs font-bold transition-all"
          style={{
            background: lang === l
              ? "linear-gradient(135deg, var(--color-sand) 0%, var(--color-heat) 100%)"
              : "transparent",
            color: lang === l ? "#0d0a07" : "var(--color-text-muted)",
          }}
        >
          {l === "ja" ? "日本語" : "EN"}
        </button>
      ))}
    </div>
  );
}
