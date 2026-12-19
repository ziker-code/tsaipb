import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { brandOf } from "@/lib/divisions";
import { getMemberPhotos } from "@/lib/data";
import { cn } from "@/lib/cn";
import { Icon } from "@/components/icon";
import { Container } from "@/components/ui";
import { DepartmentHeaderAnimated } from "../department-header";
import { DepartmentOrgChart } from "../org-chart";
import { allDepartments, isDivisionSlug } from "../org-data";

export function generateStaticParams() {
  return allDepartments.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/struktur/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const dept = allDepartments.find((d) => d.slug === slug);
  if (!dept) return {};
  return {
    title: `${dept.name} — Struktur Organisasi`,
    description: `Susunan pengurus ${dept.name} TSA IPB 2026 (${dept.memberCount} pengurus).`,
  };
}

function DepartmentSkeleton() {
  return (
    <Container>
      <div className="mx-auto flex max-w-3xl animate-pulse flex-col items-center">
        <div className="h-4 w-44 rounded-full bg-brand-100/70" />
        <div className="mt-8 h-3 w-36 rounded-full bg-gold-100" />
        <div className="mt-6 size-24 rounded-full bg-brand-100/60 sm:size-28" />
        <div className="mt-5 h-10 w-64 rounded-full bg-brand-100/70 sm:h-12" />
        <div className="mt-3 h-4 w-80 max-w-full rounded-full bg-brand-100/50" />
      </div>
    </Container>
  );
}

async function DepartmentContent({
  params,
}: {
  params: PageProps<"/struktur/[slug]">["params"];
}) {
  const [{ slug }, memberPhotos] = await Promise.all([params, getMemberPhotos()]);
  if (!isDivisionSlug(slug)) notFound();

  const dept = allDepartments.find((d) => d.slug === slug)!;
  const b = brandOf(dept.slug);

  return (
    <>
      {/* Aksen radial sangat samar bernuansa hijau & tint departemen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem]"
        style={{
          background: `radial-gradient(ellipse 60% 50% at 50% 10%, ${b.soft} 0%, rgba(238, 244, 240, 0.25) 48%, transparent 74%)`,
        }}
      />

      <Container>
        {/* Breadcrumb halus */}
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center justify-center gap-2 text-xs text-muted sm:text-sm">
          <Link href="/struktur" className="transition-colors hover:text-brand-900">
            Struktur Organisasi
          </Link>
          <Icon name="chevron-forward" className="size-3.5 opacity-50" />
          <span className="font-medium text-ink">{dept.name}</span>
        </nav>

        {/* Header Departemen beranimasi: logo & nama divisi muncul halus setiap kali divisi diklik */}
        <DepartmentHeaderAnimated key={dept.slug} slug={dept.slug} name={dept.name} tagline={dept.tagline} />

        {/* Navigasi cepat antar-departemen (tanpa kotak kaku / tanpa border tegas) */}
        <nav aria-label="Pindah departemen" className="mx-auto mt-10 max-w-4xl">
          <ul className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 sm:gap-x-3">
            {allDepartments.map((item) => {
              const itemBrand = brandOf(item.slug);
              const active = item.slug === dept.slug;
              return (
                <li key={item.slug}>
                  <Link
                    href={`/struktur/${item.slug}`}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs transition-all duration-300 sm:text-[13px]",
                      active
                        ? "font-semibold text-brand-900"
                        : "text-muted hover:text-brand-900",
                    )}
                    style={
                      active
                        ? {
                            backgroundColor: itemBrand.soft,
                            boxShadow: "-2px 3px 6px rgba(4, 41, 26, 0.12)",
                          }
                        : undefined
                    }
                  >
                    <Image
                      src={itemBrand.logo}
                      alt=""
                      width={20}
                      height={20}
                      className="size-4 object-contain"
                    />
                    <span>{item.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Org Chart Korporat Penuh Departemen */}
        <div className="mt-14 sm:mt-16">
          <DepartmentOrgChart slug={dept.slug} memberPhotos={memberPhotos} />
        </div>
      </Container>
    </>
  );
}

export default function DepartmentStructurePage({
  params,
}: PageProps<"/struktur/[slug]">) {
  return (
    <section
      aria-label="Struktur Organisasi Departemen TSA IPB 2026"
      className="relative min-h-screen overflow-x-clip pb-24 pt-36 sm:pb-32 sm:pt-44"
      style={{
        background: "linear-gradient(180deg, #f5f7f4 0%, #ffffff 48%, #ffffff 100%)",
      }}
    >
      <Suspense fallback={<DepartmentSkeleton />}>
        <DepartmentContent params={params} />
      </Suspense>
    </section>
  );
}
