import type { Metadata } from "next";
import Image from "next/image";
import Navbar from "@/app/components/Navbar/Navbar";
import Footer from "@/app/components/Footer/Footer";
import { FOOTER_SECTION } from "@/data/footer";
import { SPONSORS_PAGE } from "@/data/sponsors";

export const metadata: Metadata = {
  title: "Sponsorships! | UF ACM",
};

export default function SponsorsPage() {
  const { eyebrow, heading, body, contact } = SPONSORS_PAGE;

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-6 pt-16 pb-24 md:px-10 lg:px-20">
          <p className="flex items-center gap-2.5 text-base font-medium leading-6 text-muted">
            <Image src="/icons/bullet-acm-fish.svg" alt="" width={56} height={22} />
            {eyebrow}
          </p>
          <h1 className="text-5xl leading-[1.25]">{heading}</h1>
          <p className="max-w-2xl text-lg leading-[30px] text-muted">{body}</p>
          <a
            href={contact.href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex h-14 w-full items-center justify-center rounded-sm bg-navy px-6 py-4 text-base font-medium text-accent-foreground transition-colors duration-200 hover:bg-navy/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-4 motion-reduce:transition-none sm:w-fit"
          >
            {contact.label}
          </a>
        </div>
      </main>
      <Footer {...FOOTER_SECTION} />
    </>
  );
}
