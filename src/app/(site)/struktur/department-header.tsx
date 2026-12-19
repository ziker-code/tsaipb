"use client";

import Image from "next/image";
import * as m from "motion/react-m";
import { brandOf } from "@/lib/divisions";
import { getLogoDirectionalShadow, type DivisionSlug } from "./org-data";

const EASE = [0.22, 1, 0.36, 1] as const;

export function DepartmentHeaderAnimated({
  slug,
  name,
  tagline,
}: {
  slug: DivisionSlug;
  name: string;
  tagline: string;
}) {
  const b = brandOf(slug);
  const logoShadow = getLogoDirectionalShadow(slug, slug === "executive-board");

  return (
    <header className="mx-auto max-w-3xl text-center">
      <m.p
        initial={{ opacity: 0, y: -6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.38, ease: EASE }}
        className="text-xs font-medium tracking-[0.16em] uppercase text-gold-600"
      >
        Satu keluarga, enam pilar.
      </m.p>

      <m.div
        initial={{ opacity: 0, scale: 0.76, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.04, ease: EASE }}
        className="mx-auto mt-6 flex size-24 items-center justify-center sm:size-28"
      >
        <Image
          src={b.logo}
          alt={`Logo ${name}`}
          width={160}
          height={160}
          priority
          style={{ filter: logoShadow }}
          className="size-full object-contain"
        />
      </m.div>

      <m.h1
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.52, delay: 0.12, ease: EASE }}
        className="mt-5 text-3xl font-light leading-[1.1] tracking-[-0.02em] text-brand-900 sm:text-5xl"
      >
        {name}
      </m.h1>

      <m.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, delay: 0.2, ease: EASE }}
        className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base"
      >
        {tagline}
      </m.p>
    </header>
  );
}
