export type Project = {
    id: string; /* for curent tab state */
    tabLabel: string;
    title: string; 
    description: string;
    dates?: string;
    semester?: string; /* this version's name in the semester dropdown */
    pastVersions?: ProjectVersion[]; /* earlier semesters; adds the dropdown */
    tech?: string[];
    images: ProjectImage[];
    websiteHref?: string;
    team?: ProjectTeam;
};

/* an earlier semester of a project: same panel, no tab of its own */
export type ProjectVersion = Omit<Project, "tabLabel" | "pastVersions" | "semester"> & {
    semester: string;
};

export type ProjectImage = {
    src: string;
    alt: string;
    /** An 8s muted MP4 loop of the site's own animation, played over the screenshot. */
    loop?: string;
};

export type ProjectTeam = {
    leads: string[];
    members: string[];
};

export type TeamLabels = {
    button: string;
    leads: string;
    members: string;
};

export const PROJECT_TEAM_LABELS: TeamLabels = {
    button: "Meet the team",
    leads: "Team leads",
    members: "Members",
};

export const PROJECTS_HEADING = "Projects";
export const PROJECTS_SUBTITLE = "Projects from the UF ACM design team.";

export const PROJECTS: Project[] = [
    { // Need to add team link if doing it
        id: "acm-website",
        tabLabel: "ACM Website Design",
        title: "Fall 2026 UF ACM Website",
        description: "The digital home for our community, designed and built by students.",
        semester: "Fall 2026",
        tech: ["Next.js", "Tailwind CSS", "TypeScript", "Figma"],
        images: [
            {
                src: "/projects/acm-website-fall-2026.jpg",
                alt: "UF ACM homepage with the Association for Computing Machinery heading and blue-purple wave artwork.",
                loop: "/projects/acm-website-fall-2026.mp4",
            },
        ],
        team: {
            leads: ["Alvin Cabe", "David Gonzalez"],
            members: ["Siddharth Bandaru", "Braydin Gadouas", "Sanjith Gopinath", "Rudra Tuljapurkar","Alona Virichenko","Bryce Williams"],
        },
        pastVersions: [
            {
                id: "acm-website-fall-2024",
                semester: "Fall 2024",
                title: "First UF ACM Website Redesign",
                description: "The first UF ACM website redesign, built in Fall 2024.",
                images: [
                    {
                        src: "/projects/acm-website-fall-2024.jpg",
                        alt: "Current UF ACM homepage with the Association for Computing Machinery heading and a blue-purple network graphic.",
                        loop: "/projects/acm-website-fall-2024.mp4",
                    },
                ],
                websiteHref: "https://uf-acm.com/",
                team: {
                    leads: ["Jason Tenczar", "Alex Fisher"],
                    members: ["Alex Klein", "Kevin Newbold"],
                },
            },
        ],
    },
    { // Need to add website and team link if doing it
        id: "acm-checkin",
        tabLabel: "ACM Check-In",
        title: "ACM Check-In",
        description: "Making check-in at every club event simple.",
        dates: "Spring 2026 – Fall 2026",
        tech: ["Next.js","Expo","Supabase","Clerk"],
        images: [
            {
                src: "/projects/acm-checkin.jpg",
                alt: "ACM Check-In homepage showing event attendance tracking and a sample meeting roster.",
            },
        ],
        websiteHref: "https://checkin.uf-acm.org/",
        team: {
            leads: ["Paulo Villanueva", "Alvin Cabe"],
            members: [
                "Jake Amaral (PM)",
                "David Gonzalez",
                "Luis Cortes",
                "Lethanial Leveille",
                "Nandana Praveen",
                "Hitesh Katikaneni",
                "Alex Zhao",
                "Yaozhou Xiong",
                "Jaedyn Petaway",
            ],
        },
    },
    {
        id: "acm-connect",
        tabLabel: "ACM Connect",
        title: "ACM Connect",
        description: "An internship notification solution for students, by students. Built in Spring 2025.",
        dates: "Spring 2025",
        tech: ["Next.js", "Python", "TypeScript", "Figma","Amazon AWS","Discord API", "React"],
        images: [
            {
                src: "/projects/acm-connect.jpg",
                alt: "ACM Connect homepage introducing its Discord bot for student internship notifications.",
            },
        ],
        websiteHref: "https://acm-connect.vercel.app/",
        team: {
            leads: ["Jason Tenczar", "Alex Fisher"],
            members: [
                "Steve Sajeev",
                "Tanmay Saxena",
                "Devan Parekh",
                "Mukul Vinoid",
                "Jacob Frankel",
            ],
        },
    },
];
