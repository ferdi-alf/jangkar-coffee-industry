"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { VisitorMap } from "@/modules/admin/components/VisitorMap";
import { countryName } from "@/modules/admin/constants/country-centroids";
import { useSession } from "@/modules/admin/hooks/useSession";
import { EmptyState, ErrorState } from "@/shared/components/States";
import { qk } from "@/shared/constants/query-keys";
import { api } from "@/shared/lib/api-client";

import {
  attentionItems,
  auditSentence,
  catalogFigures,
  entityLabel,
  greeting,
  groupAudit,
  longDate,
  num,
  primaryAction,
  shortDateTime,
  shortDay,
  summarySentence,
  today,
  totalVisits,
  type Overview,
} from "./overview";

/**
 * Ringkasan situs, arah "Meja pagi" (docs/design/panel.md bagian 3).
 *
 * Urutan menurut peringkat peran: perlu perhatian, kunjungan dan hari ini, asal pengunjung, kesiapan isi,
 * jejak. Setiap angka tampil SEKALI: pesan baru dan item habis hanya di daftar perhatian, total 30 hari hanya
 * di kartu kunjungan, hari ini hanya di ubin tinta (check-layout `dashboard-*`).
 *
 * Grafik hanya dari data nyata (CLAUDE.md): tidak ada pendapatan, tidak ada konversi. Warna seri dari token:
 * emas untuk muat halaman, tinta bergaris putus untuk pengunjung berbeda (satu aksen per layar).
 */
const SERIES = "var(--a-accent)";
const INK = "var(--a-text)";
const AXIS = "var(--a-text-3)";
const GRID = "var(--a-line)";

export function useOverview() {
  return useQuery({ queryKey: qk.stats, queryFn: () => api.get<Overview>("/stats/overview") });
}

/** Aksi utama di kepala halaman: berubah menurut keadaan, jadi ia membaca kueri yang sama dengan isi. */
export function DashboardAction() {
  const { data } = useOverview();
  const action = primaryAction(data);
  return (
    <Link className="adm-btn" data-variant="primary" data-check="primary-action" href={action.href}>
      {action.label}
    </Link>
  );
}

export function DashboardHome() {
  const { data, isLoading, error, refetch } = useOverview();
  const { user } = useSession();
  /* Tanggal dibaca sekali per pasang komponen; halaman klien, jadi tidak ada beda server dan klien. */
  const now = useMemo(() => new Date(), []);

  if (error) {
    return (
      <div className="adm-card">
        <ErrorState body="Ringkasan belum bisa dimuat. Periksa koneksi, lalu coba lagi." onRetry={() => void refetch()} />
      </div>
    );
  }

  return (
    <div className="adm-dash" data-loading={isLoading}>
      <Opening data={data} name={user?.name ?? ""} now={now} />

      <div className="adm-row" data-split="70-30">
        <VisitsCard data={data} />
        <div className="adm-stack">
          <TodayTile data={data} />
          <ChannelCard data={data} />
        </div>
      </div>

      <div className="adm-row" data-split="60-40" data-row="origin">
        <OriginCard data={data} />
        <div className="adm-stack" data-variant="ready">
          <ReadinessCard data={data} />
          <CatalogBlock data={data} />
        </div>
      </div>

      <ActivityCard data={data} />
    </div>
  );
}

function Opening({ data, name, now }: { data?: Overview; name: string; now: Date }) {
  const items = data ? attentionItems(data) : [];
  return (
    <section className="adm-card adm-open" data-check="opening" aria-labelledby="dash-greet">
      <Image
        className="adm-open-leaf"
        src="/kopi/bayang-daun.webp"
        alt=""
        aria-hidden="true"
        width={900}
        height={600}
        sizes="(max-width: 1023px) 70vw, 420px"
        priority
      />
      <div className="adm-open-copy">
        <p className="adm-kicker">
          <time dateTime={now.toISOString().slice(0, 10)}>{longDate(now)}</time>
        </p>
        <h2 id="dash-greet" className="adm-open-greet">
          {greeting(now)}
          {name ? `, ${name}` : ""}
        </h2>
        <p className="adm-open-lede">{data ? summarySentence(data) : "Memuat keadaan situs..."}</p>
      </div>
      <div className="adm-open-list">
        <h3 className="adm-mini-title">Perlu perhatian</h3>
        {data ? (
          <ul className="adm-attn">
            {items.map((item) => (
              <li key={item.key} data-tone={item.tone}>
                <span className="adm-attn-dot" aria-hidden="true" />
                <span className="adm-attn-text">{item.text}</span>
                {item.href ? (
                  <Link className="adm-attn-link" href={item.href}>
                    {item.link}
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <div className="adm-skel" style={{ height: 96 }} />
        )}
      </div>
    </section>
  );
}

function VisitsCard({ data }: { data?: Overview }) {
  const days = data?.visitsByDay ?? [];
  const empty = Boolean(data) && totalVisits(data!) === 0;
  return (
    <section className="adm-card" data-fixed="true" data-check="widget" data-widget="chart" aria-labelledby="dash-visits">
      <div className="adm-card-head">
        <div>
          <h2 id="dash-visits">Kunjungan situs, 30 hari</h2>
          <p className="adm-figure">
            {data ? <b>{num(totalVisits(data))}</b> : <span className="adm-skel" style={{ width: 90, height: 30 }} />}
            <span>muat halaman</span>
          </p>
        </div>
        <ul className="adm-legend-inline" aria-label="Keterangan garis">
          <li data-series="visits">Muat halaman</li>
          <li data-series="uniques">Pengunjung berbeda</li>
        </ul>
      </div>
      <div className="adm-card-body adm-chart-body">
        {empty ? (
          <EmptyState compact title="Belum ada kunjungan tercatat" body="Grafik terisi begitu situs dibuka pengunjung." />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={days} margin={{ top: 8, right: 8, bottom: 0, left: -14 }}>
              <CartesianGrid stroke={GRID} vertical={false} />
              <XAxis
                dataKey="date"
                tickFormatter={shortDay}
                tick={{ fontSize: 11, fill: AXIS }}
                tickLine={false}
                axisLine={{ stroke: GRID }}
                minTickGap={40}
                interval="preserveStartEnd"
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: AXIS }} tickLine={false} axisLine={false} />
              <Tooltip
                labelFormatter={(value) => `Tanggal ${shortDay(String(value))}`}
                formatter={(value, name) => [num(Number(value ?? 0)), name === "uniques" ? "Pengunjung berbeda" : "Muat halaman"]}
                contentStyle={{ fontSize: 12, borderRadius: 4, border: "1px solid #E6DED4" }}
              />
              {/* `linear`, bukan `monotone`: spline melengkung di bawah nol, dan cacah tidak bisa negatif. */}
              <Line type="linear" dataKey="visits" stroke={SERIES} strokeWidth={2} dot={false} isAnimationActive={false} />
              <Line
                type="linear"
                dataKey="uniques"
                stroke={INK}
                strokeWidth={1.5}
                strokeDasharray="4 3"
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
      {/* Dua batas R-086, tertulis di kartunya sendiri. */}
      <p className="adm-card-foot">
        Menghitung muat halaman, bukan orang, jadi bot ikut terhitung. Kunjungan tanpa negara itu normal.
        {data && !data.trackingConfigured ? " Pencatat sedang mati: grafik rata bukan berarti situs sepi." : ""}
      </p>
    </section>
  );
}

function TodayTile({ data }: { data?: Overview }) {
  const now = data ? today(data) : null;
  const peak = Math.max(1, ...(now?.week ?? []).map((d) => d.visits));
  return (
    <section className="adm-card adm-tile-ink" data-check="widget" data-widget="sparkline" aria-labelledby="dash-today">
      <h2 id="dash-today" className="adm-mini-title">
        Hari ini
      </h2>
      {now ? (
        <>
          <p className="adm-figure" data-size="lg">
            <b>{num(now.visits)}</b>
            <span>muat halaman</span>
          </p>
          <p className="adm-tile-note">{num(now.uniques)} pengunjung berbeda</p>
          {/* Satu label untuk seluruh batang: label per batang yang tersembunyi saling bertumpuk (check-layout). */}
          <div
            className="adm-spark"
            role="img"
            aria-label={`Muat halaman tujuh hari terakhir: ${now.week.map((d) => `${shortDay(d.date)} ${num(d.visits)}`).join(", ")}`}
          >
            {now.week.map((day, index) => (
              <span
                key={day.date}
                style={{ height: `${Math.max(6, (day.visits / peak) * 100)}%` }}
                data-today={index === now.week.length - 1}
              />
            ))}
          </div>
          <p className="adm-spark-note">7 hari terakhir, paling kanan hari ini</p>
        </>
      ) : (
        <div className="adm-skel" style={{ height: 96, opacity: 0.2 }} />
      )}
    </section>
  );
}

function ChannelCard({ data }: { data?: Overview }) {
  const rows = data?.channelCounts ?? [];
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <section className="adm-card adm-pad" data-check="widget" data-widget="pill-bars" aria-labelledby="dash-channel">
      <h2 id="dash-channel" className="adm-mini-title">
        Item menu per kanal
      </h2>
      <ul className="adm-bars">
        {rows.map((row) => (
          <li key={row.channel}>
            <span className="adm-bars-label">{row.channel === "keliling" ? "Keliling" : "Outlet"}</span>
            <span className="adm-bars-track" aria-hidden="true">
              <span style={{ width: `${(row.count / max) * 100}%` }} data-series={row.channel} />
            </span>
            <b>{num(row.count)}</b>
          </li>
        ))}
      </ul>
    </section>
  );
}

function OriginCard({ data }: { data?: Overview }) {
  const rows = data?.visitsByCountry ?? [];
  return (
    <section className="adm-card" data-fixed="true" data-check="widget" data-widget="chart" aria-labelledby="dash-origin">
      <div className="adm-card-head">
        <div>
          <h2 id="dash-origin">Asal pengunjung</h2>
          <p>30 hari terakhir, dari lokasi yang dikirim Vercel.</p>
        </div>
      </div>
      <div className="adm-card-body adm-origin">
        {data && rows.length === 0 ? (
          <EmptyState compact title="Belum ada kunjungan tercatat" />
        ) : (
          <>
            <div className="adm-origin-map" aria-hidden="true">
              <VisitorMap rows={rows} />
            </div>
            <ol className="adm-geo-list adm-origin-list" aria-label={`${rows.length} asal pengunjung`}>
              {rows.map((row, index) => (
                <li key={row.country ?? "unknown"}>
                  <span>
                    <i>{index + 1}</i>
                    {countryName(row.country)}
                  </span>
                  <b>{num(row.visits)}</b>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </section>
  );
}

function ReadinessCard({ data }: { data?: Overview }) {
  return (
    <section className="adm-card" data-check="widget" data-widget="divider-stat" aria-labelledby="dash-ready">
      <div className="adm-card-head">
        <div>
          <h2 id="dash-ready">Kesiapan isi dua bahasa</h2>
          <p>Berapa entri yang sudah punya versi English.</p>
        </div>
      </div>
      <div className="adm-card-body">
        <ul className="adm-ready">
          {(data?.translation ?? []).map((row) => {
            const share = row.total === 0 ? 1 : row.en / row.total;
            return (
              <li key={row.entity} data-full={row.en >= row.total}>
                <span className="adm-ready-name">{entityLabel(row.entity)}</span>
                <span className="adm-ready-figure">
                  <b>{num(row.en)}</b> dari {num(row.total)}
                </span>
                <span className="adm-ready-track" aria-hidden="true">
                  <span style={{ width: `${share * 100}%` }} />
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Katalog dalam angka tercetak, dipisah garis rambut (`divider-stat`); setinggi sisa kolom. */
function CatalogBlock({ data }: { data?: Overview }) {
  return (
    <section className="adm-card" data-check="widget" data-widget="divider-stat" aria-labelledby="dash-catalog">
      <div className="adm-card-head">
        <div>
          <h2 id="dash-catalog">Katalog</h2>
        </div>
      </div>
      <dl className="adm-figs">
        {data
          ? catalogFigures(data).map((f) => (
              <div key={f.key}>
                <dt>{f.unit}</dt>
                <dd>{num(f.value)}</dd>
              </div>
            ))
          : Array.from({ length: 4 }, (_, i) => <div key={i} className="adm-skel" style={{ height: 44 }} />)}
      </dl>
    </section>
  );
}

function ActivityCard({ data }: { data?: Overview }) {
  const rows = groupAudit(data?.recentAudit ?? []);
  return (
    <section className="adm-card" data-check="widget" data-widget="activity" aria-labelledby="dash-activity">
      <div className="adm-card-head">
        <div>
          <h2 id="dash-activity">Perubahan terakhir</h2>
          <p>Siapa mengubah apa di panel, enam peristiwa terbaru.</p>
        </div>
      </div>
      {data && rows.length === 0 ? (
        <EmptyState compact art="roasted" title="Belum ada perubahan tercatat" />
      ) : (
        <ol className="adm-activity">
          {rows.map(({ row, times }, index) => (
            <li key={`${row.at}-${index}`}>
              <time dateTime={row.at}>{shortDateTime(row.at)}</time>
              <span className="adm-activity-what">
                <b>{auditSentence(row)}</b>
                {times > 1 ? <span>, {times} kali hari itu</span> : null}
                {row.summary && row.action !== "login" ? <span> {row.summary}</span> : null}
              </span>
              <span className="adm-activity-who">{row.actor ?? "Sistem"}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
