export type Project = {
    id: string; /* for curent tab state */
    tabLabel: string;
    title: string; 
    description: string;
    dates?: string;
    tech?: string[];
    images: ProjectImage[];
    websiteHref?: string;
    team?: ProjectTeam;
};

export type ProjectImage = {
    src: string;
    alt: string;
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
        tabLabel: "Fall 2026 ACM Website Redesign",
        title: "Fall 2026 UF ACM Website",
        description: "The digital home for our community, designed and built by students.",
        dates: "Fall 2026 – present",
        tech: ["Next.js", "Tailwind CSS", "TypeScript", "Figma"],
        images: [
            {
                src: "/projects/acm-website-fall-2026.jpg",
                alt: "UF ACM homepage with the Association for Computing Machinery heading and blue-purple wave artwork.",
            },
            {
                src: "/projects/acm-website-fall-2026-team.png",
                alt: "Fall 2026 UF ACM website design team members gathered on a staircase.",
            },
        ],
        team: {
            leads: ["Alvin Cabe", "David Gonzalez"],
            members: ["Siddharth Bandaru", "Braydin Gadouas", "Sanjith Gopinath", "Rudra Tuljapurkar","Alona Virichenko","Bryce Williams"],
        },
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
            {
                src: "/projects/acm-checkin-team.png",
                alt: "ACM Check-In project team members gathered on a staircase.",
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
    {
        id: "acm-website-fall-2024",
        tabLabel: "Fall 2024 ACM Website Redesign",
        title: "First UF ACM Website Redesign",
        description: "The first UF ACM website redesign, built in Fall 2024.",
        dates: "Fall 2024",
        images: [
            {
                src: "/projects/acm-website-fall-2024.jpg",
                alt: "Current UF ACM homepage with the Association for Computing Machinery heading and a blue-purple network graphic.",
            },
        ],
        websiteHref: "https://uf-acm.com/",
        team: {
            leads: ["Jason Tenczar", "Alex Fisher"],
            members: ["Alex Klein", "Kevin Newbold"],
        },
    },
];
