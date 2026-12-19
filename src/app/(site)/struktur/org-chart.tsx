"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import * as m from "motion/react-m";
import { brandOf } from "@/lib/divisions";
import { cn } from "@/lib/cn";
import { Icon } from "@/components/icon";
import {
  executiveBoardData,
  getLogoDirectionalShadow,
  getPeerDivision,
  memberPhotoKey,
  peerDivisionsData,
  type DivisionSlug,
  type MemberPhotoConfig,
  type MemberPhotoMap,
  type OfficerNode,
  type StaffNode,
} from "./org-data";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Posisi horizontal 5 departemen setara dalam koordinat SVG 0..1000. */
const PEER_X = [100, 300, 500, 700, 900] as const;

/** Bayangan jatuh searah (kanan-atas -> kiri-bawah) untuk garis chart agar berdimensi. */
const LINE_SHADOW_FILTER =
  "drop-shadow(-2px 3px 2px rgba(4, 41, 26, 0.24)) drop-shadow(-6px 8px 5px rgba(4, 41, 26, 0.12))";

function getInitials(name: string) {
  const parts = name
    .replace(/\./g, "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/** Helper: path ortogonal lurus (vertikal & horizontal) dengan sudut membulat 10px. */
function orthoPath(x0: number, y0: number, x1: number, y1: number, midY: number, radius = 10): string {
  const dx = x1 - x0;
  if (Math.abs(dx) < 1) {
    return `M ${x0} ${y0} L ${x1} ${y1}`;
  }
  const dir = dx > 0 ? 1 : -1;
  const r = Math.min(radius, Math.abs(dx) / 2, Math.abs(midY - y0) - 1, Math.abs(y1 - midY) - 1);
  return [
    `M ${x0} ${y0}`,
    `L ${x0} ${midY - r}`,
    `Q ${x0} ${midY}, ${x0 + dir * r} ${midY}`,
    `L ${x1 - dir * r} ${midY}`,
    `Q ${x1} ${midY}, ${x1} ${midY + r}`,
    `L ${x1} ${y1}`,
  ].join(" ");
}

type ProfileScale = "president" | "lead" | "officer" | "staff";

const FRAME_SIZE_CLASS: Record<ProfileScale, string> = {
  president: "size-[3.875rem] sm:size-[4.75rem]", // 62px -> 76px
  lead: "size-[3.5rem] sm:size-[4.25rem]", // 56px -> 68px
  officer: "size-[3.125rem] sm:size-[3.75rem]", // 50px -> 60px
  staff: "size-[2.875rem] sm:size-[3.375rem]", // 46px -> 54px
};

const INITIALS_SIZE_CLASS: Record<ProfileScale, string> = {
  president: "text-base sm:text-lg",
  lead: "text-sm sm:text-base",
  officer: "text-xs sm:text-sm",
  staff: "text-xs",
};

/**
 * Node profil pengurus dengan frame foto lingkaran presisi &
 * directional cast shadow berdimensi (cahaya kanan-atas ~45° -> bayangan jatuh ke kiri-bawah).
 * Dipakai untuk SEMUA pengurus (President, VP, Director, Secretary, Treasurer, dan Anggota).
 */
function MemberProfileNode({
  member,
  photo,
  accent,
  soft,
  scale,
}: {
  member: OfficerNode | StaffNode;
  photo?: MemberPhotoConfig;
  accent: string;
  soft: string;
  scale: ProfileScale;
}) {
  const isPresident = scale === "president";
  const ringColor = isPresident ? "rgba(181, 166, 108, 0.62)" : `${accent}4c`;
  const src = photo?.url || member.photoUrl || "";
  const posX = photo?.x ?? 50;
  const posY = photo?.y ?? 20;
  const zoom = photo?.zoom ?? 1;

  return (
    <div className="group/node flex flex-col items-center text-center">
      <div
        className={cn(
          "relative overflow-hidden rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/node:-translate-y-0.5 group-hover/node:translate-x-0.5",
          FRAME_SIZE_CLASS[scale],
        )}
        style={{
          boxShadow: [
            `0 0 0 1.25px ${ringColor}`,
            "inset -1.5px 1.5px 3px rgba(255, 255, 255, 0.78)",
            // Contact shadow rapat + directional cast shadow diagonal ke kiri-bawah
            "-3px 4px 4px -1px rgba(4, 41, 26, 0.34)",
            "-10px 14px 8px -3px rgba(4, 41, 26, 0.24)",
            "-20px 26px 14px -6px rgba(4, 41, 26, 0.12)",
          ].join(", "),
          background: `radial-gradient(circle at 72% 24%, #ffffff 0%, ${soft} 68%, ${accent}22 100%)`,
        }}
      >
        {src ? (
          <Image
            src={src}
            alt={`Foto ${member.name}`}
            fill
            sizes="88px"
            className="object-cover"
            style={{
              objectPosition: `${posX}% ${posY}%`,
              transform: zoom > 1 ? `scale(${zoom})` : undefined,
              transformOrigin: `${posX}% ${posY}%`,
            }}
          />
        ) : (
          <span
            className={cn(
              "flex size-full select-none items-center justify-center font-medium tracking-tight",
              INITIALS_SIZE_CLASS[scale],
            )}
            style={{ color: accent }}
            aria-hidden="true"
          >
            {getInitials(member.name)}
          </span>
        )}
      </div>

      <p
        className="mt-3 text-[11px] font-semibold tracking-[0.04em] sm:text-xs"
        style={{ color: isPresident ? "var(--color-gold-600)" : accent }}
      >
        {member.role}
      </p>
      <p className="mt-0.5 max-w-[13.5rem] text-sm font-medium leading-snug text-ink sm:text-[15px]">
        {member.name}
      </p>
      <p className="mt-0.5 text-[11px] tracking-[0.04em] text-muted">{member.tld}</p>
    </div>
  );
}

/** Konektor vertikal ortogonal (warna aksen departemen, 100% tersambung). */
function OrthoVerticalStem({
  color,
  height = 60,
  delay = 0.05,
}: {
  color: string;
  height?: number;
  delay?: number;
}) {
  return (
    <m.svg
      aria-hidden="true"
      viewBox={`0 0 16 ${height}`}
      className="mx-auto w-4 shrink-0 overflow-visible"
      style={{ height, filter: LINE_SHADOW_FILTER, transformOrigin: "top center" }}
      initial={{ opacity: 0, scaleY: 0.72 }}
      animate={{ opacity: 1, scaleY: 1 }}
      transition={{ duration: 0.42, delay, ease: EASE }}
    >
      <path
        d={`M 8 0 L 8 ${height}`}
        fill="none"
        stroke={color}
        strokeOpacity="0.68"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
      <circle cx="8" cy={height - 2} r="2.8" fill={color} />
    </m.svg>
  );
}

/** Percabangan ortogonal korporat (warna aksen departemen, 100% tersambung, sudut membulat 10px). */
function OrthoBranchFork({
  count,
  color,
  height = 84,
  delay = 0.08,
  className,
}: {
  count: number;
  color: string;
  height?: number;
  delay?: number;
  className?: string;
}) {
  const width = 1000;
  const startX = 500;
  const midY = Math.round(height / 2);
  const targets = Array.from({ length: count }, (_, i) => ((i + 0.5) / count) * width);

  return (
    <m.svg
      aria-hidden="true"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={cn("w-full overflow-visible", className)}
      style={{ height, filter: LINE_SHADOW_FILTER, transformOrigin: "top center" }}
      initial={{ opacity: 0, scaleY: 0.78 }}
      animate={{ opacity: 1, scaleY: 1 }}
      transition={{ duration: 0.48, delay, ease: EASE }}
    >
      {targets.map((tx, idx) => (
        <path
          key={idx}
          d={orthoPath(startX, 0, tx, height, midY, 10)}
          fill="none"
          stroke={color}
          strokeOpacity="0.68"
          strokeWidth="1.85"
          vectorEffect="non-scaling-stroke"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
      <circle cx={startX} cy="2" r="2.8" fill={color} />
      {targets.map((tx, idx) => (
        <circle key={`dot-${idx}`} cx={tx} cy={height - 1.5} r="2.8" fill={color} />
      ))}
    </m.svg>
  );
}

/** Node logo departemen yang langsung mengarahkan ke `/struktur/[slug]` pada halaman ringkasan. */
function DepartmentLinkNode({
  slug,
  name,
  memberCount,
  isRoot = false,
  onHoverChange,
}: {
  slug: DivisionSlug;
  name: string;
  memberCount: number;
  isRoot?: boolean;
  onHoverChange?: (hovering: boolean) => void;
}) {
  const b = brandOf(slug);
  const shadow = getLogoDirectionalShadow(slug, isRoot);

  return (
    <Link
      href={`/struktur/${slug}`}
      onMouseEnter={() => onHoverChange?.(true)}
      onMouseLeave={() => onHoverChange?.(false)}
      onFocus={() => onHoverChange?.(true)}
      onBlur={() => onHoverChange?.(false)}
      className={cn(
        "group/dept relative flex flex-col items-center rounded-2xl text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-500",
        isRoot ? "px-3 py-2" : "px-0.5 py-1.5 sm:px-2 sm:py-2 lg:px-3",
      )}
    >
      <span
        className={cn(
          "relative flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/dept:-translate-y-0.5 group-hover/dept:translate-x-0.5 group-hover/dept:scale-105",
          isRoot
            ? "size-16 sm:size-20 lg:size-[6.5rem]"
            : "size-10 sm:size-14 lg:size-[5rem]",
        )}
      >
        <Image
          src={b.logo}
          alt={`Logo ${name}`}
          width={150}
          height={150}
          style={{ filter: shadow }}
          className="relative size-full object-contain"
        />
      </span>

      <span
        className={cn(
          "relative font-medium leading-tight tracking-[-0.015em] text-ink transition-colors duration-300 group-hover/dept:text-brand-900",
          isRoot
            ? "mt-3 text-sm sm:mt-4 sm:text-base lg:text-lg"
            : "mt-2 text-[10px] sm:mt-3 sm:text-xs lg:mt-4 lg:text-[15px]",
        )}
      >
        {name}
      </span>

      <span
        className={cn(
          "relative mt-1 inline-flex items-center gap-1 text-muted sm:gap-1.5",
          isRoot ? "text-[11px]" : "text-[9px] sm:text-[11px]",
        )}
      >
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 rounded-full sm:size-2"
          style={{ backgroundColor: b.color }}
        />
        <span className="hidden sm:inline">{memberCount} pengurus</span>
        <span className="sm:hidden">{memberCount}</span>
        <Icon
          name="arrow-forward"
          className="hidden size-3 opacity-60 transition-transform duration-300 group-hover/dept:translate-x-0.5 group-hover/dept:opacity-100 sm:inline"
        />
      </span>
    </Link>
  );
}

/**
 * Halaman Ringkasan (`/struktur`):
 * - Desktop & Tablet (`md+`): Bagan korporat ortogonal 1 -> 5 departemen.
 * - Mobile (`< md`): Layout showcase logo yang lega & rapi tanpa garis chart (EB di atas + grid 2 kolom seimbang untuk 5 divisi).
 */
export function OverviewOrgChart() {
  const [hoveredSlug, setHoveredSlug] = useState<DivisionSlug | null>(null);
  const height = 116;
  const midY = 56;

  return (
    <div className="relative">
      <div className="mb-8 flex justify-center sm:mb-12">
        <p className="max-w-xs text-center text-xs leading-relaxed text-muted sm:max-w-none sm:text-sm">
          Klik logo departemen untuk melihat struktur &amp; profil pengurus
        </p>
      </div>

      {/* ═══════════════════ DESKTOP & TABLET (md+): Bagan Korporat 6 Departemen ═══════════════════ */}
      <div className="hidden md:block">
        {/* Root: Executive Board */}
        <div className="flex justify-center">
          <DepartmentLinkNode
            slug="executive-board"
            name={executiveBoardData.name}
            memberCount={2 + executiveBoardData.officers.length}
            isRoot
            onHoverChange={(h) => setHoveredSlug(h ? "executive-board" : null)}
          />
        </div>

        {/* Percabangan ortogonal korporat ke 5 departemen sejajar */}
        <div className="mx-auto max-w-6xl">
          <m.svg
            aria-hidden="true"
            viewBox={`0 0 1000 ${height}`}
            preserveAspectRatio="none"
            className="h-24 w-full overflow-visible lg:h-[7.25rem]"
            style={{ filter: LINE_SHADOW_FILTER, transformOrigin: "top center" }}
            initial={{ opacity: 0, scaleY: 0.8 }}
            animate={{ opacity: 1, scaleY: 1 }}
            transition={{ duration: 0.48, ease: EASE }}
          >
            {/* Batang utama & jalur horizontal hijau/sage TSA */}
            <line
              x1="500"
              y1="0"
              x2="500"
              y2={midY}
              stroke="#0a4d32"
              strokeOpacity="0.52"
              strokeWidth="1.85"
              vectorEffect="non-scaling-stroke"
              strokeLinecap="round"
            />
            <line
              x1={PEER_X[0] + 10}
              y1={midY}
              x2={PEER_X[4] - 10}
              y2={midY}
              stroke="#7fae96"
              strokeOpacity="0.72"
              strokeWidth="1.75"
              vectorEffect="non-scaling-stroke"
            />

            {/* 5 cabang turun dengan warna masing-masing departemen */}
            {peerDivisionsData.map((d, idx) => {
              const tx = PEER_X[idx];
              const b = brandOf(d.slug);
              const emphasized = hoveredSlug === d.slug;
              const isCenter = idx === 2;
              const dir = tx < 500 ? -1 : 1;
              const r = 10;

              const dropPath = isCenter
                ? `M 500 ${midY} L 500 ${height}`
                : `M ${tx - dir * r} ${midY} Q ${tx} ${midY}, ${tx} ${midY + r} L ${tx} ${height}`;

              return (
                <g key={d.slug}>
                  {emphasized && (
                    <path
                      d={orthoPath(500, 0, tx, height, midY, 10)}
                      fill="none"
                      stroke={b.color}
                      strokeOpacity="0.9"
                      strokeWidth="2.1"
                      vectorEffect="non-scaling-stroke"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                  <path
                    d={dropPath}
                    fill="none"
                    stroke={b.color}
                    strokeOpacity={emphasized ? 0.95 : 0.68}
                    strokeWidth={emphasized ? 2.1 : 1.85}
                    vectorEffect="non-scaling-stroke"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx={tx} cy={height - 1.5} r={emphasized ? 3.5 : 2.8} fill={b.color} />
                </g>
              );
            })}

            <circle cx="500" cy={midY} r="3" fill={brandOf("executive-board").color} />
          </m.svg>

          {/* 5 Departemen Sejajar */}
          <div className="mt-2 grid grid-cols-5 items-start gap-2">
            {peerDivisionsData.map((d) => (
              <div key={d.slug} className="flex justify-center">
                <DepartmentLinkNode
                  slug={d.slug}
                  name={d.name}
                  memberCount={1 + d.officers.length + d.staff.length}
                  onHoverChange={(h) => setHoveredSlug(h ? d.slug : null)}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ═══════════════════ MOBILE (< md): Showcase Logo Lega & Rapi (Tanpa Garis Chart) ═══════════════════ */}
      <div className="mx-auto max-w-sm md:hidden">
        {/* Executive Board sebagai poros utama di atas */}
        <div className="flex justify-center">
          <Link
            href="/struktur/executive-board"
            className="group/mdept flex flex-col items-center rounded-2xl px-4 py-2 text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-500"
          >
            <span className="flex size-20 items-center justify-center transition-transform duration-300 group-hover/mdept:scale-105">
              <Image
                src={brandOf("executive-board").logo}
                alt="Logo Executive Board"
                width={120}
                height={120}
                style={{ filter: getLogoDirectionalShadow("executive-board", true) }}
                className="size-full object-contain"
              />
            </span>
            <span className="mt-3.5 text-base font-medium leading-tight text-brand-900">
              {executiveBoardData.name}
            </span>
            <span className="mt-1 inline-flex items-center gap-1.5 text-xs text-muted">
              <span
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{ backgroundColor: brandOf("executive-board").color }}
              />
              <span>{2 + executiveBoardData.officers.length} pengurus</span>
              <Icon name="arrow-forward" className="size-3 opacity-60" />
            </span>
          </Link>
        </div>

        {/* Pemisah halus minimalis */}
        <div
          aria-hidden="true"
          className="mx-auto my-7 h-px w-24"
          style={{
            background: "linear-gradient(90deg, transparent, rgba(181, 166, 108, 0.5), transparent)",
          }}
        />

        {/* 5 Divisi dalam susunan 2 kolom seimbang (baris terakhir otomatis rata tengah) */}
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-8">
          {peerDivisionsData.map((d) => {
            const b = brandOf(d.slug);
            return (
              <Link
                key={d.slug}
                href={`/struktur/${d.slug}`}
                className="group/mdept flex w-[45%] flex-col items-center rounded-2xl px-2 py-2 text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-500"
              >
                <span className="flex size-16 items-center justify-center transition-transform duration-300 group-hover/mdept:scale-105">
                  <Image
                    src={b.logo}
                    alt={`Logo ${d.name}`}
                    width={100}
                    height={100}
                    style={{ filter: getLogoDirectionalShadow(d.slug) }}
                    className="size-full object-contain"
                  />
                </span>
                <span className="mt-3 text-sm font-medium leading-snug text-ink">
                  {d.name}
                </span>
                <span className="mt-1 inline-flex items-center gap-1.5 text-[11px] text-muted">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full"
                    style={{ backgroundColor: b.color }}
                  />
                  <span>{1 + d.officers.length + d.staff.length} pengurus</span>
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** Helper untuk memecah array menjadi baris-baris 2 kolom di mobile agar setiap baris tersambung garis chart. */
function chunkPairs<T>(items: T[]): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += 2) {
    rows.push(items.slice(i, i + 2));
  }
  return rows;
}

/**
 * Sub-Halaman Departemen (`/struktur/[slug]`):
 * Org chart korporat penuh dengan garis warna aksen departemen (lengkap di mobile & desktop)
 * serta frame foto profil untuk SEMUA pengurus.
 */
export function DepartmentOrgChart({
  slug,
  memberPhotos = {},
}: {
  slug: DivisionSlug;
  memberPhotos?: MemberPhotoMap;
}) {
  const b = brandOf(slug);
  const photoOf = (name: string) => memberPhotos[memberPhotoKey(name)];

  if (slug === "executive-board") {
    const data = executiveBoardData;
    const mobileOfficerRows = chunkPairs(data.officers);

    return (
      <div className="mx-auto max-w-5xl">
        {/* Level 1: President */}
        <div className="flex justify-center">
          <MemberProfileNode
            member={data.president}
            photo={photoOf(data.president.name)}
            accent={b.color}
            soft={b.soft}
            scale="president"
          />
        </div>

        <OrthoVerticalStem color={b.color} height={60} delay={0.05} />

        {/* Level 2: Vice President */}
        <div className="flex justify-center">
          <MemberProfileNode
            member={data.vicePresident}
            photo={photoOf(data.vicePresident.name)}
            accent={b.color}
            soft={b.soft}
            scale="lead"
          />
        </div>

        {/* Level 3 — Desktop (md+): 4 cabang sekaligus */}
        <div className="hidden md:block">
          <OrthoBranchFork count={4} color={b.color} height={84} delay={0.1} className="mt-1" />
          <div className="mt-4 grid grid-cols-4 gap-x-6 gap-y-8">
            {data.officers.map((officer) => (
              <MemberProfileNode
                key={officer.name}
                member={officer}
                photo={photoOf(officer.name)}
                accent={b.color}
                soft={b.soft}
                scale="officer"
              />
            ))}
          </div>
        </div>

        {/* Level 3 — Mobile (< md): tiap baris 2 kolom tersambung penuh oleh OrthoBranchFork */}
        <div className="md:hidden">
          {mobileOfficerRows.map((row, rowIdx) => (
            <div key={rowIdx}>
              <OrthoBranchFork count={row.length} color={b.color} height={58} delay={0.08 + rowIdx * 0.06} className="mt-2" />
              <div className={cn("mt-3 grid gap-x-4", row.length === 1 ? "grid-cols-1" : "grid-cols-2")}>
                {row.map((officer) => (
                  <MemberProfileNode
                    key={officer.name}
                    member={officer}
                    photo={photoOf(officer.name)}
                    accent={b.color}
                    soft={b.soft}
                    scale="officer"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 flex justify-center">
          <Link
            href={`/program?divisi=${data.slug}`}
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 transition-colors hover:text-brand-900"
          >
            <span>Lihat program Executive Board</span>
            <Icon name="arrow-forward" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    );
  }

  const data = getPeerDivision(slug);
  if (!data) return null;

  const mobileStaffRows = chunkPairs(data.staff);

  return (
    <div className="mx-auto max-w-5xl">
      {/* Level 1: Director */}
      <div className="flex justify-center">
        <MemberProfileNode
          member={data.director}
          photo={photoOf(data.director.name)}
          accent={b.color}
          soft={b.soft}
          scale="lead"
        />
      </div>

      {/* Level 2: Secretary & Treasurer (2 cabang tersambung penuh di mobile maupun desktop) */}
      <div className="mx-auto max-w-xl">
        <OrthoBranchFork count={2} color={b.color} height={68} delay={0.08} className="mt-1" />

        <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-8 sm:mt-4 sm:gap-x-10">
          {data.officers.map((officer) => (
            <MemberProfileNode
              key={officer.name}
              member={officer}
              photo={photoOf(officer.name)}
              accent={b.color}
              soft={b.soft}
              scale="officer"
            />
          ))}
        </div>
      </div>

      {/* Level 3: Anggota — Desktop (md+): 4 atau 5 cabang sekaligus */}
      <div className="hidden md:block">
        <OrthoBranchFork count={data.staff.length} color={b.color} height={84} delay={0.14} className="mt-2" />
        <div
          className={cn(
            "mt-4 grid gap-x-6 gap-y-8",
            data.staff.length === 5 ? "grid-cols-5" : "grid-cols-4",
          )}
        >
          {data.staff.map((member) => (
            <MemberProfileNode
              key={member.name}
              member={member}
              photo={photoOf(member.name)}
              accent={b.color}
              soft={b.soft}
              scale="staff"
            />
          ))}
        </div>
      </div>

      {/* Level 3: Anggota — Mobile (< md): tiap baris tersambung penuh oleh garis percabangan */}
      <div className="md:hidden">
        {mobileStaffRows.map((row, rowIdx) => (
          <div key={rowIdx}>
            {row.length === 1 ? (
              <OrthoVerticalStem color={b.color} height={48} delay={0.12 + rowIdx * 0.06} />
            ) : (
              <OrthoBranchFork count={2} color={b.color} height={58} delay={0.12 + rowIdx * 0.06} className="mt-2" />
            )}
            <div className={cn("mt-3 grid gap-x-4", row.length === 1 ? "grid-cols-1" : "grid-cols-2")}>
              {row.map((member) => (
                <MemberProfileNode
                  key={member.name}
                  member={member}
                  photo={photoOf(member.name)}
                  accent={b.color}
                  soft={b.soft}
                  scale="staff"
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-14 flex justify-center">
        <Link
          href={`/program?divisi=${data.slug}`}
          className="group inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 transition-colors hover:text-brand-900"
        >
          <span>Lihat program {data.name}</span>
          <Icon name="arrow-forward" className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
