// ============================================================================
//  server/scripts/seed.js  (standalone: data + admin creation + runner in ONE file)
//
//  Usage (inside the server folder):
//    npm run seed                -> fills EMPTY collections only (safe to re-run)
//    npm run seed -- --force     -> replaces profile, settings, skills, projects,
//                                   experience, education (admin + messages kept)
//
//  Needs in server/.env: MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD
//  (wrap ADMIN_PASSWORD in "double quotes" if it contains #)
// ============================================================================
import '../config/env.js';
import { connectDB, disconnectDB } from '../config/db.js';
import Admin from '../models/Admin.js';
import Profile from '../models/Profile.js';
import WebsiteSettings from '../models/WebsiteSettings.js';
import Skill from '../models/Skill.js';
import Project from '../models/Project.js';
import Experience from '../models/Experience.js';
import Education from '../models/Education.js';

// ----------------------------------------------------------------------------
//  DATA
// ----------------------------------------------------------------------------
const S = '/uploads/seed';

const profile = {
  fullName: 'Surya Pratap Singh Solanki',
  shortName: 'Surya',
  title: 'Full Stack Developer',
  greeting: 'Hey',
  animatedTitles: ['Frontend Development', 'Backend Development', 'Full Stack Development'],
  heroIntro:
    "I focus on developing user-friendly web applications that meet the client's requirements, with attention to detail, scalability, and performance.",
  aboutTagline: '< I build stuff 🚀 />',
  about:
    'I am a MERN Stack Developer with hands-on experience in building full-stack web applications using MongoDB, Express.js, React, and Node.js. I enjoy developing responsive frontend interfaces and scalable backend APIs, handling authentication, database integration, and RESTful APIs. Currently focused on strengthening my backend logic, system design fundamentals, and building real-world projects.',
  background:
    'I studied Computer Science Engineering at Sagar Institute of Science Technology And Research, Bhopal (RGPV), graduating in 2024. Since then I have been building with the MERN stack end to end: React interfaces styled with Tailwind CSS and animated with Framer Motion, Express REST APIs with JWT authentication, MongoDB data models, and most recently AI features powered by Google Gemini.',
  careerObjective:
    'To join a product-focused team as a Full Stack (MERN) Developer where I can ship real features from UI to database, deepen my backend and system design skills, and grow by learning from experienced engineers.',
  logo: `${S}/logo.svg`,
  heroImage: `${S}/hero-avatar.webp`,
  aboutImage: `${S}/about-photo.webp`,
  contactImage: `${S}/contact.webp`,
  resumeUrl: `${S}/Surya_Resume.pdf`,
  email: 'suryapratapsingh2027@gmail.com',
  phone: '+91 6265892027',
  location: 'Vidisha, Madhya Pradesh - 464001',
  availability: '',
  socials: [
    { platform: 'linkedin', url: 'https://www.linkedin.com/in/surya-pratap-singh-solanki-03a9a9265', visible: true },
    { platform: 'github', url: 'https://github.com/suryapratapsingh2027-collab', visible: true },
    { platform: 'email', url: 'mailto:suryapratapsingh2027@gmail.com', visible: true },
  ],
};

const settings = {
  siteTitle: 'Surya Pratap Singh Solanki | Full Stack Developer',
  metaDescription:
    'Portfolio of Surya Pratap Singh Solanki, a MERN stack developer building responsive interfaces and scalable REST APIs with MongoDB, Express, React and Node.js.',
  metaKeywords: ['Surya Pratap Singh Solanki', 'MERN Stack Developer', 'Full Stack Developer', 'React', 'Node.js', 'Portfolio'],
  favicon: `${S}/favicon.png`,
  ogImage: `${S}/og-image.jpg`,
  footerText: 'Turning ideas into scalable web experiences.',
  contactHeading: "Let's get in touch 🚀",
  contactIntro:
    'Have a project in mind, a role to discuss, or just want to say hello? Drop me a message and I will get back to you.',
  ctaTitle: 'Looking for a MERN stack developer?',
  ctaHighlight: 'MERN stack',
  ctaText: 'I build responsive frontends and scalable REST APIs. Grab my resume or send me a message and let\'s turn your idea into a working product.',
  ctaButtonLabel: "Let's talk",
};

const skills = [
  ['HTML', 'Frontend', 'skill-html.webp'],
  ['CSS', 'Frontend', 'skill-css.webp'],
  ['JavaScript', 'Frontend', 'skill-js.webp', { showInHero: true }],
  ['React', 'Frontend', 'skill-react.webp', { showInHero: true }],
  ['Tailwind CSS', 'Frontend', 'skill-tailwind.webp'],
  ['Framer Motion', 'Frontend', 'skill-motion.webp'],
  ['Node.js', 'Backend', 'skill-node.webp', { showInHero: true }],
  ['Express', 'Backend', 'skill-express.webp', { invertInDark: true }],
  ['MongoDB', 'Database', 'skill-mongodb.webp', { showInHero: true }],
  ['Git', 'Tools & Technologies', 'skill-git.webp'],
  ['GitHub', 'Tools & Technologies', 'skill-github.webp', { invertInDark: true }],
  ['Postman', 'Tools & Technologies', 'skill-postman.webp'],
].map(([name, category, icon, extra = {}], i) => ({ name, category, icon: `${S}/${icon}`, order: i + 1, enabled: true, ...extra }));

const projects = [
  {
    title: 'AI Resume Analyzer',
    shortDescription:
      'Upload a resume and a job description to get an ATS match score, skill-gap analysis, tailored interview questions and a day-wise prep plan, powered by Google Gemini.',
    description: `AI Resume Analyzer is a full-stack MERN application that helps job seekers see how well their resume fits a specific role and what to do about it.

How it works
A signed-in user uploads their resume as a PDF, pastes the job description and adds a short self-description. The backend extracts the resume text with pdf-parse and sends everything to the Google Gemini API, which returns a structured report validated against a Zod schema.

What the report contains
• Match score (0–100) showing how closely the profile fits the job
• Skill gaps, each tagged with low, medium or high severity
• Role-specific technical interview questions, with the interviewer's intention and how to answer
• Behavioural questions with STAR-style answer guidance
• A day-by-day preparation plan with concrete tasks for each day

Under the hood
• JWT authentication stored in HTTP-only cookies, with token blacklisting on logout
• Reports saved per user in MongoDB so they can be revisited
• PDF uploads handled with Multer (3 MB limit)
• React front end with Context API, React Router and React Hook Form, styled with Tailwind CSS`,
    category: 'MERN Stack',
    technologies: ['React', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS', 'Google Gemini API', 'JWT', 'Multer'],
    image: `${S}/project-ai-resume.webp`,
    liveUrl: 'https://ai-resume-analyzer-1-trtc.onrender.com/login',
    githubUrl: 'https://github.com/suryapratapsingh2027-collab/AI-Resume-Analyzer',
    featured: true,
  },
  {
    title: 'Employee Task Manager',
    shortDescription:
      'Role-based task dashboard prototype: an admin view for creating tasks and an employee view tracking new, accepted, completed and failed tasks.',
    description: `A front-end task management dashboard built with React and Tailwind CSS, with separate views for an admin and for employees.

Admin view
• Task creation form with title, due date, assignee, category and description

Employee view
• Summary cards showing New, Accepted, Completed and Failed task counts
• A horizontally scrolling row of task cards, with a different card style for each status and "Mark as Completed" / "Mark as Failed" actions

Under the hood
• Email/password login with role-based dashboards (admin vs employee)
• Shared auth and data state with React Context API
• Sample employees and tasks stored in the browser with localStorage
• Responsive layout with Tailwind CSS, deployed on GitHub Pages

Status: a front-end prototype. Wiring the create-task form and status buttons to persistent state is the next step.`,
    category: 'React.js',
    technologies: ['React', 'Tailwind CSS', 'Context API', 'localStorage'],
    image: `${S}/project-notes.webp`,
    liveUrl: 'https://suryapratapsingh2027-collab.github.io/notesapp/',
    githubUrl: 'https://github.com/suryapratapsingh2027-collab/notesapp',
  },
  {
    title: 'Personal Portfolio (v1)',
    shortDescription:
      'My first personal portfolio: a responsive single-page React site with dark mode, a typewriter hero and scroll animations.',
    description: `The first version of my portfolio, built to present my skills, projects and education in one responsive page.

Features
• Light/dark theme toggle that remembers the visitor's choice (localStorage)
• Typewriter animation cycling through Frontend, Backend and Full Stack Development
• Scroll-reveal animations with Framer Motion
• Project cards with hover overlays linking to live demos and source code
• Working contact form powered by EmailJS
• Mobile navigation menu and fully responsive layout
• Deployed on GitHub Pages`,
    category: 'React.js',
    technologies: ['React', 'Tailwind CSS', 'Framer Motion', 'EmailJS'],
    image: `${S}/project-portfolio.webp`,
    liveUrl: 'https://suryapratapsingh2027-collab.github.io/Portfolio/',
    githubUrl: 'https://github.com/suryapratapsingh2027-collab/Portfolio',
  },
].map((p, i) => ({ ...p, order: i + 1, published: true }));

const education = [
  {
    institution: 'Sagar Institute of Science Technology And Research - Bhopal',
    degree: 'Computer Science Engineering',
    fieldOfStudy: '',
    board: 'RGPV',
    location: 'Bhopal',
    startYear: 2020,
    endYear: 2024,
    grade: 'CGPA: 7.49',
    image: `${S}/edu-sistec.webp`,
    order: 1,
  },
  {
    institution: 'Saket Shishu Ranjan H.Sec School - Vidisha',
    degree: 'Higher Secondary',
    board: 'MP Board',
    location: 'Vidisha',
    endYear: 2020,
    image: `${S}/edu-school.webp`,
    order: 2,
  },
];

// The existing portfolio lists no work experience, so none is seeded.
const experience = [];

// ----------------------------------------------------------------------------
//  ADMIN ACCOUNT
// ----------------------------------------------------------------------------
async function ensureAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.warn('⚠ ADMIN_EMAIL / ADMIN_PASSWORD not set in .env: admin not created.');
    return;
  }
  if (ADMIN_PASSWORD.length < 10) throw new Error('ADMIN_PASSWORD must be at least 10 characters.');
  const email = ADMIN_EMAIL.toLowerCase().trim();
  const admin = await Admin.findOne({ email }).select('+password');
  if (!admin) {
    await Admin.create({ email, password: ADMIN_PASSWORD, name: ADMIN_NAME || profile.fullName });
    console.log(`✔ Admin created: ${email}`);
  } else if (FORCE || RESET_ADMIN) {
    admin.password = ADMIN_PASSWORD;
    await admin.save();
    console.log(`✔ Admin password reset to ADMIN_PASSWORD: ${email}`);
  } else if (!(await admin.comparePassword(ADMIN_PASSWORD))) {
    console.warn(`⚠ Admin ${email} exists but its password differs from ADMIN_PASSWORD. Run: npm run seed -- --reset-admin`);
  } else {
    console.log(`• Admin already exists: ${email} (password matches .env)`);
  }
}

// ----------------------------------------------------------------------------
//  RUNNER
// ----------------------------------------------------------------------------
const FORCE = process.argv.includes('--force');
const RESET_ADMIN = process.argv.includes('--reset-admin');

async function once(Model, label, fn) {
  if (!FORCE && (await Model.estimatedDocumentCount())) return console.log(`• ${label}: already has data, skipped`);
  if (FORCE) await Model.deleteMany({});
  await fn();
  console.log(`✔ ${label} seeded`);
}

async function run() {
  await connectDB();
  if (FORCE) console.log('• --force: replacing portfolio content');
  await once(Profile, 'Profile', () => Profile.create(profile));
  await once(WebsiteSettings, 'Settings', () => WebsiteSettings.create(settings));
  await once(Skill, 'Skills', () => Skill.insertMany(skills));
  await once(Project, 'Projects', () => Project.create(projects)); // create() runs the slug hook
  await once(Education, 'Education', () => Education.insertMany(education));
  if (FORCE) await Experience.deleteMany({});
  if (experience.length) await once(Experience, 'Experience', () => Experience.insertMany(experience));
  await ensureAdmin();
  console.log('\nDone. Open /admin/login and sign in with ADMIN_EMAIL / ADMIN_PASSWORD.');
}

run()
  .catch((e) => {
    console.error('✖ Seed failed:', e.message);
    process.exitCode = 1;
  })
  .finally(() => disconnectDB());