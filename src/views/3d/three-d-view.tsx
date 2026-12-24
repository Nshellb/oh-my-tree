import { Backdrop } from "@/components/backdrop";
import { TreeStage } from "./tree-stage";

/**
 * Shown while data-view on <html> is "3d". The canvas is see-through, so the backdrop
 * shows around the tree.
 */
export function ThreeDView() {
  return (
    <Backdrop className="hidden view-3d:flex" sleighRise={0.28}>
      <TreeStage />
    </Backdrop>
  );
}
