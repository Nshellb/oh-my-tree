import { Backdrop } from "@/components/backdrop";
import { ChristmasTree } from "./christmas-tree";
import { Snow } from "./snow";
import "./theme.css";

/** The illustrated tree. Shown unless data-view on <html> names another view. */
export function ClassicView() {
  return (
    <Backdrop className="flex view-3d:hidden retro:hidden" sleighRise={0.36}>
      <ChristmasTree className="h-auto max-h-[calc(100dvh-2rem)] w-full max-w-2xl" />
      <Snow />
    </Backdrop>
  );
}
