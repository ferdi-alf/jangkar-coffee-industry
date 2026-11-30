import { HeaderB } from "@/modules/arah/b/HeaderB";
import { JourneyB } from "@/modules/arah/b/JourneyB";

/** Slice arah B, Bara: pembuka dan empat babak sangrai di panggung 3D (tahap 5). */
export default function ArahBPage() {
  return (
    <div className="ab" data-page="landing" data-page-model="sections" data-slice="arah-b" data-motion-plan="mixed" data-languages="id en">
      <HeaderB />
      <main>
        <JourneyB />
      </main>
    </div>
  );
}
