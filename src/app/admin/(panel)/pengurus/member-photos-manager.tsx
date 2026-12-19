"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/icon";
import { brandOf } from "@/lib/divisions";
import { cn } from "@/lib/cn";
import { uploadImage } from "@/lib/admin/image";
import {
  allDepartments,
  type DivisionSlug,
  type FlatOrgMember,
  type MemberPhotoConfig,
  type MemberPhotoMap,
} from "@/app/(site)/struktur/org-data";
import { deleteMemberPhoto, saveMemberPhoto } from "./actions";

const SCALE_PX: Record<FlatOrgMember["scale"], { desktop: number; mobile: number; label: string }> = {
  president: { desktop: 76, mobile: 62, label: "President (76px / 62px)" },
  lead: { desktop: 68, mobile: 56, label: "VP / Director (68px / 56px)" },
  officer: { desktop: 60, mobile: 50, label: "Secretary / Treasurer (60px / 50px)" },
  staff: { desktop: 54, mobile: 46, label: "Anggota (54px / 46px)" },
};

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

function CircleAvatarPreview({
  src,
  name,
  accent,
  soft,
  x,
  y,
  zoom,
  sizePx,
  isPresident = false,
  showGuides = false,
  onDimensions,
}: {
  src: string;
  name: string;
  accent: string;
  soft: string;
  x: number;
  y: number;
  zoom: number;
  sizePx: number;
  isPresident?: boolean;
  showGuides?: boolean;
  onDimensions?: (w: number, h: number) => void;
}) {
  const ringColor = isPresident ? "rgba(181, 166, 108, 0.65)" : `${accent}52`;

  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-full"
      style={{
        width: sizePx,
        height: sizePx,
        boxShadow: [
          `0 0 0 1.25px ${ringColor}`,
          "inset -1.5px 1.5px 3px rgba(255, 255, 255, 0.78)",
          "-3px 4px 4px -1px rgba(4, 41, 26, 0.30)",
          "-10px 14px 8px -3px rgba(4, 41, 26, 0.20)",
        ].join(", "),
        background: `radial-gradient(circle at 72% 24%, #ffffff 0%, ${soft} 68%, ${accent}22 100%)`,
      }}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- mendukung pratinjau blob lokal & ImageKit
        <img
          src={src}
          alt={`Pratinjau ${name}`}
          onLoad={(e) => {
            if (onDimensions) {
              onDimensions(e.currentTarget.naturalWidth, e.currentTarget.naturalHeight);
            }
          }}
          className="size-full object-cover"
          style={{
            objectPosition: `${x}% ${y}%`,
            transform: zoom > 1 ? `scale(${zoom})` : undefined,
            transformOrigin: `${x}% ${y}%`,
          }}
        />
      ) : (
        <span
          className="flex size-full select-none items-center justify-center font-medium tracking-tight"
          style={{ color: accent, fontSize: Math.max(12, Math.round(sizePx * 0.28)) }}
        >
          {getInitials(name)}
        </span>
      )}

      {/* Garis bantu tipis (crosshair) untuk memudahkan mengecek posisi wajah di tengah lingkaran */}
      {showGuides && src && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <span className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 border-l border-dashed border-white/65" />
          <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 border-t border-dashed border-white/65" />
          <span className="absolute inset-3 rounded-full border border-dashed border-white/45" />
        </div>
      )}
    </div>
  );
}

function PhotoEditorModal({
  member,
  existing,
  onClose,
  onUpdated,
}: {
  member: FlatOrgMember;
  existing?: MemberPhotoConfig;
  onClose: () => void;
  onUpdated: (nextMap: MemberPhotoMap) => void;
}) {
  const b = brandOf(member.divisionSlug);
  const spec = SCALE_PX[member.scale];
  const fileRef = useRef<HTMLInputElement>(null);

  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(existing?.url ?? "");
  const [x, setX] = useState<number>(existing?.x ?? 50);
  const [y, setY] = useState<number>(existing?.y ?? 20);
  const [zoom, setZoom] = useState<number>(existing?.zoom ?? 1);
  const [dims, setDims] = useState<{ w: number; h: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [busy, onClose]);

  useEffect(() => {
    return () => {
      if (previewUrl.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function onPickFile(file?: File) {
    if (!file) return;
    if (previewUrl.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    setPendingFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setDims(null);
    setX(50);
    setY(20);
    setZoom(1);
    setError("");
    if (fileRef.current) fileRef.current.value = "";
  }

  const fitStatus = useMemo(() => {
    if (!previewUrl || !dims) return null;
    const minSide = Math.min(dims.w, dims.h);
    const ratio = dims.w / dims.h;

    if (minSide < 200) {
      return {
        tone: "warn" as const,
        title: `Resolusi kecil (${dims.w}×${dims.h}px)`,
        detail: "Foto mungkin terlihat sedikit buram. Disarankan minimal 300×300px.",
      };
    }
    if (ratio > 1.45 || ratio < 0.68) {
      return {
        tone: "info" as const,
        title: `Rasio persegi panjang (${dims.w}×${dims.h}px)`,
        detail: "Bagian pinggir akan terpotong lingkaran. Geser slider posisi & zoom agar wajah pas di tengah.",
      };
    }
    return {
      tone: "ok" as const,
      title: `Cocok untuk frame lingkaran (${dims.w}×${dims.h}px)`,
      detail: "Proporsi foto sudah pas. Kamu tetap bisa geser posisi atau zoom jika ingin lebih presisi.",
    };
  }, [previewUrl, dims]);

  async function handleSave() {
    if (!previewUrl) {
      setError("Pilih foto terlebih dahulu.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const finalUrl = pendingFile ? await uploadImage(pendingFile, "members") : previewUrl;
      const res = await saveMemberPhoto({ key: member.key, url: finalUrl, x, y, zoom });
      if (res.error) {
        setError(res.error);
        return;
      }
      if (res.map) onUpdated(res.map);
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan foto.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!existing?.url) return;
    setBusy(true);
    setError("");
    try {
      const res = await deleteMemberPhoto(member.key);
      if (res.error) {
        setError(res.error);
        return;
      }
      if (res.map) onUpdated(res.map);
      onClose();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Atur foto ${member.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/60 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div className="max-h-[92svh] w-full max-w-2xl overflow-y-auto rounded-[var(--radius-card)] bg-white p-6 shadow-lift sm:p-7">
        {/* Header modal */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: b.color }}>
              {member.divisionName} · {member.role} · {member.tld}
            </p>
            <h2 className="mt-1 text-xl font-semibold text-brand-900">{member.name}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Tutup"
            className="grid size-9 shrink-0 place-items-center rounded-xl text-muted hover:bg-canvas hover:text-ink"
          >
            <Icon name="close" className="size-5" />
          </button>
        </div>

        {/* Area Pratinjau & Cek Fit Lingkaran */}
        <div className="mt-6 grid gap-6 sm:grid-cols-[1fr_1fr]">
          {/* Kiri: Pratinjau besar + garis bantu */}
          <div className="flex flex-col items-center rounded-2xl bg-canvas p-5 text-center">
            <p className="mb-4 text-xs font-medium text-muted">Cek Posisi di Lingkaran (dengan garis bantu)</p>
            <CircleAvatarPreview
              src={previewUrl}
              name={member.name}
              accent={b.color}
              soft={b.soft}
              x={x}
              y={y}
              zoom={zoom}
              sizePx={148}
              isPresident={member.scale === "president"}
              showGuides
              onDimensions={(w, h) => setDims({ w, h })}
            />
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-700 px-4 py-2 text-xs font-semibold text-white hover:bg-brand-800 disabled:opacity-50"
              >
                <Icon name="cloud-upload-outline" className="size-4" />
                {previewUrl ? "Ganti Foto" : "Pilih Foto"}
              </button>
              {previewUrl && (
                <button
                  type="button"
                  onClick={() => {
                    setX(50);
                    setY(20);
                    setZoom(1);
                  }}
                  disabled={busy}
                  className="rounded-full bg-white px-3.5 py-2 text-xs font-medium text-ink ring-1 ring-line hover:bg-brand-50"
                >
                  Reset Posisi
                </button>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => onPickFile(e.target.files?.[0])}
            />
          </div>

          {/* Kanan: Pratinjau asli ukuran Desktop & Mobile di /struktur */}
          <div className="flex flex-col justify-between rounded-2xl bg-canvas p-5">
            <div>
              <p className="text-center text-xs font-medium text-muted">Tampilan Asli di Halaman Struktur</p>
              <p className="mt-0.5 text-center text-[11px] text-muted/80">{spec.label}</p>

              <div className="mt-5 flex items-end justify-center gap-7">
                <div className="flex flex-col items-center">
                  <CircleAvatarPreview
                    src={previewUrl}
                    name={member.name}
                    accent={b.color}
                    soft={b.soft}
                    x={x}
                    y={y}
                    zoom={zoom}
                    sizePx={spec.desktop}
                    isPresident={member.scale === "president"}
                  />
                  <span className="mt-2.5 text-[11px] text-muted">Desktop</span>
                </div>
                <div className="flex flex-col items-center">
                  <CircleAvatarPreview
                    src={previewUrl}
                    name={member.name}
                    accent={b.color}
                    soft={b.soft}
                    x={x}
                    y={y}
                    zoom={zoom}
                    sizePx={spec.mobile}
                    isPresident={member.scale === "president"}
                  />
                  <span className="mt-2.5 text-[11px] text-muted">Mobile</span>
                </div>
              </div>
            </div>

            <div className="mt-5 text-center">
              <p
                className="text-xs font-semibold"
                style={{ color: member.scale === "president" ? "var(--color-gold-600)" : b.color }}
              >
                {member.role}
              </p>
              <p className="mt-0.5 text-sm font-medium text-ink">{member.name}</p>
              <p className="text-[11px] text-muted">{member.tld}</p>
            </div>
          </div>
        </div>

        {/* Status Fit Check otomatis */}
        {fitStatus && (
          <div
            className={cn(
              "mt-4 rounded-xl px-4 py-3 text-xs leading-relaxed",
              fitStatus.tone === "ok" && "bg-brand-50 text-brand-900",
              fitStatus.tone === "info" && "bg-gold-100 text-brand-900",
              fitStatus.tone === "warn" && "bg-amber-50 text-amber-900",
            )}
          >
            <p className="font-semibold">{fitStatus.title}</p>
            <p className="mt-0.5 opacity-85">{fitStatus.detail}</p>
          </div>
        )}

        {/* Slider Posisi & Zoom */}
        {previewUrl && (
          <div className="mt-5 grid gap-4 rounded-2xl bg-canvas/70 p-4 sm:grid-cols-3">
            <label className="block text-xs font-medium text-ink">
              <span className="flex justify-between">
                <span>Kiri – Kanan</span>
                <span className="tabular-nums text-muted">{x}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={x}
                onChange={(e) => setX(Number(e.target.value))}
                className="mt-2 w-full accent-brand-700"
              />
            </label>
            <label className="block text-xs font-medium text-ink">
              <span className="flex justify-between">
                <span>Atas – Bawah</span>
                <span className="tabular-nums text-muted">{y}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={y}
                onChange={(e) => setY(Number(e.target.value))}
                className="mt-2 w-full accent-brand-700"
              />
            </label>
            <label className="block text-xs font-medium text-ink">
              <span className="flex justify-between">
                <span>Zoom</span>
                <span className="tabular-nums text-muted">{zoom.toFixed(2)}×</span>
              </span>
              <input
                type="range"
                min={1}
                max={2}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="mt-2 w-full accent-brand-700"
              />
            </label>
          </div>
        )}

        {error && (
          <p className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-xs text-red-700">
            {error}
          </p>
        )}

        {/* Aksi Simpan / Hapus */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          {existing?.url ? (
            <button
              type="button"
              onClick={handleDelete}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              <Icon name="trash-outline" className="size-4" />
              Hapus Foto
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="rounded-full px-4 py-2 text-xs font-medium text-muted hover:bg-canvas hover:text-ink"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={busy || !previewUrl}
              className="inline-flex items-center gap-2 rounded-full bg-brand-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-brand-800 disabled:opacity-50"
            >
              {busy && <Icon name="sync" className="size-3.5 animate-spin" />}
              {busy ? "Menyimpan…" : "Simpan Foto"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function MemberPhotosManager({
  members,
  initialPhotos,
}: {
  members: FlatOrgMember[];
  initialPhotos: MemberPhotoMap;
}) {
  const [photos, setPhotos] = useState<MemberPhotoMap>(initialPhotos);
  const [filterSlug, setFilterSlug] = useState<DivisionSlug | "all">("all");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<FlatOrgMember | null>(null);

  const uploadedCount = useMemo(
    () => members.filter((m) => Boolean(photos[m.key]?.url)).length,
    [members, photos],
  );

  const visibleMembers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members.filter((m) => {
      if (filterSlug !== "all" && m.divisionSlug !== filterSlug) return false;
      if (q && !m.name.toLowerCase().includes(q) && !m.role.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [members, filterSlug, query]);

  return (
    <div className="space-y-6">
      {/* Ringkasan & Pencarian */}
      <div className="flex flex-col gap-4 rounded-[var(--radius-card)] bg-white p-5 ring-1 ring-brand-100 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-brand-900">
            {uploadedCount} / {members.length} pengurus sudah memiliki foto
          </p>
          <p className="mt-0.5 text-xs text-muted">
            Foto disimpan di ImageKit & preferensi posisi lingkaran disimpan di pengaturan (tanpa mengubah struktur tabel lama).
          </p>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama atau jabatan…"
          className="w-full rounded-xl border border-brand-100 bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:border-brand-700 focus:outline-none sm:w-64"
        />
      </div>

      {/* Filter per Departemen */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilterSlug("all")}
          className={cn(
            "rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
            filterSlug === "all"
              ? "bg-brand-700 text-white"
              : "bg-white text-ink ring-1 ring-brand-100 hover:bg-brand-50",
          )}
        >
          Semua ({members.length})
        </button>
        {allDepartments.map((d) => {
          const b = brandOf(d.slug);
          const on = filterSlug === d.slug;
          return (
            <button
              key={d.slug}
              type="button"
              onClick={() => setFilterSlug(d.slug)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                on ? "text-white" : "bg-white text-ink ring-1 ring-brand-100 hover:bg-brand-50",
              )}
              style={on ? { backgroundColor: b.color } : undefined}
            >
              <Image src={b.logo} alt="" width={16} height={16} className="size-4 object-contain" />
              <span>{d.name}</span>
            </button>
          );
        })}
      </div>

      {/* Grid Pengurus */}
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleMembers.map((member) => {
          const b = brandOf(member.divisionSlug);
          const cfg = photos[member.key];
          return (
            <li
              key={member.key}
              className="flex items-center gap-4 rounded-[var(--radius-card)] bg-white p-4 ring-1 ring-brand-100 transition-shadow hover:shadow-card"
            >
              <CircleAvatarPreview
                src={cfg?.url ?? ""}
                name={member.name}
                accent={b.color}
                soft={b.soft}
                x={cfg?.x ?? 50}
                y={cfg?.y ?? 20}
                zoom={cfg?.zoom ?? 1}
                sizePx={56}
                isPresident={member.scale === "president"}
              />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold" style={{ color: b.color }}>
                  {member.role} · {member.tld}
                </p>
                <p className="truncate text-sm font-medium text-brand-900">{member.name}</p>
                <p className="truncate text-[11px] text-muted">{member.divisionName}</p>
                <button
                  type="button"
                  onClick={() => setEditing(member)}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800 transition-colors hover:bg-brand-700 hover:text-white"
                >
                  <Icon name={cfg?.url ? "create-outline" : "cloud-upload-outline"} className="size-3.5" />
                  {cfg?.url ? "Atur / Cek Fit" : "Unggah Foto"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {editing && (
        <PhotoEditorModal
          key={editing.key}
          member={editing}
          existing={photos[editing.key]}
          onClose={() => setEditing(null)}
          onUpdated={(nextMap) => setPhotos(nextMap)}
        />
      )}
    </div>
  );
}
