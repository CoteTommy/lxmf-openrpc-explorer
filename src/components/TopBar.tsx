type TopBarProps = {
  onOpenSettings: () => void;
  onSearchChange: (value: string) => void;
  rpcUrl: string;
  searchQuery: string;
  specUrl: string;
};

export function TopBar({
  onOpenSettings,
  onSearchChange,
  rpcUrl,
  searchQuery,
  specUrl
}: TopBarProps) {
  return (
    <header className="topbar">
      <div className="brand">
        <p className="eyebrow">Developer Tool</p>
        <strong>LXMF OpenRPC Explorer</strong>
      </div>

      <label className="search-field">
        <span className="field-label">Search</span>
        <input
          id="method-search-input"
          placeholder="Filter methods by name or summary"
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </label>

      <div className="connection-summary">
        <div>
          <span className="field-label">Spec</span>
          <code>{specUrl}</code>
        </div>
        <div>
          <span className="field-label">RPC</span>
          <code>{rpcUrl}</code>
        </div>
      </div>

      <button className="button button-secondary" type="button" onClick={onOpenSettings}>
        Settings
      </button>
    </header>
  );
}
