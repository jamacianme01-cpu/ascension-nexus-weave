import { useEffect, useState, type CSSProperties } from "react";
import { V1DesignViewport, type DesignView } from "./v1-design-viewport";
import type { CrystalSummary } from "@/lib/ascension/intent-crystals.functions";
type VisualCrystal = CrystalSummary & { drafts?: readonly {status: string}[] };
import "./crystal-surface.css";

export type RevealedPart = {
  name: string;
  location: string;
  purpose: string;
};

export type CrystalDesign = {
  title: string;
  summary: string;
  imageUrl: string | null;
  blueprintUrl: string | null;
  modelUrl: string | null;
};

export function CrystalSurface({
  working, design, view, rotateRequest, zoomRequest, crystals, selectedId, onRecall,
  parts = [], onExplainPart,
}: {
  working: boolean;
  design: CrystalDesign | null;
  view: DesignView;
  rotateRequest: number;
  zoomRequest: number;
  crystals: VisualCrystal[];
  selectedId: string | null;
  onRecall: (id: string) => void;
  /** Only actual components returned by the selected governed pathway. */
  parts?: readonly RevealedPart[];
  onExplainPart?: (part: RevealedPart) => void;
}) {
  const [selectedPart, setSelectedPart] = useState<number | null>(null);
  useEffect(() => {
    setSelectedPart(null);
  }, [selectedId, design?.title, design?.modelUrl, design?.imageUrl]);
  const highlighted = selectedPart === null ? null : parts[selectedPart] ?? null;
  const hasVisualization = Boolean(design?.modelUrl || design?.imageUrl || design?.blueprintUrl);
  const screenOpen = Boolean(design && hasVisualization);
  const threeViews = Boolean(design?.modelUrl);
  const centerMode: DesignView = view === "imploded" ? "imploded" : view === "assembled" ? "assembled" : "exploded";
  return <div className="ascension-crystals" aria-label="Living intent crystals">
    <div className="ascension-tree-intents" aria-label="Saved intentions on the Tree">
      {crystals.slice(0, 24).map((crystal, index) => { const drafts = crystal.drafts?.length ?? 0; return (
        <button type="button" key={crystal.id}
          className="ascension-tree-crystal"
          data-active={crystal.id === selectedId}
          data-verified={crystal.verifiedRevision !== null}
          data-drafts={drafts > 0}
          title={crystal.intent}
          aria-label={`Recall intent: ${crystal.intent}. ${drafts} unverified device drafts recorded`}
          style={{
            "--intent-x": `${49 + ((index * 37) % 42)}%`,
            "--intent-y": `${8 + ((index * 23) % 43)}%`,
            "--intent-delay": `${(index % 7) * -0.47}s`,
            "--intent-growth": `${1 + Math.min(0.6, crystal.verifiedGrowthCount * 0.09) + Math.min(0.28, drafts * 0.035)}`,
          } as CSSProperties}
          onClick={() => onRecall(crystal.id)}>
          <span className="ascension-crystal-facet" aria-hidden="true"/>
        </button>
      ); })}
    </div>
    {!screenOpen && (working || selectedId || design) && <div className="ascension-held-crystal"
      data-phase={working ? "descending" : "revealed"}
      role="status" aria-label={working ? "The Tree is saving your intent" : "The selected intent crystal is in the groundskeeper's hand"}>
      <span className="ascension-held-crystal-shell" aria-hidden="true"/>
      <span className="ascension-held-crystal-heart" aria-hidden="true"/>
    </div>}
    {design && hasVisualization && <section className="ascension-crystal-reality"
      data-three-views={threeViews} aria-label={`Knowledge revealed for ${design.title}`}>
      <div className="ascension-crystal-design-view">
        {threeViews ? <div className="ascension-inspection-triptych">
          {([
            { mode: "blueprint", name: "Blueprint", active: view === "blueprint" },
            { mode: centerMode, name: "Exploded / Imploded", active: view !== "blueprint" && view !== "dissect" },
            { mode: "dissect", name: "Dissect", active: view === "dissect" },
          ] as { mode: DesignView; name: string; active: boolean }[]).map((pane, index) =>
            <section key={index} className="ascension-inspection-pane" data-active={pane.active} aria-label={pane.name}>
              <h2>{pane.name}</h2>
              <V1DesignViewport modelUrl={design.modelUrl} imageUrl={null}
                blueprintUrl={pane.mode === "blueprint" ? design.blueprintUrl : null} mode={pane.mode}
                rotateRequest={pane.active ? rotateRequest : 0} zoomRequest={pane.active ? zoomRequest : 0}/>
            </section>)}
        </div> : <V1DesignViewport modelUrl={design.modelUrl} imageUrl={design.imageUrl}
          blueprintUrl={design.blueprintUrl} mode={view}
          rotateRequest={rotateRequest} zoomRequest={zoomRequest}/>}
      </div>
      {parts.length > 0 && <aside className="ascension-crystal-components"
        aria-label="Component labels for the selected pathway">
        <ul>
          {parts.map((part, index) => <li key={part.name + ":" + index}>
            <button type="button" aria-pressed={selectedPart === index}
              onClick={() => {
                setSelectedPart(index);
                onExplainPart?.(part);
              }}>{part.name}</button>
          </li>)}
        </ul>
        {highlighted && <div className="ascension-component-details" aria-live="polite">
          <dl>
            <dt>What</dt>
            <dd>{highlighted.name}</dd>
            <dt>Where</dt>
            <dd>{highlighted.location || "Not specified by the delivered model."}</dd>
            <dt>Does</dt>
            <dd>{highlighted.purpose || "Not specified by the delivered model."}</dd>
          </dl>
        </div>}
      </aside>}
    </section>}
    {design && !hasVisualization && <span className="sr-only">
      The recorded knowledge is available to hear. No measured model or picture was delivered for this intent.
    </span>}
  </div>;
}
