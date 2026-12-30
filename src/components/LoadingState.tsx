import { Loader2 } from "lucide-react";

export function LoadingState() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50 p-10 text-indigo-800"
    >
      <Loader2 className="h-8 w-8 animate-spin" aria-hidden="true" />
      <p className="font-medium">Generando tu planeación…</p>
      <p className="text-sm">Esto puede tardar unos segundos.</p>
    </div>
  );
}
