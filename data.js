/* ==========================================================================
   GDG FEST — COMMUNITY DEVELOPER FESTIVAL
   CENTRALIZED CONTENT STORE (data.js)
   --------------------------------------------------------------------------
   All page content lives here. script.js reads this data to render the UI.
   Items marked `sample: true` are demo placeholders until organizers confirm
   final details.
========================================================================== */

"use strict";

/**
 * Set the confirmed event start date in local ISO format when announced.
 * Example: const EVENT_DATE = "2026-12-05T09:00:00";
 * Leave as null to display "To be announced".
 */
const EVENT_DATE = null;

const RAW_SPEAKERS = [
  { name: "Harsh Kumar", organization: "Google", topic: "Web", track: "talks" },
  { name: "Ankita Mohapatra", organization: "Microsoft", topic: "Cloud", track: "talks" },
  { name: "Manya Bhardwaj", organization: "Amazon", topic: "AI", track: "talks" },
  { name: "Siddharth Jena", organization: "Adani", topic: "Design", track: "workshops" },
  { name: "Shreya Patel", organization: "Adobe", topic: "Mobile", track: "workshops" },
  { name: "Mansa Siddhi", organization: "PayPal", topic: "Open source", track: "talks" },
  { name: "Akash Pattnaik", organization: "Flipkart", topic: "Careers", track: "networking" },
  { name: "Rishav Kumar", organization: "IBM", topic: "Accessibility", track: "workshops" }
];

const getInitials = (fullName) =>
  fullName
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

const GDG_DATA = Object.freeze({
  /* ---------- Site Metadata ---------- */
  site: {
    name: "GDG Fest",
    chapter: "[Chapter name to be added]"
  },

  /* ---------- Track Labels (mapped to CSS tag classes) ---------- */
  tracks: {
    talks: "Talks",
    workshops: "Workshops",
    hackathon: "Hackathon",
    networking: "Networking"
  },

  /* ---------- About: Stat Tiles (Sample) ---------- */
  stats: [
    { label: "Sessions", value: "12", sample: true },
    { label: "Speakers", value: "8", sample: true },
    { label: "Workshops", value: "3", sample: true },
    { label: "Hackathon teams", value: "20", sample: true }
  ],

  /* ---------- Highlights (Bento Grid) ---------- */
  highlights: [
    {
      track: "hackathon",
      icon: "trophy",
      size: "large",
      title: "Hackathon",
      text: "Form a team, build a project, and demo it. Format, rules, and prizes: to be announced."
    },
    {
      track: "workshops",
      icon: "wrench",
      size: "medium",
      title: "Workshops",
      text: "Hands-on sessions where you build while you learn. Sample topics are shown in the schedule."
    },
    {
      track: "talks",
      icon: "mic",
      size: "medium",
      title: "Talks",
      text: "Short sessions on web, cloud, AI, and design. The real lineup is to be announced."
    },
    {
      track: "networking",
      icon: "lifebuoy",
      size: "small",
      title: "Mentor corner",
      text: "Get unstuck with friendly guidance from community mentors."
    },
    {
      track: "networking",
      icon: "users",
      size: "small",
      title: "Networking",
      text: "Meet developers, students, and community organizers."
    }
  ],

  /* ---------- Schedule Days & Levels ---------- */
  days: [
    { id: "day1", label: "Day 1" },
    { id: "day2", label: "Day 2" }
  ],

  levels: ["Beginner", "Intermediate", "Advanced"],

  /* Sample schedule with intentional overlaps to demonstrate clash detection */
  sessions: [
    // Day 1
    {
      id: "s1",
      day: "day1",
      start: "09:30",
      end: "10:15",
      track: "talks",
      level: "Beginner",
      title: "Sample session: Welcome and community kickoff",
      duration: "45 min",
      sample: true
    },
    {
      id: "s2",
      day: "day1",
      start: "10:30",
      end: "11:15",
      track: "talks",
      level: "Beginner",
      title: "Sample session: Getting started with web apps",
      duration: "45 min",
      sample: true
    },
    {
      id: "s3",
      day: "day1",
      start: "10:45",
      end: "12:15",
      track: "workshops",
      level: "Beginner",
      title: "Sample workshop: Build your first responsive page",
      duration: "90 min",
      sample: true
    },
    {
      id: "s4",
      day: "day1",
      start: "13:30",
      end: "14:15",
      track: "talks",
      level: "Intermediate",
      title: "Sample session: Designing for accessibility",
      duration: "45 min",
      sample: true
    },
    {
      id: "s5",
      day: "day1",
      start: "14:30",
      end: "16:00",
      track: "workshops",
      level: "Intermediate",
      title: "Sample workshop: Debugging with browser tools",
      duration: "90 min",
      sample: true
    },
    {
      id: "s6",
      day: "day1",
      start: "16:15",
      end: "17:00",
      track: "hackathon",
      level: "Beginner",
      title: "Sample session: Hackathon briefing and team forming",
      duration: "45 min",
      sample: true
    },

    // Day 2
    {
      id: "s7",
      day: "day2",
      start: "09:30",
      end: "10:15",
      track: "talks",
      level: "Intermediate",
      title: "Sample session: Building with AI tools responsibly",
      duration: "45 min",
      sample: true
    },
    {
      id: "s8",
      day: "day2",
      start: "10:30",
      end: "12:00",
      track: "workshops",
      level: "Advanced",
      title: "Sample workshop: Performance tuning for fast pages",
      duration: "90 min",
      sample: true
    },
    {
      id: "s9",
      day: "day2",
      start: "10:45",
      end: "11:30",
      track: "talks",
      level: "Beginner",
      title: "Sample session: Open source for first-time contributors",
      duration: "45 min",
      sample: true
    },
    {
      id: "s10",
      day: "day2",
      start: "13:00",
      end: "17:00",
      track: "hackathon",
      level: "Beginner",
      title: "Sample session: Hackathon build time",
      duration: "4 hours",
      sample: true
    },
    {
      id: "s11",
      day: "day2",
      start: "14:00",
      end: "14:45",
      track: "talks",
      level: "Advanced",
      title: "Sample session: Scaling a side project",
      duration: "45 min",
      sample: true
    },
    {
      id: "s12",
      day: "day2",
      start: "17:15",
      end: "18:00",
      track: "networking",
      level: "Beginner",
      title: "Sample session: Demos and closing",
      duration: "45 min",
      sample: true
    }
  ],

  /* ---------- Speakers & Mentors ---------- */
  speakers: RAW_SPEAKERS.map(({ name, organization, topic, track }, index) => ({
    id: `sp${index + 1}`,
    name,
    role: organization,
    initials: getInitials(name),
    topic,
    track,
    bio: `Speaker and mentor representing ${organization}. Session details to be announced.`,
    sample: true
  })),

  /* ---------- Workshops Tab ---------- */
  workshops: [
    {
      title: "Sample workshop: Build your first responsive page",
      level: "Beginner",
      prerequisites: "A laptop and a code editor (sample)",
      duration: "90 minutes",
      seats: "To be announced"
    },
    {
      title: "Sample workshop: Debugging with browser tools",
      level: "Intermediate",
      prerequisites: "Basic HTML and JavaScript (sample)",
      duration: "90 minutes",
      seats: "To be announced"
    },
    {
      title: "Sample workshop: Performance tuning for fast pages",
      level: "Advanced",
      prerequisites: "Comfort with CSS and JavaScript (sample)",
      duration: "90 minutes",
      seats: "To be announced"
    }
  ],

  /* ---------- Hackathon Tab ---------- */
  hackathon: {
    tracks: [
      "Sample track: Community impact",
      "Sample track: Developer tools",
      "Sample track: Learning and education"
    ],
    rules:
      "Sample rules summary: original work built during the event, respectful conduct, and a short demo. Final rules: to be announced.",
    team: "Team size: To be announced",
    judging: "Judging criteria and prizes: To be announced",
    phases: [
      { title: "Register", text: "Sign up solo or with a team." },
      { title: "Build", text: "Turn an idea into a working project." },
      { title: "Submit", text: "Share your project before the deadline." },
      { title: "Demo", text: "Show your work to the community." }
    ]
  },

  /* ---------- Sponsors & Partners (Demo Marks) ---------- */
  /* To replace with a real partner:
     { name: "Partner Name", logo: "assets/partners/logo.svg", url: "https://example.com" } */
  sponsors: [
    {
      tier: "Lead",
      partners: [
        { name: "Orbit Studio", mark: "ring", color: "blue", sample: true },
        { name: "Pixel Forge", mark: "hex", color: "yellow", sample: true }
      ]
    },
    {
      tier: "Supporting",
      partners: [
        { name: "Cloud Nine Dev", mark: "wave", color: "green", sample: true },
        { name: "Open Bridge", mark: "squares", color: "violet", sample: true },
        { name: "Code Garden", mark: "triangle", color: "red", sample: true }
      ]
    },
    {
      tier: "Community",
      partners: [
        { name: "Byte Harbor", mark: "bars", color: "blue", sample: true },
        { name: "Learn Loop", mark: "diamond", color: "green", sample: true },
        { name: "Dev Dock", mark: "stack", color: "yellow", sample: true },
        { name: "Spark Circle", mark: "cross", color: "violet", sample: true }
      ]
    }
  ],

  /* ---------- Frequently Asked Questions ---------- */
  faq: [
    {
      q: "Who can attend?",
      a: "Students, developers, and tech enthusiasts are the intended audience. Eligibility details: to be announced."
    },
    {
      q: "Is it free?",
      a: "Ticketing and cost: to be announced."
    },
    {
      q: "What should I bring?",
      a: "A laptop and charger are a good idea for workshops and the hackathon. Official guidance: to be announced."
    },
    {
      q: "Do I need a team for the hackathon?",
      a: "Team rules: to be announced. The sample schedule includes a team-forming session."
    },
    {
      q: "Will there be certificates?",
      a: "To be announced."
    },
    {
      q: "How do I contact the organizers?",
      a: "Contact details: to be announced. See the Venue and contact section for placeholders."
    }
  ]
});
