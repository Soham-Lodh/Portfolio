import { useState, type ReactNode } from "react";
import { useReducedMotion } from "motion/react";

type Props = {
  loading: boolean;
  placeholder: ReactNode;
  children: ReactNode;
  inline?: boolean;
};

export default function SkeletonHandoff({ loading, placeholder, children, inline }: Props) {
  const reduced = useReducedMotion();
  // Pre-rendered data goes straight to the final layout. Only reveal a
  // placeholder that was actually mounted, including on subsequent retries.
  const [pending, setPending] = useState(loading);
  if (loading && !pending) setPending(true);
  const reveal = pending && !loading && !reduced;
  const Tag = inline ? "span" : "div";
  return (
    <Tag
      className={inline ? "handoff handoff-count" : "handoff"}
      data-reveal={reveal || undefined}
      aria-busy={loading}
    >
      {(loading || reveal) && (
        <Tag className="handoff-placeholder" aria-hidden={!loading}>
          {placeholder}
        </Tag>
      )}
      {!loading && <Tag className="handoff-content">{children}</Tag>}
      {reveal && (
        <Tag
          className="handoff-glint"
          aria-hidden="true"
          onAnimationEnd={() => setPending(false)}
        />
      )}
    </Tag>
  );
}
