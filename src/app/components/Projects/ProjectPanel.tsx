"use client";

import { useState } from "react";
import type { Project, TeamLabels } from "@/data/projects";
import Image from "next/image";
import ExternalArrowIcon from "../icons/ExternalArrowIcon";
import MeetTheTeam from "./MeetTheTeam";
import ProjectLoop from "./ProjectLoop";

type ProjectPanelProps = {
  project: Project;
  teamLabels: TeamLabels;
};

export default function ProjectPanel({ project, teamLabels }: ProjectPanelProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const activeImage = project.images[activeImageIndex];

  return (
    <>
      {project.dates && (
        <p className="mb-4 text-right text-sm font-medium text-muted md:text-base">
          {project.dates}
        </p>
      )}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-[52%_1fr] md:grid-rows-[auto_auto] md:gap-x-6 md:gap-y-4 lg:grid-cols-[59.4%_1fr] lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-12 lg:gap-y-4">
        <div className="flex flex-col gap-3 md:col-start-2 md:row-start-1 lg:row-start-2 lg:gap-4">
          <div className="flex items-center gap-3.5">
            <Image src="/icons/bullet-acm-fish.svg" alt="" width={36} height={14} />
            <h3 className="font-display text-[28px] font-medium leading-[1.14] tracking-[-0.02em] text-navy md:text-[32px] lg:text-4xl">
              {project.title}
            </h3>
          </div>
          <p className="text-base text-muted lg:text-lg">{project.description}</p>
        </div>

        <div className="relative flex aspect-video w-full items-center justify-center self-center overflow-hidden rounded-xl border border-border bg-surface-tint md:col-start-1 md:row-span-2 md:row-start-1 lg:row-span-full lg:row-start-1">
          {activeImage ? (
            <>
              <Image
                src={activeImage.src}
                alt={activeImage.alt}
                fill
                sizes="(min-width: 1440px) 732px, (min-width: 1024px) 55vw, 100vw"
                className="object-cover"
              />
              {activeImage.loop && <ProjectLoop key={activeImage.loop} src={activeImage.loop} />}
            </>
          ) : (
            <p className="text-muted">Placeholder image</p>
          )}
          {project.images.length > 1 && (
            <div className="absolute right-3 bottom-3 z-10 inline-flex items-center gap-1 rounded-full border border-white/20 bg-navy/90 p-1 text-white shadow-md backdrop-blur-sm">
              <button
                type="button"
                aria-label={`Previous image for ${project.title}`}
                disabled={activeImageIndex === 0}
                onClick={() => setActiveImageIndex((index) => Math.max(index - 1, 0))}
                className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="m15 18-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <span aria-live="polite" aria-atomic="true" className="min-w-10 px-1 text-center text-xs font-medium tabular-nums">
                {activeImageIndex + 1} / {project.images.length}
              </span>
              <button
                type="button"
                aria-label={`Next image for ${project.title}`}
                disabled={activeImageIndex === project.images.length - 1}
                onClick={() => setActiveImageIndex((index) => Math.min(index + 1, project.images.length - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="m9 18 6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-5 md:col-start-2 md:row-start-2 lg:row-start-3 lg:gap-y-4">
          {project.tech && (
            <ul className="flex flex-wrap gap-2">
              {project.tech.map((tech) => (
                <li key={tech} className="rounded-lg border border-border px-2.5 py-1 text-sm text-muted">
                  {tech}
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 lg:gap-x-6">
            {project.websiteHref && (
              <a
                href={project.websiteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hover-lift inline-flex h-12 items-center gap-3 rounded-lg bg-navy px-4 text-[15px] font-medium text-accent-foreground lg:gap-5 lg:px-5 lg:text-base"
              >
                Visit website
                <ExternalArrowIcon />
              </a>
            )}
            {project.team && <MeetTheTeam key={project.id} projectId={project.id} team={project.team} labels={teamLabels} />}
          </div>
        </div>
      </div>
    </>
  );
}
