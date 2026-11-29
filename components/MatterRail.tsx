"use client";

import { matterStatus, type MatterRecord } from "@lib/matters";

type MatterRailProps = {
  matters: MatterRecord[];
  activeId: string | null;
  onOpen: (id: string) => void;
  onNew: () => void;
  onDelete?: (id: string) => void;
  onExportPack?: () => void;
  onImportPack?: (file: File) => void;
};

function relTime(iso: string): string {
  const delta = Date.now() - new Date(iso).getTime();
  const mins = Math.max(0, Math.round(delta / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}

export default function MatterRail({
  matters,
  activeId,
  onOpen,
  onNew,
  onDelete,
  onExportPack,
  onImportPack,
}: MatterRailProps) {
  return (
    <aside className="matter-rail" aria-label="Saved matters">
      <div className="matter-rail-head">
        <p>Matters</p>
        <button type="button" className="matter-new" onClick={onNew}>
          + New
        </button>
      </div>
      <ul>
        {matters.length === 0 ? (
          <li className="matter-empty">Nothing saved yet. Drafts stay on this workspace after refresh.</li>
        ) : (
          matters.map((matter) => {
            const status = matterStatus(matter);
            return (
              <li key={matter.id}>
                <button
                  type="button"
                  className={`matter-item ${matter.id === activeId ? "is-active" : ""}`}
                  onClick={() => onOpen(matter.id)}
                >
                  <span className="matter-item-title">{matter.title}</span>
                  <span className={`matter-status is-${status}`}>{status}</span>
                  <span className="matter-item-meta">{relTime(matter.updatedAt)}</span>
                </button>
                {onDelete ? (
                  <button
                    type="button"
                    className="matter-del"
                    aria-label={`Delete ${matter.title}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      if (window.confirm("Delete this matter from the workspace?")) onDelete(matter.id);
                    }}
                  >
                    Delete
                  </button>
                ) : null}
              </li>
            );
          })
        )}
      </ul>
      <div className="pack-actions">
        {onExportPack ? (
          <button type="button" className="matter-pack" onClick={onExportPack}>
            Export pack
          </button>
        ) : null}
        {onImportPack ? (
          <label className="matter-pack">
            Import pack
            <input
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) onImportPack(file);
                event.target.value = "";
              }}
            />
          </label>
        ) : null}
      </div>
    </aside>
  );
}
