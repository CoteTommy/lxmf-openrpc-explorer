import { Suspense, lazy } from "react";
import { Panel } from "../../components/Panel";

const JsonCodeEditor = lazy(async () => {
  const module = await import("../../components/JsonCodeEditor");
  return { default: module.JsonCodeEditor };
});

type RequestEditorProps = {
  disabled: boolean;
  methodName: string | null;
  onChange: (value: string) => void;
  onReset: () => void;
  onRunRequest: () => void;
  requestText: string;
};

export function RequestEditor({
  disabled,
  methodName,
  onChange,
  onReset,
  onRunRequest,
  requestText
}: RequestEditorProps) {
  return (
    <Panel
      className="editor-panel"
      title="Request"
      actions={
        <div className="button-row">
          <button className="button button-ghost" disabled={disabled} type="button" onClick={onReset}>
            Reset Template
          </button>
          <button
            className="button button-primary"
            disabled={disabled}
            type="button"
            onClick={onRunRequest}
          >
            Run Request
          </button>
        </div>
      }
    >
      <div className="editor-meta">
        <span>{methodName ? `Editing ${methodName}` : "Select a method to build a request"}</span>
        <span>Shortcut: Ctrl/Cmd + Enter</span>
      </div>
      <Suspense fallback={<div className="editor-loading">Loading editor…</div>}>
        <JsonCodeEditor
          editable={!disabled}
          value={requestText}
          onChange={onChange}
          onRunRequest={!disabled ? onRunRequest : undefined}
        />
      </Suspense>
    </Panel>
  );
}
