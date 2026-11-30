import { HeaderA } from "@/modules/arah/a/HeaderA";
import { JourneyA } from "@/modules/arah/a/JourneyA";
import { SectionsA } from "@/modules/arah/a/SectionsA";

/** Arah A terpilih (Lantai sangrai): pembuka dan anatomi mesin 3D, lalu seksi beranda biasa (tahap 5). */
export default function ArahAPage() {
  return (
    <div className="aa" data-page="landing" data-page-model="sections" data-slice="arah-a" data-motion-plan="mixed" data-languages="id en">
      <HeaderA />
      <main>
        <JourneyA />
        <SectionsA />
      </main>
    </div>
  );
}
