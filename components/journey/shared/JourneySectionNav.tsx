// components/journey/shared/JourneySectionNav.tsx
"use client";

const SECTIONS = [
  { id: "compass", label: "Compass" },
  { id: "story", label: "The Story" },
  { id: "timeline", label: "Day by Day" },
  { id: "stays", label: "Where You'll Stay" },
];

export function JourneySectionNav() {
  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="sticky top-0 z-20 border-b border-neutral-800 bg-neutral-900/90 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center gap-4 overflow-x-auto px-6 py-2 sm:justify-center sm:gap-8">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => scrollTo(s.id)}
            className="shrink-0 rounded-full px-3 py-2 text-sm text-neutral-300 transition-colors hover:text-amber-300"
          >
            {s.label}
          </button>
        ))}
      </nav>
    </div>
  );
}