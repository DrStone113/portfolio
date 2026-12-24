export type BackdropTone = 'ocean' | 'teal' | 'emerald' | 'titanium' | 'indigo' | 'rose' | 'amber' | 'slate';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectGalleryItem {
  src: string;
  alt: string;
  caption?: string;
  windowLabel?: string;
  isPixelArt?: boolean;
}

export interface Project {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  windowLabel: string;
  backdropTone: BackdropTone;
  role: string;
  year: string;
  category: 'ML Security' | 'Research' | 'GIS & Realtime' | 'Systems' | 'Game' | 'Full-Stack';
  summary: string;
  problem: string;
  architecture: string;
  highlights: string[];
  metrics: ProjectMetric[];
  tags: string[];
  image: string;
  imageAlt: string;
  isPixelArt?: boolean;
  gallery: ProjectGalleryItem[];
  liveUrl?: string;
  liveLabel?: string;
  githubUrl?: string;
  embeddable: boolean;
}

export interface Capability {
  index: string;
  title: string;
  description: string;
  items: string[];
}

export interface BentoGroup {
  id: string;
  index: string;
  title: string;
  summary: string;
  skills: string[];
}

export interface TimelineItem {
  id: string;
  period: string;
  title: string;
  organization: string;
  type: 'Education' | 'Research' | 'Thesis';
  description: string;
  highlights: string[];
}

export interface PortfolioProfile {
  name: string;
  firstLine: string;
  secondLine: string;
  role: string;
  degree: string;
  university: string;
  program: string;
  gpa: string;
  graduation: string;
  location: string;
  cityShort: string;
  timezone: string;
  tzLabel: string;
  email: string;
  phone: string;
  phoneHref: string;
  githubUrl: string;
  githubLabel: string;
  hfUrl: string;
  hfLabel: string;
  availability: string;
  heroHook: string;
}

export interface PortfolioData {
  profile: PortfolioProfile;
  manifesto: string;
  capabilities: Capability[];
  featuredProjects: Project[];
  pixelAdventureProject: Project;
  archiveProjects: Project[];
  allProjects: Project[];
  stackGroups: BentoGroup[];
  timeline: TimelineItem[];
}

const featuredProjects: Project[] = [
  {
    id: 'malpdf',
    index: '01',
    title: 'MalPDF DeepDetection',
    subtitle: 'PDF-TransGraph v4.2, Graduation Thesis',
    windowLabel: 'MalPDF Workbench',
    backdropTone: 'ocean',
    role: 'Lead ML Security Engineer & Author',
    year: '2026',
    category: 'ML Security',
    summary:
      'Four-modality Graphormer PDF malware detector (3.60 MiB branchless ONNX, 1.662 ms CPU forward) with Mondrian Conformal calibration and fail-closed pikepdf binary CDR.',
    problem:
      'Static PDF scanners miss obfuscated action chains, polyglot containers, and active JavaScript triggers. Deep classifiers often raise too many false alarms on clean publisher documents and do not reconstruct a safe file.',
    architecture:
      'PDF-TransGraph v4.2 combines raw byte statistics, lexical tokens, object-reference graphs, and structural metadata inside a compact Graphormer exported as a 3.60 MiB branchless ONNX graph. A Mondrian Conformal Prediction head sets class-conditional thresholds at alpha = 0.01 before passing suspicious files to fail-closed pikepdf Content Disarm and Reconstruction (CDR) that removes active triggers and rejects ambiguous binaries.',
    highlights: [
      '3.60 MiB branchless ONNX export executing CPU forward inference in 1.662 ms per file.',
      '99.93% F1-macro evaluated across 41,724 PDF documents.',
      '0.22% external false positive rate measured on 3,127 legitimate publisher PDFs.',
      '93/93 active-trigger recall on wild malware samples with SSIM 1.00 visual fidelity after pikepdf CDR.',
      'Hosted live on Hugging Face Spaces with a FastAPI scan and CDR workbench UI.'
    ],
    metrics: [
      { label: 'F1-Macro (41,724 PDFs)', value: '99.93%' },
      { label: 'External FPR (3,127)', value: '0.22%' },
      { label: 'CPU ONNX Forward', value: '1.662 ms' },
      { label: 'Model Footprint', value: '3.60 MiB' },
      { label: 'Active-Trigger Recall', value: '93/93' },
      { label: 'CDR Visual SSIM', value: '1.00' }
    ],
    tags: ['ONNX Runtime', 'Graphormer', 'PyTorch', 'FastAPI', 'pikepdf CDR', 'Conformal Prediction'],
    image: './assets/work/malpdf-real-ui.webp',
    imageAlt: 'MalPDF DeepDetection live web workbench interface',
    gallery: [
      {
        src: './assets/work/malpdf-real-ui.webp',
        alt: 'MalPDF DeepDetection workbench interface',
        windowLabel: 'MalPDF Workbench',
        caption: 'Live workbench UI served on Hugging Face Spaces'
      },
      {
        src: './assets/work/malpdf-scan-ui.webp',
        alt: 'MalPDF structural scan verdict with Mondrian conformal calibration',
        windowLabel: 'Conformal Verdict',
        caption: 'Conformal verdict view with risk score and structural flags'
      },
      {
        src: './assets/work/malpdf-cdr-ui.webp',
        alt: 'MalPDF fail-closed pikepdf binary CDR sanitization view',
        windowLabel: 'Binary CDR Inspector',
        caption: 'Fail-closed pikepdf binary CDR removing active triggers at SSIM 1.00'
      }
    ],
    liveUrl: 'https://drstone113-malpdfdetection.hf.space/ui',
    liveLabel: 'Open Live Workbench',
    githubUrl: 'https://github.com/DrStone113/MalPDFDeepDetection',
    embeddable: true
  },
  {
    id: 'healthapp',
    index: '02',
    title: 'HealthApp',
    subtitle: 'University Scientific Research (NCKH 2026)',
    windowLabel: 'HealthApp Flutter Web',
    backdropTone: 'teal',
    role: 'Full-Stack & AI Architecture (5-Member Team)',
    year: '2026',
    category: 'Research',
    summary:
      'Flutter and FastAPI health assistant that computes RMR, TDEE, and MET in deterministic backend code and keeps AI-proposed pgvector plans separate from Cloud Firestore daily logs.',
    problem:
      'LLM fitness apps often invent calorie numbers, overwrite confirmed user records silently, or mix unreviewed draft plans into historical health logs.',
    architecture:
      'Physiological formulas (RMR, TDEE, and MET expenditure) run inside deterministic backend functions rather than inside LLM prompts. A hybrid RAG pipeline using PostgreSQL/pgvector and BAAI/bge-m3 retrieves Vietnamese nutrition and exercise records. Pending Plan V2 schedules stay isolated in pgvector until users explicitly approve them into Cloud Firestore daily logs.',
    highlights: [
      'RMR, TDEE, and MET calculations run strictly outside LLM prompts.',
      'Hybrid RAG with BAAI/bge-m3 on PostgreSQL/pgvector reaches 54/55 Hit@1 and 0.9909 MRR@10.',
      'Dual-storage design keeps pending Plan V2 drafts separate from confirmed Cloud Firestore logs.',
      'Passed 140/140 safety-suite assertions and 2,085 automated tests.'
    ],
    metrics: [
      { label: 'Automated Tests', value: '2,085' },
      { label: 'Hybrid RAG Hit@1', value: '54/55' },
      { label: 'MRR@10', value: '0.9909' },
      { label: 'Safety Suite', value: '140/140' }
    ],
    tags: ['Flutter', 'FastAPI', 'PostgreSQL', 'pgvector', 'BAAI/bge-m3', 'Cloud Firestore'],
    image: './assets/work/healthapp-real-ui.webp',
    imageAlt: 'HealthApp Flutter Web dashboard interface',
    gallery: [
      {
        src: './assets/work/healthapp-real-ui.webp',
        alt: 'HealthApp Flutter Web dashboard',
        windowLabel: 'HealthApp Dashboard',
        caption: 'Cross-platform Flutter Web interface with deterministic daily logs'
      },
      {
        src: './assets/work/healthapp-arch.webp',
        alt: 'HealthApp dual-storage architecture diagram',
        windowLabel: 'Dual-Storage Architecture',
        caption: 'Isolation between pgvector Plan V2 drafts and Cloud Firestore daily records'
      }
    ],
    liveUrl: './demos/healthapp/',
    liveLabel: 'Launch Flutter App',
    githubUrl: 'https://github.com/DrStone113/NCKH',
    embeddable: true
  },
  {
    id: 'ecocycle',
    index: '03',
    title: 'EcoCycle',
    subtitle: 'GIS Fleet Monitoring & Dispatch Monorepo',
    windowLabel: 'EcoCycle GIS Dispatch',
    backdropTone: 'emerald',
    role: 'Full-Stack & GIS Engineer',
    year: '2026',
    category: 'GIS & Realtime',
    summary:
      'Urban waste-collection fleet monitor combining React, TypeScript, NestJS, TimescaleDB, Redis, Socket.IO telemetry, OpenLayers, and GraphHopper map matching.',
    problem:
      'Collection fleets send noisy GPS readings across dense urban streets, making manual dispatch, route deviation checks, and replay audits slow.',
    architecture:
      'A TypeScript monorepo pairs a React and OpenLayers map client with a NestJS API that ingests GPS pings through Redis pub/sub and TimescaleDB hypertables. Socket.IO broadcasts live fleet state to operators while GraphHopper snaps coordinates onto Ninh Kieu road geometry.',
    highlights: [
      'Real-time Socket.IO telemetry backed by Redis caching and TimescaleDB hypertables.',
      'OpenLayers GIS view paired with GraphHopper map matching for Ninh Kieu routes.',
      'Interactive static simulation demo with vehicle replay, CSV exports, and depot placement.'
    ],
    metrics: [
      { label: 'Data Store', value: 'TimescaleDB' },
      { label: 'Live Transport', value: 'Socket.IO' },
      { label: 'Map Matching', value: 'GraphHopper' }
    ],
    tags: ['React', 'TypeScript', 'NestJS', 'TimescaleDB', 'Redis', 'Socket.IO', 'OpenLayers', 'GraphHopper'],
    image: './assets/work/ecocycle-live-ui.webp',
    imageAlt: 'EcoCycle interactive GIS fleet dispatch map',
    gallery: [
      {
        src: './assets/work/ecocycle-live-ui.webp',
        alt: 'EcoCycle GIS dispatch map across Ninh Kieu',
        windowLabel: 'EcoCycle Live Map',
        caption: 'Live simulated telemetry, route replay, and depot placement map'
      }
    ],
    liveUrl: './ecocycle-live.html',
    liveLabel: 'Open Interactive Map',
    embeddable: true
  },
  {
    id: 'pinggate',
    index: '04',
    title: 'PingGate',
    subtitle: 'Windows C# / WPF Route Optimizer',
    windowLabel: 'PingGate Desktop',
    backdropTone: 'amber',
    role: 'Systems & Desktop Engineer',
    year: '2026',
    category: 'Systems',
    summary:
      'Native Windows route optimizer that detects active game UDP endpoints via ETW, tests scoped /32 OpenVPN host routes in 60-second trials, and rolls back on loss.',
    problem:
      'Standard gaming VPN clients push all OS traffic through broad gateways and leave degraded tunnels active when latency or packet loss rises.',
    architecture:
      'PingGate reads process-scoped UDP events from Windows Event Tracing (ETW) to locate live game server IPs without packet-sniffing drivers. It applies scoped /32 OpenVPN host routes for a 60-second trial and measures RTT, jitter, and packet loss, restoring the default route automatically on regression.',
    highlights: [
      'Native C# and WPF desktop application consuming Windows ETW network events.',
      'Scoped /32 OpenVPN host routes leave unrelated OS traffic on the default gateway.',
      '60-second trial checks with automatic rollback on packet loss or jitter spikes.',
      'Passed 168/168 Release tests.'
    ],
    metrics: [
      { label: 'Release Tests', value: '168/168' },
      { label: 'Trial Window', value: '60 s' },
      { label: 'Route Scope', value: '/32 Host' }
    ],
    tags: ['C#', 'WPF', 'ETW', 'UDP Diagnostics', 'OpenVPN /32'],
    image: './assets/work/pinggate-real-ui.webp',
    imageAlt: 'PingGate native Windows WPF desktop interface',
    gallery: [
      {
        src: './assets/work/pinggate-real-ui.webp',
        alt: 'PingGate route optimizer main dashboard',
        windowLabel: 'PingGate Desktop',
        caption: 'Active UDP endpoint detection, route status, and trial telemetry'
      }
    ],
    embeddable: false
  }
];

export const pixelAdventureProject: Project = {
  id: 'pixeladventure',
  index: '05',
  title: 'Pixel Adventure',
  subtitle: 'Flutter 3.9 & Flame 1.33 Platformer',
  windowLabel: 'Pixel Adventure',
  backdropTone: 'indigo',
  role: 'Game & Mobile Developer',
  year: '2025',
  category: 'Game',
  summary:
    'Cross-platform 2D platformer built with Flutter and Flame with four playable heroes, hazard physics, offline SQLite saves, and PocketBase leaderboards.',
  problem:
    'Shipping smooth 60fps pixel-art physics, collision handling, and saved progress across web browsers and mobile devices from one Dart codebase.',
  architecture:
    'Runs on the Flame 1.33 game loop and Tiled level layouts with sprite-sheet animation states (Idle, Run, Jump, Fall), enemy patrols, and trap collision components. Progress saves locally in SQLite and syncs competitive scores to PocketBase.',
  highlights: [
    'Four playable heroes (Virtual Guy, Pink Man, Ninja Frog, Mask Dude) with 32x32 sprite sheets.',
    'Custom collision physics, moving hazards, fruit collectibles, and touch or keyboard controls.',
    'Offline-first SQLite saves paired with PocketBase global leaderboards.'
  ],
  metrics: [
    { label: 'Engine', value: 'Flame 1.33' },
    { label: 'Playable Heroes', value: '4' },
    { label: 'Persistence', value: 'SQLite + PB' }
  ],
  tags: ['Flutter 3.9', 'Flame 1.33', 'Dart', 'SQLite', 'PocketBase'],
  image: './assets/images/Main Characters/Virtual Guy/Idle (32x32).png',
  imageAlt: 'Pixel Adventure Virtual Guy idle sprite sheet',
  isPixelArt: true,
  gallery: [
    {
      src: './assets/images/Main Characters/Virtual Guy/Idle (32x32).png',
      alt: 'Virtual Guy sprite sheet',
      windowLabel: 'Virtual Guy',
      caption: 'Virtual Guy idle sheet (32x32 pixel frames)',
      isPixelArt: true
    },
    {
      src: './assets/images/Main Characters/Pink Man/Idle (32x32).png',
      alt: 'Pink Man sprite sheet',
      windowLabel: 'Pink Man',
      caption: 'Pink Man idle sheet (32x32 pixel frames)',
      isPixelArt: true
    },
    {
      src: './assets/images/Main Characters/Ninja Frog/Idle (32x32).png',
      alt: 'Ninja Frog sprite sheet',
      windowLabel: 'Ninja Frog',
      caption: 'Ninja Frog idle sheet (32x32 pixel frames)',
      isPixelArt: true
    },
    {
      src: './assets/images/Main Characters/Mask Dude/Idle (32x32).png',
      alt: 'Mask Dude sprite sheet',
      windowLabel: 'Mask Dude',
      caption: 'Mask Dude idle sheet (32x32 pixel frames)',
      isPixelArt: true
    }
  ],
  liveUrl: 'https://drstone113.github.io/PixelAdventure/',
  liveLabel: 'Play Full Game',
  githubUrl: 'https://github.com/DrStone113/PixelAdventure',
  embeddable: false
};

const archiveProjects: Project[] = [
  {
    id: 'helm',
    index: '06',
    title: 'Helm',
    subtitle: 'Multi-Workspace Project Operations SaaS',
    windowLabel: 'Helm Workspace',
    backdropTone: 'ocean',
    role: 'Full-Stack Developer',
    year: '2025',
    category: 'Full-Stack',
    summary: 'React 19, Redux Toolkit, Node.js, MongoDB, and Recharts task operations workspace for teams and roles.',
    problem: 'Coordinating multi-team tasks, subtasks, priorities, and sprint metrics inside one fast workspace without heavy setup.',
    architecture: 'React 19 client managed with Redux Toolkit and Recharts charts talking to a Node.js and Express REST API backed by MongoDB collections and role-scoped authorization.',
    highlights: [
      'Workspace switcher, priority and status filtering, and Recharts progress charts.',
      'Role-scoped team member assignments and task lifecycle workflows.'
    ],
    metrics: [
      { label: 'Frontend', value: 'React 19' },
      { label: 'Database', value: 'MongoDB' }
    ],
    tags: ['React 19', 'Redux Toolkit', 'Node.js', 'MongoDB', 'Recharts'],
    image: './assets/work/helm-real-ui.webp',
    imageAlt: 'Helm task management dashboard',
    gallery: [{ src: './assets/work/helm-real-ui.webp', alt: 'Helm dashboard overview', windowLabel: 'Helm Workspace' }],
    liveUrl: 'https://drstone113.github.io/Helm/',
    liveLabel: 'Open Live Demo',
    githubUrl: 'https://github.com/DrStone113/Helm',
    embeddable: true
  },
  {
    id: 'fashivo',
    index: '07',
    title: 'Fashivo',
    subtitle: 'Vue 3 Fashion E-Commerce Platform',
    windowLabel: 'Fashivo Storefront',
    backdropTone: 'slate',
    role: 'Full-Stack Developer',
    year: '2025',
    category: 'Full-Stack',
    summary: 'Vue 3, Pinia, TanStack Query, Express, and PostgreSQL storefront with category filtering, cart state, and OpenAPI docs.',
    problem: 'Building a responsive apparel catalog with client-side cache sync, typed REST contracts, and relational inventory data.',
    architecture: 'Vue 3 SPA using Pinia stores and TanStack Query caching connected to an Express API with OpenAPI specification and PostgreSQL product tables.',
    highlights: [
      'Category and facet filtering with persistent cart state.',
      'Typed OpenAPI documentation covering catalog, cart, and order endpoints.'
    ],
    metrics: [
      { label: 'Frontend', value: 'Vue 3' },
      { label: 'Database', value: 'PostgreSQL' }
    ],
    tags: ['Vue 3', 'Pinia', 'TanStack Query', 'Express', 'PostgreSQL'],
    image: './assets/work/fashivo-real-ui.webp',
    imageAlt: 'Fashivo Vue 3 storefront interface',
    gallery: [{ src: './assets/work/fashivo-real-ui.webp', alt: 'Fashivo storefront catalog', windowLabel: 'Fashivo Storefront' }],
    liveUrl: './demos/fashivo/',
    liveLabel: 'Launch Storefront',
    githubUrl: 'https://github.com/DrStone113/Fashivo',
    embeddable: true
  },
  {
    id: 'heretoslay',
    index: '08',
    title: 'Here to Slay Online',
    subtitle: 'Realtime Multiplayer Card Table',
    windowLabel: 'Here to Slay Table',
    backdropTone: 'indigo',
    role: 'Frontend & Realtime Engineer',
    year: '2025',
    category: 'Game',
    summary: 'React 18, Zustand, Tailwind, and Socket.IO multiplayer card table with turn resolution and bot opponents.',
    problem: 'Synchronizing card-game turns, action-point limits, leader selection, and challenge interrupts across live clients and bots.',
    architecture: 'React 18 table UI driven by Zustand state slices paired with Socket.IO room events and a local bot runner for single-player demos.',
    highlights: [
      'Real-time multiplayer table sync plus local AI bot play.',
      'Structured turn-resolution state machine handling leader powers and deck actions.'
    ],
    metrics: [
      { label: 'Transport', value: 'Socket.IO' },
      { label: 'State', value: 'Zustand' }
    ],
    tags: ['React 18', 'Zustand', 'Tailwind CSS', 'Socket.IO'],
    image: './assets/work/heretoslay-real-ui.webp',
    imageAlt: 'Here to Slay Online leader selection table',
    gallery: [{ src: './assets/work/heretoslay-real-ui.webp', alt: 'Here to Slay leader selection screen', windowLabel: 'Here to Slay Table' }],
    liveUrl: './demos/heretoslay/',
    liveLabel: 'Play Demo',
    embeddable: true
  },
  {
    id: 'snackshop',
    index: '09',
    title: 'SnackShop',
    subtitle: 'ASP.NET Web Forms & SQL Server Storefront',
    windowLabel: 'SnackShop Store',
    backdropTone: 'rose',
    role: 'Backend & Full-Stack Developer',
    year: '2025',
    category: 'Full-Stack',
    summary: 'ASP.NET Web Forms, C#, and SQL Server e-commerce storefront with atomic cart-to-order transactions and admin tools.',
    problem: 'Preventing partial order writes and stock mismatches when multiple buyers check out at the same time.',
    architecture: 'Layered C# ASP.NET Web Forms app running cart-to-order checkout inside atomic SQL Server transactions alongside role-gated product and order administration.',
    highlights: [
      'Atomic SQL Server checkout transactions keeping inventory and orders consistent.',
      'Product, inventory, and order management panel.'
    ],
    metrics: [
      { label: 'Stack', value: 'ASP.NET / C#' },
      { label: 'Database', value: 'SQL Server' }
    ],
    tags: ['ASP.NET Web Forms', 'C#', 'SQL Server'],
    image: './assets/work/snackshop-real-ui.webp',
    imageAlt: 'SnackShop ASP.NET storefront interface',
    gallery: [{ src: './assets/work/snackshop-real-ui.webp', alt: 'SnackShop homepage', windowLabel: 'SnackShop Store' }],
    liveUrl: 'https://drstone113.github.io/SnackShop/demo/',
    liveLabel: 'Open Live Demo',
    githubUrl: 'https://github.com/DrStone113/SnackShop',
    embeddable: true
  },
  {
    id: 'planex',
    index: '10',
    title: 'Planex',
    subtitle: 'Personal Task Manager & Calendar Planner',
    windowLabel: 'Planex Calendar',
    backdropTone: 'titanium',
    role: 'Full-Stack Developer',
    year: '2025',
    category: 'Full-Stack',
    summary: 'PHP 8, MySQL, and Firebase FCM task planner with calendar views and an automated free-slot finder.',
    problem: 'Helping students schedule coursework around existing deadlines and get push reminders for open study windows.',
    architecture: 'PHP 8 backend with MySQL task and event tables, calendar endpoints, free-slot interval detection, and Firebase Cloud Messaging (FCM) notifications.',
    highlights: [
      'Free-slot finder scanning daily calendar intervals.',
      'Push notification reminders delivered through Firebase Cloud Messaging.'
    ],
    metrics: [
      { label: 'Backend', value: 'PHP 8' },
      { label: 'Push', value: 'Firebase FCM' }
    ],
    tags: ['PHP 8', 'MySQL', 'Firebase FCM'],
    image: './assets/planex/banner-img.svg',
    imageAlt: 'Planex task manager illustration',
    gallery: [{ src: './assets/planex/banner-img.svg', alt: 'Planex banner illustration', windowLabel: 'Planex Calendar' }],
    liveUrl: 'https://drstone113.github.io/personal-task-manager/',
    liveLabel: 'Open Project Page',
    githubUrl: 'https://github.com/DrStone113/personal-task-manager',
    embeddable: false
  }
];

export const portfolio: PortfolioData = {
  profile: {
    name: 'Thach Nguyen Khang',
    firstLine: 'Thach Nguyen',
    secondLine: 'Khang',
    role: 'AI/ML Security, Full-Stack & Flutter Engineer',
    degree: 'Final-Year Information Technology (High-Quality Program)',
    university: 'Can Tho University',
    program: 'High-Quality Program',
    gpa: '3.57 / 4.00',
    graduation: 'April 2027',
    location: 'Can Tho, Vietnam',
    cityShort: 'Can Tho',
    timezone: 'Asia/Ho_Chi_Minh',
    tzLabel: 'GMT+7',
    email: 'khangstone294@gmail.com',
    phone: '+84 868 400 641',
    phoneHref: 'tel:+84868400641',
    githubUrl: 'https://github.com/DrStone113',
    githubLabel: 'github.com/DrStone113',
    hfUrl: 'https://drstone113-malpdfdetection.hf.space/ui',
    hfLabel: 'MalPDF Workbench',
    availability: 'Open to Software Engineering, Full-Stack & Flutter Internships / Junior Roles',
    heroHook:
      'Final-year Information Technology student at Can Tho University (GPA 3.57 / 4.00). I build CPU-deployed ML security scanners, cross-platform Flutter apps, and real-time web and Windows network tools.'
  },
  manifesto:
    'I build CPU-deployed ML security scanners, cross-platform Flutter apps, and real-time web and Windows network tools backed by repeatable automated tests.',
  capabilities: [
    {
      index: '01',
      title: 'ML & Backend Python',
      description: 'Compact ONNX inference, calibrated uncertainty thresholds, and FastAPI pipelines.',
      items: ['PyTorch & ONNX Runtime', 'Graphormer & Conformal Prediction', 'pikepdf Binary CDR', 'FastAPI, pgvector & bge-m3']
    },
    {
      index: '02',
      title: 'Web, GIS & Realtime',
      description: 'Typed frontend apps, time-series telemetry APIs, and road-matched fleet maps.',
      items: ['React 19, Vue 3, TypeScript', 'NestJS, Express, ASP.NET, PHP 8', 'TimescaleDB, PostgreSQL, MongoDB', 'Redis, Socket.IO, OpenLayers']
    },
    {
      index: '03',
      title: 'Mobile, Games & Native C#',
      description: 'Cross-platform Flutter builds, 2D Flame loops, and Windows ETW networking utilities.',
      items: ['Flutter 3.9 & Flame 1.33', 'Cloud Firestore & SQLite', 'C# / WPF & Windows ETW', 'Scoped /32 OpenVPN Routing']
    }
  ],
  featuredProjects,
  pixelAdventureProject,
  archiveProjects,
  allProjects: [...featuredProjects, pixelAdventureProject, ...archiveProjects],
  stackGroups: [
    {
      id: 'ml-python',
      index: '01',
      title: 'ML & Backend Python',
      summary: 'CPU ONNX inference, conformal calibration, PDF sanitization, and FastAPI retrieval services.',
      skills: ['PyTorch', 'ONNX Runtime', 'Graphormer', 'Conformal Prediction', 'pikepdf', 'FastAPI', 'pgvector', 'BAAI/bge-m3']
    },
    {
      id: 'web-gis-realtime',
      index: '02',
      title: 'Web, GIS & Realtime',
      summary: 'Typed React and Vue clients connected to REST APIs, Redis pub/sub, and time-series maps.',
      skills: ['React 19', 'Vue 3', 'TypeScript', 'Tailwind CSS', 'NestJS', 'Express', 'TimescaleDB', 'Redis', 'Socket.IO', 'OpenLayers', 'GraphHopper']
    },
    {
      id: 'mobile-games-csharp',
      index: '03',
      title: 'Mobile, Games & Native C#',
      summary: 'Flutter apps, Flame 2D physics, relational storefronts, and Windows ETW network tools.',
      skills: ['Flutter', 'Flame 1.33', 'Dart', 'C# / WPF', 'ETW UDP', 'OpenVPN /32', 'ASP.NET', 'SQL Server', 'PHP 8', 'MySQL', 'SQLite', 'Firebase']
    }
  ],
  timeline: [
    {
      id: 'ctu-bsc',
      period: '2022 to April 2027',
      title: 'B.Sc. in Information Technology (High-Quality Program)',
      organization: 'Can Tho University',
      type: 'Education',
      description: 'Undergraduate degree focused on software engineering, relational databases, computer networks, and applied machine learning.',
      highlights: ['Current GPA: 3.57 / 4.00', 'Expected graduation: April 2027']
    },
    {
      id: 'nckh-research',
      period: '2025 to 2026',
      title: 'University Scientific Research (NCKH)',
      organization: 'Can Tho University · 5-Member Team',
      type: 'Research',
      description: 'Researched and implemented HealthApp, separating deterministic energy calculations from LLM-generated plans via dual storage in pgvector and Cloud Firestore.',
      highlights: ['Hybrid RAG Hit@1: 54/55 (0.9909 MRR@10)', '140/140 safety checks and 2,085 automated tests passed']
    },
    {
      id: 'graduation-thesis',
      period: '2026',
      title: 'Undergraduate Graduation Thesis',
      organization: 'Can Tho University',
      type: 'Thesis',
      description: 'Designed MalPDF DeepDetection (PDF-TransGraph v4.2), a four-modality Graphormer detector exported to ONNX with Mondrian Conformal calibration and fail-closed pikepdf CDR.',
      highlights: ['99.93% F1-macro across 41,724 PDFs; 0.22% external FPR on 3,127 PDFs', '1.662 ms CPU forward pass and 93/93 active-trigger recall']
    }
  ]
};
