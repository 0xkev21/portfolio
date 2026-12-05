export type Academic = {
  title: string;
  description: string;
  isPresent?: boolean;
  type: 'certificate' | 'diploma' | 'bachelor' | 'medical';
  extras?: AcademicExtra[];
};

type AcademicExtra = {
  type: string;
  description: string;
};

export interface ContinuousLearningCert {
  id: string;
  title: string;
  issuer: string;
  focus: string;
  application: string;
  skills: string[];
  link?: string;
  imagePath: string;
  imageWidth: number;
  imageHeight: number;
}

export const AcademicData: Array<Academic> = [
  {
    title: 'Final Year: BSc in Computer Science',
    description:
      'Wrapping up the final year with a focus on databases, artificial intelligence, and applied web engineering.',
    isPresent: true,
    type: 'bachelor',
  },
  {
    title: 'NCC Education: Level 5 Diploma in Computing',
    description:
      'Studied advanced software development, database design, and project delivery.',
    type: 'diploma',
    extras: [
      {
        type: 'award',
        description: 'High Achiever Award (1st in the World)',
      },
    ],
  },
  {
    title: 'ITPEC FE: Fundamentals of Engineering',
    description:
      'Regional IT engineering exam covering algorithms, networks, security, and system design.',
    type: 'certificate',
  },
  {
    title: 'NCC Education: Level 4 Diploma in Computing',
    description:
      'Covered programming basics, computer systems, and web development.',
    type: 'diploma',
    extras: [
      {
        type: 'award',
        description: 'High Achiever Award (3rd in the World)',
      },
    ],
  },
  {
    title: '2nd Year MBBS (Medical School)',
    description:
      'Completed preclinical medical sciences before moving into Information Technology full-time.',
    type: 'medical',
  },
];

export const continuousLearning: ContinuousLearningCert[] = [
  {
    id: 'joy-of-react',
    title: 'The Joy of React',
    issuer: 'Josh Comeau',
    imagePath: '/certs/josh-joy-of-react.png',
    imageWidth: 1123,
    imageHeight: 804,
    focus: 'React fundamentals, component lifecycles, and custom hooks.',
    application:
      'Used strict state management to avoid extra re-renders and keep Next.js frontend apps fast and interactive.',
    skills: [
      'Build accessible, interactive components from scratch',
      'Manage complex application state with custom React hooks',
      'Prevent extra re-renders in React trees',
      "Understand React's reconciliation and component lifecycle",
    ],
    link: 'https://courses.joshwcomeau.com/certificate/6a28629665091ac3acb59e85',
  },
  {
    id: 'odin-project',
    title: 'Foundations',
    imagePath: '/certs/odin-project-foundations.png',
    imageWidth: 1864,
    imageHeight: 995,
    issuer: 'The Odin Project',
    focus: 'Building web apps from scratch without heavy frameworks.',
    application:
      'Built strong habits around raw web standards so I can solve browser and DOM issues without relying on abstractions.',
    skills: [
      'Structure web projects from scratch without frameworks',
      'Manipulate the DOM directly with Vanilla JavaScript',
      'Use standard Git workflows for version control',
      'Understand core browser behavior and web fundamentals',
    ],
  },
  {
    id: 'master-dev-node',
    title: 'Node.js Introduction',
    imagePath: '/certs/master.dev-node-intro.png',
    imageWidth: 1137,
    imageHeight: 806,
    issuer: 'master.dev',
    focus:
      'Node.js runtime mechanics, non-blocking I/O, filesystem persistence, and built-in HTTP servers.',
    application:
      'Built a command-line note app from scratch using the native `fs` module for JSON storage, Jest mocks for unit tests, and `http.createServer` to serve web views.',
    skills: [
      'Understand the event loop and asynchronous non-blocking I/O',
      'Build CLI tools with yargs argument parsing and environment variables',
      'Store and update JSON data with the native `fs` module',
      'Write isolated unit tests and spies with Jest',
      'Serve dynamic HTML from native `http.createServer` endpoints',
    ],
    link: 'https://static.frontendmasters.com/ud/c/b5b5bee3ad/ehyaBEyiou/node-js-v3-masterdev.pdf',
  },
  // {
  //   id: 'boot-dev-linux',
  //   title: 'Learn Linux',
  //   imagePath: '/certs/boot.dev-linux.png',
  //   issuer: 'Boot.dev',
  //   focus:
  //     'Unix command-line tools, filesystem layout, process management, and shell configuration.',
  //   application:
  //     'Improved my local workflow by managing dependencies from the terminal and tightening file permissions.',
  //   skills: [
  //     'Run file and directory operations from the terminal',
  //     'Configure PATH variables and run shell scripts safely',
  //     'Pipe stdin and stdout between CLI tools like grep and find',
  //     'Manage user accounts, sudo access, and file permissions',
  //     'Install dev tools with package managers like APT and Webi',
  //   ],
  //   link: 'https://www.boot.dev/certificates/09cbe831-85e0-4439-b7e0-7cadfb66d3dc',
  // },
  {
    id: 'fcc-js-algos',
    title: 'JavaScript v7',
    imagePath: '/certs/fcc-javascript-v7.png',
    imageWidth: 1119,
    imageHeight: 746,
    issuer: 'freeCodeCamp',
    focus: 'Algorithms, problem solving, and data structure manipulation.',
    application:
      'Strengthened my JavaScript fundamentals so frontend business logic stays clean and predictable.',
    skills: [
      'Solve algorithmic problems with clean, tested functions',
      'Process data with arrays, maps, and objects',
      'Apply Object-Oriented Programming (OOP) patterns',
      'Write clear, maintainable frontend logic',
    ],
    link: 'https://www.freecodecamp.org/certification/0xkev/javascript-algorithms-and-data-structures',
  },
  {
    id: 'fcc-responsive-web',
    title: 'Responsive Web Design v8',
    imagePath: '/certs/fcc-web-design.png',
    imageWidth: 1233,
    imageHeight: 824,
    issuer: 'freeCodeCamp',
    focus: 'Modern CSS, CSS Grid, Flexbox, and fluid typography.',
    application:
      'Built layouts that adapt cleanly across phone, tablet, and desktop screens without relying solely on UI kits.',
    skills: [
      'Build mobile-first CSS layouts',
      'Use CSS Grid and Flexbox for complex page structures',
      'Scale typography and spacing across viewports',
      'Write accessible HTML and CSS without component libraries',
    ],
    link: 'https://freecodecamp.org/certification/0xkev/responsive-web-design',
  },
  {
    id: 'datacamp-github',
    title: 'GitHub Foundations',
    imagePath: '/certs/datacamp-github-foundations.png',
    imageWidth: 1137,
    imageHeight: 650,
    issuer: 'DataCamp',
    focus: 'Version control, pull request workflows, GitHub Projects, and repository setup.',
    application:
      'Kept branches, issue tracking, and cloud dev environments organized with GitHub Projects and Codespaces.',
    skills: [
      'Manage branches and repository history in Git',
      'Set up automated testing and deployment pipelines with CI/CD',
      'Resolve merge conflicts and keep commit histories clean',
      'Collaborate safely through branching and pull requests',
    ],
    link: 'https://www.datacamp.com/completed/statement-of-accomplishment/track/1e55addbe267fe6ed9e2840eced1d44d90c56834',
  },
];

export const skills = [
  {
    category: 'frontend',
    skills: [
      'TypeScript',
      'React & Next.js',
      'Tailwind CSS',
      'React Native',
      'Three.js & GSAP',
    ],
  },
  {
    category: 'backend',
    skills: [
      'Node.js',
      'SQL (PostgreSQL & MySQL)',
      'Supabase & Firebase',
      'PHP',
      'REST APIs',
    ],
  },
  {
    category: 'environment',
    skills: ['Tauri', 'Linux', 'Git & GitHub', 'Figma'],
  },
];

/**
 * Fixed 4 featured projects shown in the home page bento grid (in exact order).
 * Swap or reorder slugs here to change which 4 projects are featured.
 */
export const FEATURED_PROJECT_SLUGS = [
  'laurel-tarot',
  'palindrome-of-a-fall',
  'class-ledger',
  'business-suite-voice-note',
] as const;
