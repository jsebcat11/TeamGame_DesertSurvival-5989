export type Item = {
  id: string;
  name: { ja: string; en: string };
  emoji: string;
  expertRank: number;
  reason: { ja: string; en: string };
};

export const ITEMS: Item[] = [
  {
    id: "mirror",
    name: { ja: "化粧用の鏡", en: "Cosmetic mirror" },
    emoji: "🪞",
    expertRank: 1,
    reason: {
      ja: "鏡は遠距離まで光を届かせ、太陽光を反射させて捜索隊に位置を知らせる最も有効なシグナルになる。",
      en: "A mirror can reflect sunlight over enormous distances, making it the most effective signal to alert search teams to your location.",
    },
  },
  {
    id: "coat",
    name: { ja: "1人1着のコート", en: "One coat per person" },
    emoji: "🧥",
    expertRank: 2,
    reason: {
      ja: "強い日差しから肌を守り低温やけどを防ぐ。また夜の砂漠の寒さ対策にもなる。",
      en: "Protects skin from intense sun exposure and prevents burns. Also shields against the cold desert nights.",
    },
  },
  {
    id: "water",
    name: { ja: "1人1リットルの水", en: "1 liter of water per person" },
    emoji: "💧",
    expertRank: 3,
    reason: {
      ja: "生存に絶対不可欠。捜索隊に発見されるまでの脱水を防ぐ。",
      en: "Absolutely essential for survival. Prevents dehydration until rescue arrives.",
    },
  },
  {
    id: "flashlight",
    name: { ja: "懐中電灯", en: "Flashlight" },
    emoji: "🔦",
    expertRank: 4,
    reason: {
      ja: "夜間に救助隊へ自分の位置を光で知らせることができる。",
      en: "Can signal your location to rescue teams at night using light.",
    },
  },
  {
    id: "parachute",
    name: { ja: "パラシュート", en: "Parachute" },
    emoji: "🪂",
    expertRank: 5,
    reason: {
      ja: "大きく広げることで空からの捜索隊への目印になる。日差しよけとしても使える。",
      en: "Spread out, it serves as a large marker for aerial search teams. Can also provide shade.",
    },
  },
  {
    id: "raincoat",
    name: { ja: "ビニール雨具", en: "Plastic raincoat" },
    emoji: "🌂",
    expertRank: 6,
    reason: {
      ja: "砂嵐発生時に身を守るため有効。水の収集にも使える可能性がある。",
      en: "Protects against sandstorms. Can potentially be used to collect water.",
    },
  },
  {
    id: "pistol",
    name: { ja: "45口径のピストル", en: ".45 caliber pistol" },
    emoji: "🔫",
    expertRank: 7,
    reason: {
      ja: "銃声で救助隊に知らせることができる。動物による脅威への対処にも使える。",
      en: "Gunshots can signal rescue teams. Also useful for protection against animal threats.",
    },
  },
  {
    id: "compass",
    name: { ja: "方位磁石", en: "Compass" },
    emoji: "🧭",
    expertRank: 8,
    reason: {
      ja: "移動が必要な場合に方向を確認できるが、待機が基本戦略のため優先度は低い。",
      en: "Useful for navigation if movement is needed, but low priority since staying put is the recommended strategy.",
    },
  },
  {
    id: "map",
    name: { ja: "地域の航空写真地図", en: "Aerial photo map of the region" },
    emoji: "🗺️",
    expertRank: 9,
    reason: {
      ja: "平坦な砂漠では現在地特定が難しく、助けを待つなら不要度が高い。",
      en: "Hard to pinpoint your location in a featureless desert. Largely unnecessary if waiting for rescue.",
    },
  },
  {
    id: "animal_book",
    name: { ja: "食用動物図鑑", en: "Book of edible animals" },
    emoji: "📖",
    expertRank: 10,
    reason: {
      ja: "砂漠で動物を捕まえることは非常に困難。体力消耗のリスクが高い。",
      en: "Catching animals in the desert is extremely difficult. The effort expends more energy than it returns.",
    },
  },
  {
    id: "vodka",
    name: { ja: "2リットルのウォッカ", en: "2 liters of vodka" },
    emoji: "🍶",
    expertRank: 11,
    reason: {
      ja: "アルコールを飲むと脱水症状を促進してしまい非常に危険。",
      en: "Drinking alcohol accelerates dehydration — extremely dangerous in desert conditions.",
    },
  },
  {
    id: "salt",
    name: { ja: "食塩", en: "Salt" },
    emoji: "🧂",
    expertRank: 12,
    reason: {
      ja: "塩の摂取は血液濃度を上げ、喉の渇きと脱水症状を引き起こす。最悪の選択。",
      en: "Salt raises blood concentration, intensifying thirst and dehydration. The worst possible choice.",
    },
  },
];

export const EXPERT_ORDER = ITEMS.slice()
  .sort((a, b) => a.expertRank - b.expertRank)
  .map((i) => i.id);

const MAX_RAW_SCORE = 72;

export function calcScore(ranking: string[]): number {
  let raw = 0;
  ranking.forEach((id, idx) => {
    const item = ITEMS.find((i) => i.id === id);
    if (item) raw += Math.abs(item.expertRank - 1 - idx);
  });
  return Math.round((1 - raw / MAX_RAW_SCORE) * 100);
}

export function getScoreLabel(
  score: number,
  lang: "ja" | "en"
): { label: string; color: string } {
  const labels = {
    ja: [
      { min: 90, label: "サバイバルマスター！", color: "#27ae60" },
      { min: 72, label: "優秀な判断力", color: "#c8963e" },
      { min: 58, label: "まずまずの判断", color: "#d4590a" },
      { min: 0, label: "生存率が心配です…", color: "#c0392b" },
    ],
    en: [
      { min: 90, label: "Survival Master!", color: "#27ae60" },
      { min: 72, label: "Excellent Judgment", color: "#c8963e" },
      { min: 58, label: "Decent Judgment", color: "#d4590a" },
      { min: 0, label: "Survival chances look grim…", color: "#c0392b" },
    ],
  };
  return labels[lang].find((l) => score >= l.min)!;
}
