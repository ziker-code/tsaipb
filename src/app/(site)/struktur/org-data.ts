import { brandOf } from "@/lib/divisions";

export type DivisionSlug =
  | "executive-board"
  | "talent-improvement"
  | "talent-engagement"
  | "media-design"
  | "branding-external"
  | "social-project";

export interface OfficerNode {
  name: string;
  role: string;
  tld: string;
  photoUrl?: string;
}

export interface StaffNode {
  name: string;
  role: "Anggota";
  tld: string;
  photoUrl?: string;
}

export interface ExecutiveBoardData {
  pillar: "01";
  slug: "executive-board";
  name: string;
  code: string;
  tagline: string;
  president: OfficerNode;
  vicePresident: OfficerNode;
  officers: OfficerNode[];
}

export interface DivisionOrgData {
  pillar: "02" | "03" | "04" | "05" | "06";
  slug: Exclude<DivisionSlug, "executive-board">;
  name: string;
  code: string;
  tagline: string;
  director: OfficerNode;
  officers: OfficerNode[];
  staff: StaffNode[];
}

export const executiveBoardData: ExecutiveBoardData = {
  pillar: "01",
  slug: "executive-board",
  name: "Executive Board",
  code: "EB",
  tagline: "Poros koordinasi, arah strategis, dan tata kelola organisasi.",
  president: {
    name: "Qonita Hadaya Hikmahputri Dinanti",
    role: "President",
    tld: "TLD 24",
  },
  vicePresident: {
    name: "Farrel Agri Firdaus",
    role: "Vice President",
    tld: "TLD 24",
  },
  officers: [
    {
      name: "Fahmi Maulana Ardyansyah",
      role: "Secretary 1",
      tld: "TLD 24",
    },
    {
      name: "Raisa Nashita Nasution",
      role: "Secretary 2",
      tld: "TLD 25",
    },
    {
      name: "Nabila Kirana Feldawati",
      role: "Treasurer 1",
      tld: "TLD 24",
    },
    {
      name: "Muhammad Fazza Ilham Ersafero",
      role: "Treasurer 2",
      tld: "TLD 25",
    },
  ],
};

export const peerDivisionsData: DivisionOrgData[] = [
  {
    pillar: "02",
    slug: "talent-improvement",
    name: "Talent Improvement",
    code: "TI",
    tagline: "Pemetaan potensi dan ruang bertumbuh bagi setiap pengurus.",
    director: {
      name: "Muhammad Khayruhanif",
      role: "Director",
      tld: "TLD 25",
    },
    officers: [
      {
        name: "Khoirul Rahman",
        role: "Secretary",
        tld: "TLD 25",
      },
      {
        name: "Amalia Azzahra Nurrochmat",
        role: "Treasurer",
        tld: "TLD 25",
      },
    ],
    staff: [
      { name: "Tiara Citra", role: "Anggota", tld: "TLD 26" },
      { name: "Akbara Fasyah", role: "Anggota", tld: "TLD 26" },
      { name: "Cyovinly Okta Fernandez", role: "Anggota", tld: "TLD 26" },
      { name: "Stefanus Gavriel Aurellius Tanurahardja", role: "Anggota", tld: "TLD 26" },
    ],
  },
  {
    pillar: "03",
    slug: "talent-engagement",
    name: "Talent Engagement",
    code: "TE",
    tagline: "Merawat kehangatan, apresiasi, dan rasa saling memiliki.",
    director: {
      name: "Gilang Firman Syah",
      role: "Director",
      tld: "TLD 25",
    },
    officers: [
      {
        name: "Intan Zabrina",
        role: "Secretary",
        tld: "TLD 25",
      },
      {
        name: "Veira Gabriela Rumapea",
        role: "Treasurer",
        tld: "TLD 25",
      },
    ],
    staff: [
      { name: "Mochammad Fazril Zulki", role: "Anggota", tld: "TLD 26" },
      { name: "Muhamad Reza Ramdani", role: "Anggota", tld: "TLD 26" },
      { name: "Zefania Astrid Kenchana", role: "Anggota", tld: "TLD 26" },
      { name: "Jeryco Lois Timothy Siregar", role: "Anggota", tld: "TLD 26" },
    ],
  },
  {
    pillar: "04",
    slug: "media-design",
    name: "Media and Design",
    code: "MD",
    tagline: "Merangkai identitas visual dan cerita perjalanan organisasi.",
    director: {
      name: "Mochammad Tri Sutrisno",
      role: "Director",
      tld: "TLD 25",
    },
    officers: [
      {
        name: "Naura Girlastin Bachri",
        role: "Secretary",
        tld: "TLD 25",
      },
      {
        name: "Adzkia Muftia Rahman",
        role: "Treasurer",
        tld: "TLD 25",
      },
    ],
    staff: [
      { name: "Angelina Patricia Rotua Gultom", role: "Anggota", tld: "TLD 26" },
      { name: "Bintang Raihan", role: "Anggota", tld: "TLD 26" },
      { name: "Hayatul Fata Qarnaini", role: "Anggota", tld: "TLD 26" },
      { name: "Luthfi Nabil Ramadhan", role: "Anggota", tld: "TLD 26" },
      { name: "M. Azzikra Al Buchori", role: "Anggota", tld: "TLD 26" },
    ],
  },
  {
    pillar: "05",
    slug: "branding-external",
    name: "Branding and External",
    code: "BE",
    tagline: "Membangun citra positif dan jejaring kolaborasi eksternal.",
    director: {
      name: "Tatjana Hermayani",
      role: "Director",
      tld: "TLD 25",
    },
    officers: [
      {
        name: "Saskia Ananda Putri",
        role: "Secretary",
        tld: "TLD 25",
      },
      {
        name: "Aribah Bella Karunisa",
        role: "Treasurer",
        tld: "TLD 25",
      },
    ],
    staff: [
      { name: "Faza Raihanah", role: "Anggota", tld: "TLD 26" },
      { name: "Dhafintyo Asadel Budiwan", role: "Anggota", tld: "TLD 25" },
      { name: "Fitria Alfareza", role: "Anggota", tld: "TLD 26" },
      { name: "Aditya Triamaliza", role: "Anggota", tld: "TLD 26" },
    ],
  },
  {
    pillar: "06",
    slug: "social-project",
    name: "Social Project",
    code: "SP",
    tagline: "Menghadirkan pengabdian dan dampak nyata bagi masyarakat.",
    director: {
      name: "Maulana Rumi",
      role: "Director",
      tld: "TLD 25",
    },
    officers: [
      {
        name: "Mulia Uswah Azizah",
        role: "Secretary",
        tld: "TLD 25",
      },
      {
        name: "Hauzaan Hafizh Aqillah",
        role: "Treasurer",
        tld: "TLD 25",
      },
    ],
    staff: [
      { name: "Jesselyn Carissa Siburian", role: "Anggota", tld: "TLD 26" },
      { name: "Hafis Fadilah", role: "Anggota", tld: "TLD 26" },
      { name: "Chesta Zerlina Utami", role: "Anggota", tld: "TLD 26" },
      { name: "Tiara May Arsita", role: "Anggota", tld: "TLD 26" },
    ],
  },
];

export const allDepartments: Array<{
  slug: DivisionSlug;
  name: string;
  code: string;
  tagline: string;
  memberCount: number;
}> = [
  {
    slug: executiveBoardData.slug,
    name: executiveBoardData.name,
    code: executiveBoardData.code,
    tagline: executiveBoardData.tagline,
    memberCount: 2 + executiveBoardData.officers.length,
  },
  ...peerDivisionsData.map((d) => ({
    slug: d.slug,
    name: d.name,
    code: d.code,
    tagline: d.tagline,
    memberCount: 1 + d.officers.length + d.staff.length,
  })),
];

export function isDivisionSlug(value: string): value is DivisionSlug {
  return allDepartments.some((d) => d.slug === value);
}

export function getPeerDivision(slug: string): DivisionOrgData | undefined {
  return peerDivisionsData.find((d) => d.slug === slug);
}

/** Konfigurasi foto profil pengurus (disimpan di `settings.member_photos` tanpa ubah skema DB). */
export interface MemberPhotoConfig {
  url: string;
  /** Posisi horizontal object-position dalam persen (0–100, default 50). */
  x: number;
  /** Posisi vertikal object-position dalam persen (0–100, default 20). */
  y: number;
  /** Skala zoom foto dalam lingkaran (1–2, default 1). */
  zoom: number;
}

export type MemberPhotoMap = Record<string, MemberPhotoConfig>;

/** Kunci unik deterministik dari nama pengurus untuk pemetaan foto. */
export function memberPhotoKey(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export interface FlatOrgMember {
  key: string;
  name: string;
  role: string;
  tld: string;
  divisionSlug: DivisionSlug;
  divisionName: string;
  scale: "president" | "lead" | "officer" | "staff";
}

/** Daftar datar seluruh 42 pengurus berurutan per departemen (dipakai di /admin/pengurus). */
export function getAllOrgMembers(): FlatOrgMember[] {
  const eb: FlatOrgMember[] = [
    {
      key: memberPhotoKey(executiveBoardData.president.name),
      name: executiveBoardData.president.name,
      role: executiveBoardData.president.role,
      tld: executiveBoardData.president.tld,
      divisionSlug: "executive-board",
      divisionName: executiveBoardData.name,
      scale: "president",
    },
    {
      key: memberPhotoKey(executiveBoardData.vicePresident.name),
      name: executiveBoardData.vicePresident.name,
      role: executiveBoardData.vicePresident.role,
      tld: executiveBoardData.vicePresident.tld,
      divisionSlug: "executive-board",
      divisionName: executiveBoardData.name,
      scale: "lead",
    },
    ...executiveBoardData.officers.map((o) => ({
      key: memberPhotoKey(o.name),
      name: o.name,
      role: o.role,
      tld: o.tld,
      divisionSlug: "executive-board" as const,
      divisionName: executiveBoardData.name,
      scale: "officer" as const,
    })),
  ];

  const peers: FlatOrgMember[] = peerDivisionsData.flatMap((d) => [
    {
      key: memberPhotoKey(d.director.name),
      name: d.director.name,
      role: d.director.role,
      tld: d.director.tld,
      divisionSlug: d.slug,
      divisionName: d.name,
      scale: "lead" as const,
    },
    ...d.officers.map((o) => ({
      key: memberPhotoKey(o.name),
      name: o.name,
      role: o.role,
      tld: o.tld,
      divisionSlug: d.slug,
      divisionName: d.name,
      scale: "officer" as const,
    })),
    ...d.staff.map((s) => ({
      key: memberPhotoKey(s.name),
      name: s.name,
      role: s.role,
      tld: s.tld,
      divisionSlug: d.slug,
      divisionName: d.name,
      scale: "staff" as const,
    })),
  ]);

  return [...eb, ...peers];
}

/** Bayangan jatuh searah berdimensi (kanan-atas ~45° -> kiri-bawah) mengikuti siluet asli logo. */
export function getLogoDirectionalShadow(slug: DivisionSlug, isRoot = false): string {
  const b = brandOf(slug);
  if (isRoot || slug === "executive-board") {
    return [
      "drop-shadow(-3px 4px 3px rgba(4, 41, 26, 0.36))",
      "drop-shadow(-10px 14px 8px rgba(4, 41, 26, 0.24))",
      "drop-shadow(-20px 26px 14px rgba(176, 24, 94, 0.14))",
    ].join(" ");
  }
  return [
    "drop-shadow(-3px 4px 3px rgba(4, 41, 26, 0.32))",
    "drop-shadow(-10px 14px 8px rgba(4, 41, 26, 0.22))",
    `drop-shadow(-20px 26px 14px ${b.color}22)`,
  ].join(" ");
}
