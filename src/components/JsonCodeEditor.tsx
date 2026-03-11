import CodeMirror from "@uiw/react-codemirror";
import { json } from "@codemirror/lang-json";

type JsonCodeEditorProps = {
  editable: boolean;
  onChange?: (value: string) => void;
  onRunRequest?: () => void;
  value: string;
};

export function JsonCodeEditor({
  editable,
  onChange,
  onRunRequest,
  value
}: JsonCodeEditorProps) {
  return (
    <CodeMirror
      basicSetup={{
        foldGutter: false,
        highlightActiveLine: false
      }}
      className="code-editor"
      editable={editable}
      extensions={[json()]}
      height="100%"
      value={value}
      onChange={onChange}
      onKeyDown={(event) => {
        if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
          event.preventDefault();
          onRunRequest?.();
        }
      }}
    />
  );
}
