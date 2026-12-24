import { Toolbar } from "@/components/toolbar";
import { ThreeDView } from "@/views/3d/three-d-view";
import { ClassicView } from "@/views/classic/classic-view";
import { RetroView } from "@/views/retro/retro-view";

// All views are always in the page; data-view on <html> decides which one shows.
export default function Home() {
  return (
    <main className="flex flex-1 flex-col">
      <ClassicView />
      <ThreeDView />
      <RetroView />
      <Toolbar />
    </main>
  );
}
