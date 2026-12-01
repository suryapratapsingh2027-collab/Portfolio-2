// Content taken from Surya's existing portfolio (github.com/suryapratapsingh2027-collab/Portfolio).
// Nothing here is invented; fields that the old site did not state are left empty for editing in the admin panel.

const S = '/uploads/seed';

export const profile = {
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
  background: '',
  careerObjective: '',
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

export const settings = {
  siteTitle: 'Surya Pratap Singh Solanki | Full Stack Developer',
  metaDescription:
    'Portfolio of Surya Pratap Singh Solanki, a MERN stack developer building responsive interfaces and scalable REST APIs with MongoDB, Express, React and Node.js.',
  metaKeywords: ['Surya Pratap Singh Solanki', 'MERN Stack Developer', 'Full Stack Developer', 'React', 'Node.js', 'Portfolio'],
  favicon: `${S}/favicon.png`,
  ogImage: `${S}/hero-avatar.webp`,
  footerText: 'Turning ideas into scalable web experiences.',
  contactHeading: "Let's get in touch 🚀",
  contactIntro:
    'Have a project in mind, a role to discuss, or just want to say hello? Drop me a message and I will get back to you.',
  ctaTitle: 'Looking for a MERN stack developer?',
  ctaHighlight: 'MERN stack',
  ctaText: 'I build responsive frontends and scalable REST APIs. Grab my resume or send me a message and let\'s turn your idea into a working product.',
  ctaButtonLabel: "Let's talk",
};

export const skills = [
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

export const projects = [
  {
    title: 'AI Resume Analyzer',
    shortDescription: 'Full-stack MERN application for analyzing resumes.',
    description: '',
    category: 'MERN Stack',
    technologies: ['MongoDB', 'ExpressJS', 'ReactJS', 'NodeJS', 'Tailwind'],
    image: `${S}/project-ai-resume.webp`,
    liveUrl: 'https://ai-resume-analyzer-1-trtc.onrender.com/login',
    githubUrl: 'https://github.com/suryapratapsingh2027-collab/AI-Resume-Analyzer',
    featured: true,
  },
  {
    title: 'Notes App',
    shortDescription: 'Frontend notes application built with React and Tailwind CSS.',
    description: '',
    category: 'React.js',
    technologies: ['ReactJS', 'Tailwind CSS'],
    image: `${S}/project-notes.webp`,
    liveUrl: 'https://suryapratapsingh2027-collab.github.io/notesapp/',
    githubUrl: 'https://github.com/suryapratapsingh2027-collab/notesapp',
  },
  {
    title: 'My Personal Portfolio',
    shortDescription: 'My previous personal portfolio website.',
    description: '',
    category: 'React.js',
    technologies: ['ReactJS', 'Tailwind CSS', 'Framer Motion'],
    image: `${S}/project-portfolio.webp`,
    liveUrl: 'https://suryapratapsingh2027-collab.github.io/Portfolio/',
    githubUrl: 'https://github.com/suryapratapsingh2027-collab/Portfolio',
  },
].map((p, i) => ({ ...p, order: i + 1, published: true }));

export const education = [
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
export const experience = [];
