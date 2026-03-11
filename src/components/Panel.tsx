import type { PropsWithChildren, ReactNode } from "react";

type PanelProps = PropsWithChildren<{
  actions?: ReactNode;
  className?: string;
  title: string;
}>;

export function Panel({ actions, children, className, title }: PanelProps) {
  return (
    <section className={`panel ${className ?? ""}`.trim()}>
      <header className="panel-header">
        <div>
          <p className="eyebrow">{title}</p>
        </div>
        {actions ? <div className="panel-actions">{actions}</div> : null}
      </header>
      <div className="panel-body">{children}</div>
    </section>
  );
}
