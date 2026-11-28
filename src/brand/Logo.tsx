import { useId } from "react";
import { CSS_VARS, markSvg, wordmarkSvg } from "./geometry.ts";

const safeId = (id: string) => `b${id.replace(/[^a-zA-Z0-9_-]/g, "")}`;

/** The Consensus P mark, coloured by the --brand-* tokens. Decorative unless a label is given. */
export function Mark({ size = 32, label, live = false, className = "" }: { size?: number; label?: string; live?: boolean; className?: string }) {
  const id = safeId(useId());
  return (
    <span
      className={`mark${live ? " live" : ""}${className ? ` ${className}` : ""}`}
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: markSvg({ palette: CSS_VARS, id, size, title: label, small: size < 24 }) }}
    />
  );
}

/** The horizontal IMD PICKS lockup. Its SVG carries role="img" and the accessible name. */
export function Wordmark({ height = 28, className = "" }: { height?: number; className?: string }) {
  const id = safeId(useId());
  return <span className={`wordmark${className ? ` ${className}` : ""}`} dangerouslySetInnerHTML={{ __html: wordmarkSvg({ palette: CSS_VARS, id, height }) }} />;
}

/** Branded loading state: the mark's swarm dots pulse in sequence, with the status in text. */
export function Loader({ children }: { children: string }) {
  return (
    <p className="loader" role="status">
      <Mark size={28} live />
      <span>{children}</span>
    </p>
  );
}
