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
  type: 'Education' | 'Research' | 'Thesis' | 'Systems' | 'Full-Stack';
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
    subtitle: 'PDF-TransGraph v4.2 — Graduation Thesis',
    windowLabel: 'MalPDF Workbench',
    backdropTone: 'ocean',
    role: 'Lead ML Security Engineer & Author',
    year: '2026',
    category: 'ML Security',
    summary:
      'Four-modality Graphormer PDF malware detector (3.60 MiB branchless ONNX, 1.662 ms CPU forward) paired with Mondrian Conformal calibration and fail-closed pikepdf binary CDR.',
    problem:
      'Static PDF scanners frequently fail against obfuscated action chains, polyglot containers, and active JavaScript triggers, while deep neural classifiers often suffer high false positive rates on legitimate publisher documents and lack safe document reconstruction.',
    architecture:
      'PDF-TransGraph v4.2 fuses four structural modalities (raw byte statistics, lexical tokens, object-reference graphs, and structural metadata) inside a compact Graphormer exported as a 3.60 MiB branchless ONNX graph. A Mondrian Conformal Prediction head calibrates class-conditional thresholds at alpha = 0.01 before passing suspicious files through fail-closed pikepdf Content Disarm and Reconstruction (CDR) that strips active triggers while refusing ambiguous binaries.',
    highlights: [
      '3.60 MiB branchless ONNX export executing CPU forward inference in 1.662 ms per file.',
      '99.93% F1-macro evaluated across 41,724 PDF documents.',
      '0.22% external false positive rate verified on 3,127 legitimate publisher PDFs.',
      '93/93 active-trigger recall on wild malware samples with SSIM 1.00 visual fidelity after pikepdf CDR.',
      'Deployed live on Hugging Face Spaces with FastAPI workbench UI and explainable structural verdict.'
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
    image: './assets/work/malpdf-real-ui.png',
    imageAlt: 'MalPDF DeepDetection live web workbench interface',
    gallery: [
      {
        src: './assets/work/malpdf-real-ui.png',
        alt: 'MalPDF DeepDetection workbench interface',
        windowLabel: 'MalPDF Workbench',
        caption: 'Live workbench UI served on Hugging Face Spaces'
      },
      {
        src: './assets/work/malpdf-scan-ui.png',
        alt: 'MalPDF structural scan verdict with Mondrian conformal calibration',
        windowLabel: 'Conformal Verdict',
        caption: 'Conformal verdict view with risk score and structural flags'
      },
      {
        src: './assets/work/malpdf-cdr-ui.png',
        alt: 'MalPDF fail-closed pikepdf binary CDR sanitization view',
        windowLabel: 'Binary CDR Inspector',
        caption: 'Fail-closed pikepdf binary CDR stripping active triggers at SSIM 1.00'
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
      'Flutter and FastAPI health assistant keeping RMR, TDEE, and MET math deterministic while isolating AI-proposed pgvector plans from confirmed Cloud Firestore daily logs.',
    problem:
      'Consumer LLM fitness apps frequently hallucinate calorie targets, overwrite user records silently, or leak unconfirmed coaching drafts into historical health tracking logs.',
    architecture:
      'All physiological computations (RMR, TDEE, and MET expenditure) run in deterministic backend functions rather than inside LLM prompts. A hybrid RAG pipeline using PostgreSQL/pgvector and BAAI/bge-m3 retrieves Vietnamese nutrition and exercise records. Draft Plan V2 schedules remain strictly isolated in pgvector until explicitly confirmed into Cloud Firestore daily logs.',
    highlights: [
      'Deterministic RMR, TDEE, and MET computation completely decoupled from probabilistic LLM output.',
      'Hybrid RAG powered by BAAI/bge-m3 on PostgreSQL/pgvector reaching 54/55 Hit@1 and 0.9909 MRR@10.',
      'Dual-storage isolation separates pending AI Plan V2 drafts from confirmed Cloud Firestore logs.',
      'Verified with 140/140 safety-suite assertions and 2,085 automated tests passing.'
    ],
    metrics: [
      { label: 'Automated Tests', value: '2,085' },
      { label: 'Hybrid RAG Hit@1', value: '54/55' },
      { label: 'MRR@10', value: '0.9909' },
      { label: 'Safety Suite', value: '140/140' }
    ],
    tags: ['Flutter', 'FastAPI', 'PostgreSQL', 'pgvector', 'BAAI/bge-m3', 'Cloud Firestore'],
    image: './assets/work/healthapp-real-ui.png',
    imageAlt: 'HealthApp Flutter Web dashboard interface',
    gallery: [
      {
        src: './assets/work/healthapp-real-ui.png',
        alt: 'HealthApp Flutter Web dashboard',
        windowLabel: 'HealthApp Dashboard',
        caption: 'Cross-platform Flutter Web interface with deterministic daily logs'
      },
      {
        src: './assets/work/healthapp-arch.png',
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
      'Real-time urban waste-collection fleet dispatch combining React, TypeScript, NestJS, TimescaleDB, Redis, Socket.IO telemetry, OpenLayers, and GraphHopper map matching.',
    problem:
      'Municipal collection fleets operate on noisy GPS streams across dense urban streets, making manual dispatch, route deviation checks, and replay auditing slow and error-prone.',
    architecture:
      'A TypeScript monorepo pairs a React + OpenLayers map workbench with a NestJS API ingesting high-frequency GPS pings through Redis pub/sub and TimescaleDB hypertables. Socket.IO broadcasts live fleet state to operators while GraphHopper snaps noisy coordinates onto Ninh Kieu road geometry.',
    highlights: [
      'Real-time Socket.IO telemetry backed by Redis caching and TimescaleDB time-series storage.',
      'OpenLayers GIS map view paired with GraphHopper road map matching for Ninh Kieu routes.',
      'Interactive static simulation demo featuring live vehicle replay, CSV exports, and depot placement.'
    ],
    metrics: [
      { label: 'Data Store', value: 'TimescaleDB' },
      { label: 'Live Transport', value: 'Socket.IO' },
      { label: 'Map Matching', value: 'GraphHopper' }
    ],
    tags: ['React', 'TypeScript', 'NestJS', 'TimescaleDB', 'Redis', 'Socket.IO', 'OpenLayers', 'GraphHopper'],
    image: './assets/work/ecocycle-live-ui.png',
    imageAlt: 'EcoCycle interactive GIS fleet dispatch map',
    gallery: [
      {
        src: './assets/work/ecocycle-live-ui.png',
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
      'Native Windows network route optimizer detecting active game UDP endpoints via ETW, testing scoped /32 OpenVPN host routes in 60-second trials, and rolling back on loss.',
    problem:
      'Gaming VPN clients frequently route all system traffic through broad gateways and keep degraded tunnels active even when latency or packet loss worsens mid-session.',
    architecture:
      'PingGate monitors process-scoped UDP traffic using Windows Event Tracing (ETW) to identify live game server IPs without packet-sniffing drivers. It installs scoped /32 host routes through OpenVPN for a bounded 60-second trial and continuously scores RTT, jitter, and packet loss, rolling back automatically on regression.',
    highlights: [
      'Zero-bloat C# / WPF native desktop application targeting Windows ETW network events.',
      'Scoped /32 OpenVPN host routes keep non-game traffic untouched on the default gateway.',
      'Automatic 60-second trial evaluation with deterministic rollback on loss or jitter spike.',
      'Verified by 168/168 passing Release test cases.'
    ],
    metrics: [
      { label: 'Release Tests', value: '168/168' },
      { label: 'Trial Window', value: '60 s' },
      { label: 'Route Scope', value: '/32 Host' }
    ],
    tags: ['C#', 'WPF', 'ETW', 'UDP Diagnostics', 'OpenVPN /32'],
    image: './assets/work/pinggate-real-ui.png',
    imageAlt: 'PingGate native Windows WPF desktop interface',
    gallery: [
      {
        src: './assets/work/pinggate-real-ui.png',
        alt: 'PingGate route optimizer main dashboard',
        windowLabel: 'PingGate Desktop',
        caption: 'Active UDP endpoint detection, route status, and trial telemetry'
      }
    ],
    embeddable: false
  },
  {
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
      'Cross-platform 2D platformer built with Flutter and Flame featuring four playable heroes, hazard physics, offline SQLite saves, and PocketBase leaderboards.',
    problem:
      'Delivering crisp 60fps pixel-art physics, deterministic collision handling, and persistent progress across both web browsers and mobile devices in a single Dart codebase.',
    architecture:
      'Built on Flame 1.33 game loop and Tiled level layouts with custom sprite-sheet animation states (Idle, Run, Jump, Fall), enemy patrols, and trap collision components. Local progression persists offline in SQLite while competitive time/score runs sync to PocketBase.',
    highlights: [
      'Four playable heroes (Virtual Guy, Pink Man, Ninja Frog, Mask Dude) with crisp sprite-sheet states.',
      'Custom collision physics, moving hazards, fruit collectibles, and responsive touch/keyboard input.',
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
  }
];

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
    problem: 'Coordinating multi-team tasks, subtasks, priorities, and sprint metrics inside a single fast workspace without heavyweight enterprise clutter.',
    architecture: 'React 19 client managed with Redux Toolkit and Recharts visualizations talking to a Node.js/Express REST API backed by MongoDB workspace collections and role-scoped authorization.',
    highlights: [
      'Workspace switcher, priority and status filtering, and live Recharts progress breakdowns.',
      'Role-scoped team member assignments and task lifecycle workflows.'
    ],
    metrics: [
      { label: 'Frontend', value: 'React 19' },
      { label: 'Database', value: 'MongoDB' }
    ],
    tags: ['React 19', 'Redux Toolkit', 'Node.js', 'MongoDB', 'Recharts'],
    image: './assets/work/helm-real-ui.png',
    imageAlt: 'Helm task management dashboard',
    gallery: [{ src: './assets/work/helm-real-ui.png', alt: 'Helm dashboard overview', windowLabel: 'Helm Workspace' }],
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
    problem: 'Building a responsive apparel catalog with instant client-side cache synchronization, clean REST contracts, and relational inventory data.',
    architecture: 'Vue 3 SPA using Pinia stores and TanStack Query caching connected to an Express API with OpenAPI specification and PostgreSQL normalized product tables.',
    highlights: [
      'Instant category and facet filtering with persistent cart state management.',
      'Typed OpenAPI documentation covering catalog, cart, and order endpoints.'
    ],
    metrics: [
      { label: 'Frontend', value: 'Vue 3' },
      { label: 'Database', value: 'PostgreSQL' }
    ],
    tags: ['Vue 3', 'Pinia', 'TanStack Query', 'Express', 'PostgreSQL'],
    image: './assets/work/fashivo-real-ui.png',
    imageAlt: 'Fashivo Vue 3 storefront interface',
    gallery: [{ src: './assets/work/fashivo-real-ui.png', alt: 'Fashivo storefront catalog', windowLabel: 'Fashivo Storefront' }],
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
    problem: 'Synchronizing complex card-game turns, action-point limits, leader selection, and challenge interrupts deterministically across live clients and bots.',
    architecture: 'React 18 table UI driven by Zustand state slices paired with Socket.IO room events and an automated local bot runner for instant single-player demos.',
    highlights: [
      'Real-time multiplayer table synchronization plus local AI bot play.',
      'Structured turn-resolution state machine handling leader powers and deck actions.'
    ],
    metrics: [
      { label: 'Transport', value: 'Socket.IO' },
      { label: 'State', value: 'Zustand' }
    ],
    tags: ['React 18', 'Zustand', 'Tailwind CSS', 'Socket.IO'],
    image: './assets/work/heretoslay-real-ui.png',
    imageAlt: 'Here to Slay Online leader selection table',
    gallery: [{ src: './assets/work/heretoslay-real-ui.png', alt: 'Here to Slay leader selection screen', windowLabel: 'Here to Slay Table' }],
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
    problem: 'Preventing partial order writes and stock mismatches when multiple customers check out simultaneously on a relational storefront.',
    architecture: 'Layered C# ASP.NET Web Forms architecture executing cart-to-order checkout inside atomic SQL Server transactions alongside role-gated product and order administration.',
    highlights: [
      'Atomic SQL Server checkout transactions safeguarding order consistency.',
      'Complete product, inventory, and order management panel.'
    ],
    metrics: [
      { label: 'Stack', value: 'ASP.NET / C#' },
      { label: 'Database', value: 'SQL Server' }
    ],
    tags: ['ASP.NET Web Forms', 'C#', 'SQL Server'],
    image: './assets/work/snackshop-real-ui.png',
    imageAlt: 'SnackShop ASP.NET storefront interface',
    gallery: [{ src: './assets/work/snackshop-real-ui.png', alt: 'SnackShop homepage', windowLabel: 'SnackShop Store' }],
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
    problem: 'Helping students schedule recurring coursework around existing deadlines and receive timely push reminders without missing open study windows.',
    architecture: 'PHP 8 MVC-style backend with MySQL task and event tables, calendar scheduling endpoints, free-slot interval detection, and Firebase Cloud Messaging (FCM) notifications.',
    highlights: [
      'Automated free-slot finder scanning daily calendar intervals.',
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
      'Building verifiable ML security detectors, deterministic cross-platform apps, and real-time systems grounded in measurable proof.'
  },
  manifesto:
    'I build software where probabilistic models never override deterministic truth. From 1.66 ms ONNX PDF malware scanners and fail-closed binary sanitization to dual-storage Flutter research apps and low-latency network tooling, every system ships with automated verification.',
  capabilities: [
    {
      index: '01',
      title: 'ML Security & Verification',
      description: 'Compact graph classifiers, calibrated uncertainty bounds, and fail-closed binary sanitization pipelines built for CPU deployment.',
      items: ['Graphormer & ONNX Runtime', 'Mondrian Conformal Calibration', 'pikepdf Binary CDR', 'Hybrid RAG (pgvector + bge-m3)']
    },
    {
      index: '02',
      title: 'Full-Stack & Realtime Systems',
      description: 'Type-safe web architectures, time-series telemetry ingestion, and atomic relational checkout workflows.',
      items: ['React 19, Vue 3, TypeScript', 'FastAPI, NestJS, Node.js, ASP.NET', 'TimescaleDB, PostgreSQL, MongoDB', 'Redis, Socket.IO, OpenLayers']
    },
    {
      index: '03',
      title: 'Mobile, Games & Native Tools',
      description: 'Cross-platform Flutter applications, 60fps Flame game loops, and low-level Windows networking utilities.',
      items: ['Flutter 3.9 & Flame 1.33', 'Cloud Firestore & SQLite', 'C# / WPF & Windows ETW', 'Scoped /32 OpenVPN Routing']
    }
  ],
  featuredProjects,
  archiveProjects,
  allProjects: [...featuredProjects, ...archiveProjects],
  stackGroups: [
    {
      id: 'ml-security',
      index: '01',
      title: 'ML Security & Hybrid RAG',
      summary: 'Production CPU inference, calibrated abstention, and structural PDF sanitization.',
      skills: ['PyTorch', 'ONNX Runtime', 'Graphormer', 'Conformal Prediction', 'pikepdf CDR', 'FastAPI', 'pgvector', 'BAAI/bge-m3']
    },
    {
      id: 'fullstack-realtime',
      index: '02',
      title: 'Full-Stack & Realtime Web',
      summary: 'Modern TypeScript frontends paired with relational, document, and time-series backends.',
      skills: ['React 19', 'Vue 3', 'TypeScript', 'Tailwind CSS', 'NestJS', 'Express', 'TimescaleDB', 'Redis', 'Socket.IO', 'OpenLayers', 'GraphHopper']
    },
    {
      id: 'mobile-desktop',
      index: '03',
      title: 'Mobile & Native Systems',
      summary: 'Cross-platform Flutter products, 2D game physics, and native Windows diagnostics.',
      skills: ['Flutter', 'Flame 1.33', 'Dart', 'C# / WPF', 'ETW UDP', 'OpenVPN /32', 'ASP.NET', 'SQL Server', 'PHP 8', 'MySQL', 'Docker', 'Firebase']
    }
  ],
  timeline: [
    {
      id: 'ctu',
      period: '2022 – 2027',
      title: 'B.Sc. Information Technology (High-Quality Program)',
      organization: 'Can Tho University',
      type: 'Education',
      description: 'Undergraduate studies focused on software architecture, databases, computer networks, and applied machine learning.',
      highlights: ['Current GPA: 3.57 / 4.00', 'Expected graduation: April 2027']
    },
    {
      id: 'web-games-2025',
      period: '2025',
      title: 'Full-Stack Web & Game Engineering Suite',
      organization: 'Independent & Coursework Builds',
      type: 'Full-Stack',
      description: 'Shipped deployed web and game applications across diverse stacks covering state management, atomic transactions, and real-time sync.',
      highlights: ['Helm (React 19 + MongoDB), Fashivo (Vue 3 + PostgreSQL)', 'Here to Slay (Socket.IO), SnackShop (ASP.NET), Pixel Adventure (Flame), Planex (PHP 8)']
    },
    {
      id: 'nckh-2026',
      period: '2026',
      title: 'HealthApp — Scientific Research Project (NCKH)',
      organization: 'Can Tho University (5-Member Team)',
      type: 'Research',
      description: 'Engineered deterministic RMR/TDEE/MET calculation services and dual-storage isolation separating pgvector AI proposals from Cloud Firestore logs.',
      highlights: ['54/55 Hybrid RAG Hit@1 (0.9909 MRR@10)', '140/140 safety suite & 2,085 automated tests passed']
    },
    {
      id: 'systems-2026',
      period: '2026',
      title: 'EcoCycle GIS & PingGate Windows Optimizer',
      organization: 'Systems Engineering Builds',
      type: 'Systems',
      description: 'Built real-time fleet dispatch monitoring with TimescaleDB and GraphHopper alongside a native C# WPF ETW UDP route optimizer.',
      highlights: ['EcoCycle live Ninh Kieu interactive telemetry map', 'PingGate 60s /32 OpenVPN trial rollback (168/168 Release tests)']
    },
    {
      id: 'malpdf-2026',
      period: '2026',
      title: 'MalPDF DeepDetection — Graduation Thesis',
      organization: 'Can Tho University',
      type: 'Thesis',
      description: 'Designed PDF-TransGraph v4.2, a 4-modality Graphormer detector exported to 3.60 MiB branchless ONNX with Mondrian Conformal calibration and fail-closed pikepdf CDR.',
      highlights: ['99.93% F1-macro (41,724 PDFs), 0.22% external FPR (3,127 PDFs)', '1.662 ms CPU forward, 93/93 active recall, SSIM 1.00 CDR']
    }
  ]
};
