import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/app/components/Navbar/Navbar";
import Footer from "@/app/components/Footer/Footer";
import { FOOTER_SECTION } from "@/data/footer";
import { NOT_FOUND } from "@/data/notFound";
import fishbowl from "@/app/components/About/fishbowl.svg";

export const metadata: Metadata = {
  title: NOT_FOUND.title,
};

const baseButton =
  "inline-flex h-14 w-full items-center justify-center rounded-sm px-6 py-4 font-sans text-base font-medium transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none sm:w-auto sm:min-w-[192px]";
const primaryButton = `${baseButton} bg-navy text-accent-foreground hover:bg-accent`;
const secondaryButton = `${baseButton} border-[1.5px] border-border bg-surface text-navy hover:border-navy`;

export default function NotFound() {
  const { heading, body, primaryLink, secondaryLink } = NOT_FOUND;

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section
          aria-labelledby="not-found-heading"
          className="relative isolate flex min-h-[calc(100svh-72px)] flex-col items-center justify-center overflow-hidden px-6 py-16 text-center md:min-h-[calc(100svh-96px)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 -z-10 aspect-[2624/1591] h-full min-w-[168%] -translate-x-1/2"
          >
            <Image src="/hero/wave.svg" alt="" fill unoptimized className="object-fill" />
          </div>

          <Image
            src={fishbowl}
            alt=""
            preload
            unoptimized
            className="h-auto w-[240px] sm:w-[300px] lg:w-[340px]"
          />

          <h1
            id="not-found-heading"
            className="mt-6 font-display text-2xl leading-8 font-medium tracking-[-0.02em] text-balance text-navy sm:text-[32px] sm:leading-10 sm:whitespace-nowrap md:text-[40px] md:leading-12"
          >
            {heading}
          </h1>
          <p className="mt-3 font-sans text-base leading-6 text-muted sm:whitespace-nowrap md:text-lg md:leading-7">
            {body}
          </p>

          <div className="mt-8 flex w-full max-w-[320px] flex-col gap-3 sm:w-auto sm:max-w-none sm:flex-row sm:justify-center">
            <Link href={primaryLink.href} className={primaryButton}>
              {primaryLink.label}
            </Link>
            <Link href={secondaryLink.href} className={secondaryButton}>
              {secondaryLink.label}
            </Link>
          </div>
        </section>
      </main>
      <Footer {...FOOTER_SECTION} />
    </>
  );
}
