import Image from "next/image";
import Link from "next/link";

import { ECOMMERCE_PRODUCTS, HQ, OUTLET_MENU } from "@/modules/home/constants/menu-data";

import { ORIGINS } from "../shared/content";
import { RevealA } from "./RevealA";

/**
 * Seksi beranda arah A sesudah sinematik mesin (Ferdi, 2026-11-27: beranda tidak sinematik seluruhnya,
 * punya pratinjau halaman lain dan seksi khusus beranda). Semua isi dari data nyata proyek: produk dan
 * harga dari katalog kemasan, menu dari menu cetak outlet, alamat dan jam dari HQ (menu-data.ts).
 *
 * Grinder tampil di seksi menu sebagai still 2.5D dari depan kanan, supaya lencana MANGKOCAK dan emblem jangkarnya
 * terlihat (butir 7 perbaikan tahap 6), tanpa alas kotak di bawahnya (butir 6). Tiap seksi punya
 * bentuk visual sendiri (taste S-32): bento produk dengan satu produk unggulan, panggung grinder dengan
 * daftar minuman, rantai bertitik untuk pratinjau Tentang, dan pita kontak, dan satu koreografi masuk sendiri
 * (butir 8): kartu produk terbuka dari bawah, grinder naik dan garis harga tergambar, garis rantai tergambar
 * lalu titiknya menyala bergiliran, dan fakta kontak tersusun di bawah garisnya.
 */
const SIGNATURE = OUTLET_MENU.find((c) => c.id === "signature")?.items ?? [];
const MENU_COUNT = OUTLET_MENU.reduce((n, c) => n + c.items.length, 0);
const [SMALL, MEDIUM, GOLD] = ECOMMERCE_PRODUCTS;

const CHAIN = [
  { title: "Kebun", body: "Biji hijau dari sembilan daerah, robusta dan arabika." },
  { title: "Roastery Sako", body: "Disangrai batch kecil di mesin kami sendiri." },
  { title: "Outlet HQ", body: "Diseduh setiap hari di Jln Siaran, Sako." },
  { title: "Jangkar Keliling", body: "Menu inti dibawa armada ke titik kota." },
];

export function SectionsA() {
  return (
    <div className="aa-after">
      <RevealA />

      {/* Produk: satu produk unggulan besar, dua lainnya bertumpuk, daftar asal di sampingnya. */}
      <section className="aa-sec aa-products" data-ground="ground-step" data-check="section" data-form="bento" data-motion-mode="regular" data-enter="bento" aria-labelledby="aa-products-h">
        <header className="aa-sec-head">
          <p className="aa-place aa-mono">Untuk dibawa pulang</p>
          <h2 id="aa-products-h" className="aa-display">
            <span className="aa-mline"><span>Kopi sangrai kami,</span></span>
            <span className="aa-mline"><span>dalam kemasan.</span></span>
          </h2>
        </header>
        <div className="aa-bento">
          <article className="aa-product aa-product-main">
            <div className="aa-product-img">
              <Image src={GOLD.image} alt={`Kemasan ${GOLD.name}`} fill sizes="(max-width: 1023px) 92vw, 44vw" />
            </div>
            <div className="aa-product-body">
              <h3>{GOLD.name}</h3>
              <p className="aa-price">{GOLD.price}</p>
            </div>
          </article>
          {[MEDIUM, SMALL].map((p) => (
            <article key={p.sku} className="aa-product">
              <div className="aa-product-img">
                <Image src={p.image} alt={`Kemasan ${p.name}`} fill sizes="(max-width: 1023px) 44vw, 20vw" />
              </div>
              <div className="aa-product-body">
                <h3>{p.name}</h3>
                <p className="aa-price">{p.price}</p>
              </div>
            </article>
          ))}
          <aside className="aa-origin-list" aria-label="Sepuluh kopi dari sembilan daerah">
            <p className="aa-mono">Sepuluh kopi, sembilan daerah</p>
            <dl>
              <dt>Robusta</dt>
              <dd>{ORIGINS.robusta.map((o) => o.name).join(", ")}</dd>
              <dt>Arabika</dt>
              <dd>{ORIGINS.arabika.map((o) => o.name).join(", ")}</dd>
            </dl>
            <Link className="aa-btn" href="/id/produk">
              Lihat semua produk
            </Link>
          </aside>
        </div>
      </section>

      {/* Menu outlet: grinder sebagai still 2.5D di atas alas pamer, minuman unggulan di sampingnya. */}
      <section className="aa-sec aa-menu" data-ground="light-pool" data-check="section" data-form="stage" data-motion-mode="regular" data-enter="stage" aria-labelledby="aa-menu-h">
        <div className="aa-menu-stage" data-asset="apps/web/public/arah/grinder-kanan.webp">
          <div className="aa-menu-floor" aria-hidden="true" />
          <Image
            src="/arah/grinder-kanan.webp"
            alt="Grinder di bar outlet Jangkar: badan hitam doff, corong kaca gelap, lencana segitiga MANGKOCAK di rumah motor, dan emblem jangkar krom bertali di kolomnya"
            width={1200}
            height={1200}
            sizes="(max-width: 1023px) 80vw, 36vw"
          />
          <span className="aa-menu-tag aa-mono">Grinder di bar outlet Sako</span>
        </div>
        <div className="aa-menu-copy">
          <p className="aa-place aa-mono">Menu outlet</p>
          <h2 id="aa-menu-h" className="aa-display">
            <span className="aa-mline"><span>Digiling sesaat</span></span>
            <span className="aa-mline"><span>sebelum diseduh.</span></span>
          </h2>
          <p className="aa-sec-lede">
            Biji yang sama dari roastery kami, digiling di bar outlet HQ Sako. {MENU_COUNT} minuman di menu, harga sama di armada
            Jangkar Keliling untuk yang tersedia di sana.
          </p>
          <ul className="aa-drinks">
            {SIGNATURE.map((d) => (
              <li key={d.name}>
                <span>{d.name}</span>
                <i aria-hidden="true" />
                <b>{d.price}</b>
              </li>
            ))}
          </ul>
          <Link className="aa-link" href="/id/menu">
            Lihat menu outlet
          </Link>
        </div>
      </section>

      {/* Tentang: rantai Jangkar dari kebun sampai armada, satu garis yang menghubungkan empat titik. */}
      <section className="aa-sec aa-chain" data-ground="plaster" data-check="section" data-form="timeline" data-motion-mode="regular" data-enter="chain" aria-labelledby="aa-chain-h">
        <header className="aa-sec-head">
          <p className="aa-place aa-mono">Jangkar Coffee Industry</p>
          <h2 id="aa-chain-h" className="aa-display">
            <span className="aa-mline"><span>Roastery dulu,</span></span>
            <span className="aa-mline"><span>lalu sampai ke gelas.</span></span>
          </h2>
        </header>
        <ol className="aa-chain-line">
          {CHAIN.map((c) => (
            <li key={c.title}>
              <i aria-hidden="true" />
              <h3>{c.title}</h3>
              <p>{c.body}</p>
            </li>
          ))}
        </ol>
        <div className="aa-chain-foot">
          <Image src="/brand/keliling-logo.webp" alt="Logo Jangkar Keliling" width={96} height={96} />
          <Link className="aa-link" href="/id/tentang">
            Kenali Jangkar
          </Link>
        </div>
      </section>

      {/* Kontak: pita alamat, jam, dan kanal, dengan satu aksi. */}
      <section className="aa-sec aa-contact" data-ground="floor" data-check="section" data-form="band" data-motion-mode="regular" data-enter="band" aria-labelledby="aa-contact-h">
        <div className="aa-contact-head">
          <p className="aa-place aa-mono">HQ {HQ.name}</p>
          <h2 id="aa-contact-h" className="aa-display">
            <span className="aa-mline"><span>Mampir ke roastery</span></span>
            <span className="aa-mline"><span>dan outlet kami.</span></span>
          </h2>
        </div>
        <dl className="aa-contact-facts">
          <div>
            <dt>Alamat</dt>
            <dd>{HQ.address}</dd>
          </div>
          <div>
            <dt>Buka</dt>
            <dd>{HQ.hours}</dd>
          </div>
          <div>
            <dt>Telepon dan WhatsApp</dt>
            <dd>
              <a href={HQ.phoneHref}>{HQ.phone}</a>
            </dd>
          </div>
          <div>
            <dt>Instagram</dt>
            <dd>
              <a href={HQ.instagram.href}>{HQ.instagram.label}</a>
            </dd>
          </div>
        </dl>
        <div className="aa-contact-actions">
          <Link className="aa-btn" href="/id/kontak">
            Hubungi kami
          </Link>
        </div>
      </section>
    </div>
  );
}
