"use client";

import { useState } from "react";
import type { Project, TeamLabels } from "@/data/projects";
import Image from "next/image";
import ExternalArrowIcon from "../icons/ExternalArrowIcon";
import MeetTheTeam from "./MeetTheTeam";
import ProjectLoop from "./ProjectLoop";
import VersionDropdown from "./VersionDropdown";

type ProjectPanelProps = {
  project: Project;
  teamLabels: TeamLabels;
};

export default function ProjectPanel({ project, teamLabels }: ProjectPanelProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [versionID, setVersionID] = useState(project.id);
  const versions = [project, ...(project.pastVersions ?? [])];
  const shown = versions.find((version) => version.id === versionID) ?? project;
  const activeImage = shown.images[activeImageIndex];

  return (
    <>
      {project.pastVersions ? (
        // h-5/h-6 is the height of the dates line on the other tabs. The dropdown is taller, so it is centered on that line and extends past it.
        <div className="mb-4 flex h-5 items-center justify-end md:h-6">
          <VersionDropdown
            label="Semester"
            options={versions.map((version) => ({ id: version.id, label: version.semester ?? "" }))}
            value={versionID}
            onChange={(id) => {
              setVersionID(id);
              setActiveImageIndex(0);
            }}
          />
        </div>
      ) : (
        shown.dates && (
          <p className="mb-4 text-right text-sm font-medium text-muted md:text-base">
            {shown.dates}
          </p>
        )
      )}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-[52%_1fr] md:grid-rows-[auto_auto] md:gap-x-6 md:gap-y-4 lg:grid-cols-[59.4%_1fr] lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-12 lg:gap-y-4">
        <div className="flex flex-col gap-3 md:col-start-2 md:row-start-1 lg:row-start-2 lg:gap-4">
          <div className="flex items-center gap-3.5">
            <Image src="/icons/bullet-acm-fish.svg" alt="" width={36} height={14} />
            <h3 className="font-display text-[28px] font-medium leading-[1.14] tracking-[-0.02em] text-navy md:text-[32px] lg:text-4xl">
              {shown.title}
            </h3>
          </div>
          <p className="text-base text-muted lg:text-lg">{shown.description}</p>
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
          {shown.images.length > 1 && (
            <button
              type="button"
              aria-label={`Next image for ${shown.title} (${activeImageIndex + 1} of ${shown.images.length} showing)`}
              onClick={() => setActiveImageIndex((index) => (index + 1) % shown.images.length)}
              className="absolute top-1/2 right-3 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background/90 text-navy shadow-md transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="m9 18 6-6-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-5 md:col-start-2 md:row-start-2 lg:row-start-3 lg:gap-y-4">
          {shown.tech && (
            <ul className="flex flex-wrap gap-2">
              {shown.tech.map((tech) => (
                <li key={tech} className="rounded-lg border border-border px-2.5 py-1 text-sm text-muted">
                  {tech}
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 lg:gap-x-6">
            {shown.websiteHref && (
              <a
                href={shown.websiteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="hover-lift inline-flex h-12 items-center gap-3 rounded-lg bg-navy px-4 text-[15px] font-medium text-accent-foreground lg:gap-5 lg:px-5 lg:text-base"
              >
                Visit website
                <ExternalArrowIcon />
              </a>
            )}
            {shown.team && <MeetTheTeam key={shown.id} projectId={shown.id} team={shown.team} labels={teamLabels} />}
          </div>
        </div>
      </div>
    </>
  );
}
