"use client";

/** Opens the browser's print dialog — where "Save as PDF" lives. */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="label rounded-md bg-ochre px-4 py-2 text-night transition-colors hover:bg-[#e9a640]"
    >
      Print / Save as PDF
    </button>
  );
}
