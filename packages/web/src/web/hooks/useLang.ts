import { useState, useEffect } from "react";
import { Lang } from "../data/i18n";

const KEY = "desert_lang";

export function useLang() {
  const [lang, setLangState] = useState<Lang>(() => {
    return (localStorage.getItem(KEY) as Lang) ?? "ja";
  });

  function setLang(l: Lang) {
    localStorage.setItem(KEY, l);
    setLangState(l);
  }

  return { lang, setLang };
}
