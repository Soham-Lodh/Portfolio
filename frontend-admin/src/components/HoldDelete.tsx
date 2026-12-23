import { useCallback, useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";

const duration = 1200;

export function HoldDelete({
  label,
  onConfirm,
}: {
  label: string;
  onConfirm: () => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const [holding, setHolding] = useState(false);
  const source = useRef<string | number | null>(null);
  const timer = useRef<number>();
  const cancel = useCallback(() => {
    clearTimeout(timer.current);
    source.current = null;
    setHolding(false);
  }, []);

  useEffect(() => {
    window.addEventListener("blur", cancel);
    document.addEventListener("visibilitychange", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      document.removeEventListener("visibilitychange", cancel);
      clearTimeout(timer.current);
    };
  }, [cancel]);

  function start(input: string | number) {
    if (busy || source.current !== null) return;
    source.current = input;
    setHolding(true);
    timer.current = window.setTimeout(async () => {
      if (source.current !== input || document.hidden) return cancel();
      source.current = null;
      setBusy(true);
      try {
        await onConfirm();
      } finally {
        setHolding(false);
        setBusy(false);
      }
    }, duration);
  }

  return (
    <button
      type="button"
      disabled={busy}
      aria-label={`Hold for 1.2 seconds to delete ${label}`}
      title="Hold to delete. Release early to cancel."
      className="relative isolate flex items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-lg bg-red-500/20 px-3 py-2 text-sm text-red-300 select-none touch-none hover:bg-red-500/30"
      onContextMenu={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (e.button !== 0 || !e.isPrimary || source.current !== null) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (source.current !== e.pointerId) return;
        const box = e.currentTarget.getBoundingClientRect();
        if (
          e.clientX < box.left ||
          e.clientX > box.right ||
          e.clientY < box.top ||
          e.clientY > box.bottom
        )
          cancel();
      }}
      onPointerUp={(e) => {
        if (source.current === e.pointerId) cancel();
      }}
      onPointerCancel={cancel}
      onLostPointerCapture={(e) => {
        if (source.current === e.pointerId) cancel();
      }}
      onBlur={cancel}
      onKeyDown={(e) => {
        if (e.key === "Escape") cancel();
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          if (!e.repeat) start(e.key);
        }
      }}
      onKeyUp={(e) => {
        if (source.current === e.key) cancel();
      }}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10 origin-left bg-red-600/60"
        style={{
          transform: holding ? "scaleX(1)" : "scaleX(0)",
          transition: holding
            ? `transform ${duration}ms linear`
            : "transform 280ms ease-out",
        }}
      />
      <Trash2 size={16} />
      {busy ? "Deleting…" : "Hold to delete"}
    </button>
  );
}
