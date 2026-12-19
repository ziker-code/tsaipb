"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { removeStoredImage } from "@/lib/admin/media";
import { tags } from "@/lib/data";
import type { MemberPhotoConfig, MemberPhotoMap } from "@/app/(site)/struktur/org-data";

export type ActionResult = { ok?: boolean; error?: string; map?: MemberPhotoMap };

function clamp(n: number, min: number, max: number) {
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
}

async function readCurrentMap(supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"]): Promise<MemberPhotoMap> {
  const { data } = await supabase.from("settings").select("value").eq("key", "member_photos").maybeSingle();
  if (!data?.value || typeof data.value !== "object" || Array.isArray(data.value)) return {};
  return { ...(data.value as MemberPhotoMap) };
}

/** Simpan atau perbarui foto + posisi/zoom satu pengurus di `settings.member_photos`. */
export async function saveMemberPhoto(input: {
  key: string;
  url: string;
  x: number;
  y: number;
  zoom: number;
}): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const key = input.key.trim();
  const url = input.url.trim();
  if (!key || !url) return { error: "Data foto tidak lengkap." };

  const current = await readCurrentMap(supabase);
  const prevUrl = current[key]?.url;

  const nextEntry: MemberPhotoConfig = {
    url,
    x: Math.round(clamp(input.x, 0, 100)),
    y: Math.round(clamp(input.y, 0, 100)),
    zoom: Math.round(clamp(input.zoom, 1, 2) * 100) / 100,
  };
  const nextMap: MemberPhotoMap = { ...current, [key]: nextEntry };

  const { error } = await supabase.from("settings").upsert({ key: "member_photos", value: nextMap });
  if (error) return { error: `Gagal menyimpan: ${error.message}` };

  // Hapus file lama di ImageKit jika URL diganti
  if (prevUrl && prevUrl !== url) {
    await removeStoredImage(supabase, prevUrl);
  }

  updateTag(tags.settings);
  return { ok: true, map: nextMap };
}

/** Hapus foto satu pengurus dari `settings.member_photos` dan bersihkan file di ImageKit. */
export async function deleteMemberPhoto(key: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const cleanKey = key.trim();
  if (!cleanKey) return { error: "Kunci pengurus tidak valid." };

  const current = await readCurrentMap(supabase);
  const prevUrl = current[cleanKey]?.url;
  const nextMap: MemberPhotoMap = { ...current };
  delete nextMap[cleanKey];

  const { error } = await supabase.from("settings").upsert({ key: "member_photos", value: nextMap });
  if (error) return { error: `Gagal menghapus: ${error.message}` };

  if (prevUrl) {
    await removeStoredImage(supabase, prevUrl);
  }

  updateTag(tags.settings);
  return { ok: true, map: nextMap };
}
