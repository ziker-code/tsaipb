import type { Metadata } from "next";
import { LineReveal } from "@/components/motion/text";
import { Container } from "@/components/ui";
import { OverviewOrgChart } from "./org-chart";

export const metadata: Metadata = {
  title: "Struktur Organisasi",
  description: "Struktur kepengurusan TSA IPB 2026: Satu keluarga, enam pilar.",
};

export default function StructurePage() {
  return (
    <section
      aria-label="Struktur Organisasi TSA IPB 2026"
      className="relative min-h-screen overflow-x-clip pb-24 pt-36 sm:pb-32 sm:pt-44"
      style={{
        background: "linear-gradient(180deg, #f5f7f4 0%, #ffffff 48%, #ffffff 100%)",
      }}
    >
      {/* Aksen hijau sangat samar di latar agar kanvas tetap berdimensi, bersih & profesional */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem]"
        style={{
          background:
            "radial-gradient(ellipse 62% 52% at 50% 8%, rgba(214, 230, 220, 0.42) 0%, rgba(238, 244, 240, 0.22) 48%, transparent 74%)",
        }}
      />

      <Container>
        <header className="mx-auto mb-10 max-w-4xl text-center sm:mb-12">
          <h1 className="text-4xl font-light leading-[1.08] tracking-[-0.02em] text-brand-900 sm:text-6xl lg:text-[4rem]">
            <LineReveal
              lines={[
                <span key="slogan">
                  Satu keluarga, <span className="font-normal text-brand-700">enam pilar.</span>
                </span>,
              ]}
              delay={0.08}
            />
          </h1>
          <p className="mt-3.5 text-sm font-normal text-muted sm:text-base">
            Struktur Organisasi TSA IPB 2026
          </p>
        </header>

        <OverviewOrgChart />
      </Container>
    </section>
  );
}
