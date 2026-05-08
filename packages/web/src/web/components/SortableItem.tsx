import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Item } from "../data/items";
import { Lang } from "../data/i18n";

type Props = {
  item: Item;
  index: number;
  lang: Lang;
  showExpert?: boolean;
  expertRank?: number;
};

export function SortableItem({ item, index, lang, showExpert, expertRank }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  const diff = showExpert && expertRank !== undefined ? Math.abs(expertRank - 1 - index) : null;

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        background: isDragging ? "var(--color-surface-2)" : "var(--color-surface)",
        borderColor: isDragging ? "var(--color-sand)" : "var(--color-border)",
      }}
      {...attributes}
      {...listeners}
      className="flex items-center gap-3 px-4 py-3 rounded-lg border cursor-grab active:cursor-grabbing select-none transition-all hover:border-[var(--color-sand)]"
    >
      <div
        className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
        style={{
          background: "var(--color-surface-2)",
          color: "var(--color-sand)",
          border: "1px solid var(--color-border)",
          fontFamily: "var(--font-display)",
        }}
      >
        {index + 1}
      </div>

      <span className="text-2xl flex-shrink-0">{item.emoji}</span>

      <span className="flex-1 font-medium text-sm" style={{ color: "var(--color-text)", fontFamily: "var(--font-body)" }}>
        {item.name[lang]}
      </span>

      {showExpert && diff !== null && <DiffBadge diff={diff} />}

      {showExpert && expertRank !== undefined && (
        <div className="text-xs flex-shrink-0" style={{ color: "var(--color-text-muted)" }}>
          Expert: {expertRank}
        </div>
      )}

      {!showExpert && (
        <svg className="w-4 h-4 flex-shrink-0" style={{ color: "var(--color-text-muted)" }} viewBox="0 0 16 16" fill="currentColor">
          <path d="M2 4h12v1.5H2V4zm0 3.5h12V9H2V7.5zm0 3.5h12v1.5H2V11z" />
        </svg>
      )}
    </div>
  );
}

function DiffBadge({ diff }: { diff: number }) {
  return (
    <div
      className="text-xs font-bold px-2 py-1 rounded flex-shrink-0"
      style={{
        background: diff === 0 ? "rgba(39,174,96,0.2)" : diff <= 2 ? "rgba(200,150,62,0.2)" : "rgba(192,57,43,0.2)",
        color: diff === 0 ? "var(--color-success)" : diff <= 2 ? "var(--color-sand)" : "var(--color-danger-light)",
        border: `1px solid ${diff === 0 ? "var(--color-success)" : diff <= 2 ? "var(--color-sand)" : "var(--color-danger-light)"}`,
      }}
    >
      {diff === 0 ? "✓" : `±${diff}`}
    </div>
  );
}
