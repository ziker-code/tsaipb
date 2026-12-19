import { requireAdmin } from "@/lib/admin/auth";
import { AdminPageHeader } from "@/components/admin/page-header";
import { getAllOrgMembers, type MemberPhotoMap } from "@/app/(site)/struktur/org-data";
import { MemberPhotosManager } from "./member-photos-manager";

export default async function AdminPengurusPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("settings").select("value").eq("key", "member_photos").maybeSingle();
  const initialPhotos: MemberPhotoMap =
    data?.value && typeof data.value === "object" && !Array.isArray(data.value)
      ? (data.value as MemberPhotoMap)
      : {};
  const members = getAllOrgMembers();

  return (
    <>
      <AdminPageHeader
        title="Foto Pengurus"
        description="Unggah foto profil pengurus TSA IPB 2026 dan cek apakah posisinya sudah pas di dalam frame lingkaran."
      />
      <MemberPhotosManager members={members} initialPhotos={initialPhotos} />
    </>
  );
}
