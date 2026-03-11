import { useEffect, useState } from "react";

type SettingsDialogProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (specUrl: string, rpcUrl: string) => void;
  rpcUrl: string;
  specUrl: string;
};

export function SettingsDialog({
  isOpen,
  onClose,
  onSave,
  rpcUrl,
  specUrl
}: SettingsDialogProps) {
  const [draftSpecUrl, setDraftSpecUrl] = useState(specUrl);
  const [draftRpcUrl, setDraftRpcUrl] = useState(rpcUrl);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setDraftSpecUrl(specUrl);
    setDraftRpcUrl(rpcUrl);
  }, [isOpen, rpcUrl, specUrl]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="dialog-backdrop" role="presentation" onClick={onClose}>
      <div
        aria-modal="true"
        className="dialog"
        role="dialog"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="dialog-header">
          <div>
            <p className="eyebrow">Settings</p>
            <h2>Connection Configuration</h2>
          </div>
          <button className="button button-ghost" type="button" onClick={onClose}>
            Close
          </button>
        </header>

        <label className="stacked-field">
          <span className="field-label">OpenRPC spec URL</span>
          <input
            placeholder="/openrpc.json"
            type="text"
            value={draftSpecUrl}
            onChange={(event) => setDraftSpecUrl(event.target.value)}
          />
        </label>

        <label className="stacked-field">
          <span className="field-label">JSON-RPC endpoint URL</span>
          <input
            placeholder="/rpc/json"
            type="text"
            value={draftRpcUrl}
            onChange={(event) => setDraftRpcUrl(event.target.value)}
          />
        </label>

        <footer className="dialog-footer">
          <button className="button button-secondary" type="button" onClick={onClose}>
            Cancel
          </button>
          <button
            className="button button-primary"
            type="button"
            onClick={() => onSave(draftSpecUrl.trim() || "/openrpc.json", draftRpcUrl.trim() || "/rpc/json")}
          >
            Save and Reload
          </button>
        </footer>
      </div>
    </div>
  );
}
