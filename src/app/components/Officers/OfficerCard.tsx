import Image from "next/image";
import type { Officer } from "@/data/officers";

type OfficerCardProps = {
  officer: Officer;
};

// At least 138px (Figma); a card only grows when its text doesn't fit, and h-full keeps a row's cards level.
const CARD = "relative flex h-full min-h-[138px] items-center gap-5 rounded-xl border border-border bg-background p-4";

// LinkedIn "in" logo, drawn in currentColor so it follows the link's text color.
function LinkedInIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

export default function OfficerCard({ officer }: OfficerCardProps) {
  return (
    <div className={CARD}>
      <div className="relative size-26 shrink-0 overflow-hidden rounded-lg bg-surface-tint">
        {officer.image && (
          <Image src={officer.image} alt="" fill sizes="104px" className="object-cover" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {/* Only the name can reach the icon's corner, so only it leaves room for the icon. */}
        <h4
          className={`font-display text-[22px] leading-7 tracking-[-0.01em] text-navy ${officer.linkedin ? "pr-2" : ""}`}
        >
          {officer.name}
        </h4>
        <p className="text-[15px] leading-[22px] text-muted">{officer.role}</p>
        {officer.internship && <p className="text-sm font-medium text-accent">{officer.internship}</p>}
      </div>
      {officer.linkedin && (
        <a
          href={officer.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${officer.name} on LinkedIn`}
          className="absolute top-0 right-0 inline-flex size-11 items-start justify-end rounded-xl p-2 text-muted transition-colors duration-200 hover:text-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent motion-reduce:transition-none"
        >
          <LinkedInIcon />
        </a>
      )}
    </div>
  );
}
