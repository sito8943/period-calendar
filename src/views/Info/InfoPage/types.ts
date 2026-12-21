import type { ReactNode } from "react";

export type InfoPageNamespace =
  | "privacyPolicy"
  | "termsAndConditions"
  | "cookiesPolicy";

export interface InfoPageProps {
  /** Key under `_pages` holding `title`, `body` and `sections`. */
  namespace: InfoPageNamespace;
  /** Interpolation values passed to every section body. */
  values?: Record<string, string>;
  /** Rendered after the sections. */
  children?: ReactNode;
}
