import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Loader2, RotateCw } from "lucide-react";

type ActionState = "idle" | "pending" | "success" | "error";

// An operation owns its feedback until reset, unmount or timeout. This also
// covers clipboard and dynamic imports, which don't accept an AbortSignal.
export function useAction() {
  const [state, setState] = useState<ActionState>("idle");
  const [error, setError] = useState("");
  const current = useRef<AbortController | null>(null);

  const reset = useCallback(() => {
    current.current?.abort();
    current.current = null;
    setState("idle");
    setError("");
  }, []);

  useEffect(() => () => current.current?.abort(), []);
  useEffect(() => {
    if (state !== "success") return;
    const timer = window.setTimeout(() => setState("idle"), 3000);
    return () => window.clearTimeout(timer);
  }, [state]);

  async function run<T>(operation: (signal: AbortSignal) => Promise<T>, done?: (value: T) => void) {
    if (current.current) return;
    const controller = new AbortController();
    current.current = controller;
    setState("pending");
    setError("");
    const timer = window.setTimeout(() => {
      current.current = null;
      controller.abort();
      setError("The request timed out. Please try again.");
      setState("error");
    }, 20000);
    controller.signal.addEventListener("abort", () => window.clearTimeout(timer), { once: true });
    try {
      const value = await operation(controller.signal);
      if (controller.signal.aborted) return;
      done?.(value);
      setState("success");
    } catch (cause) {
      if (controller.signal.aborted) return;
      setError(cause instanceof Error && !(cause instanceof TypeError)
        ? cause.message : "Couldn’t connect. Check your connection and try again.");
      setState("error");
    } finally {
      window.clearTimeout(timer);
      if (current.current === controller) current.current = null;
    }
  }

  return { state, error, pending: state === "pending", run, reset };
}

export function ActionLabel({ state, pending, success, retry, children }: {
  state: ActionState;
  pending: string;
  success: string;
  retry: string;
  children: ReactNode;
}) {
  return (
    <span aria-live="polite" aria-atomic="true" className="inline-flex items-center justify-center gap-2">
      {state === "pending" && <><Loader2 size={18} className="motion-safe:animate-spin" aria-hidden="true" />{pending}</>}
      {state === "success" && <><Check size={18} className="icon-swap" aria-hidden="true" />{success}</>}
      {state === "error" && <><RotateCw size={17} aria-hidden="true" />{retry}</>}
      {state === "idle" && children}
    </span>
  );
}
