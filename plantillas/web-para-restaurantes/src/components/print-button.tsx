"use client";

import { IconPrint } from "./icons";

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-accent">
      <IconPrint size={16} />
      <span>{label}</span>
    </button>
  );
}
