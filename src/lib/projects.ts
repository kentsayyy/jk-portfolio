export type ProjectTier = "flagship" | "supporting";

export type Project = {
  slug: string;
  name: string;
  tier: ProjectTier;
  tagline: string;
  story: string;
  details: string[];
  stack: string[];
  category: "Web App" | "API" | "Desktop" | "Interactive" | "Mobile" | "Systems";
  demoUrl?: string;
  githubUrl?: string;
  repoPath: string;
  accent: string;
};

export const projects: Project[] = [
  {
    slug: "adaptlearn-ph",
    name: "AdaptLearn PH",
    tier: "flagship",
    tagline: "E-learning for rural public schools",
    story:
      "School project turned into something I'd actually ship: teachers upload modules and quizzes, students log progress, and the system nudges kids toward review material when scores drop below 75. Built for SDG 4 — quality education in places where spreadsheets are still the default.",
    details: [
      "Admin, teacher, and student logins",
      "Dashboard flags struggling and inactive learners",
      "Modules, quizzes, enrollments — full CRUD",
      "SQL Server + EF Core migrations",
    ],
    stack: ["ASP.NET Core MVC", "EF Core", "SQL Server", "Identity", "Bootstrap 5"],
    category: "Web App",
    demoUrl: "/demo/adaptlearn",
    githubUrl: "https://github.com/kentsayyy/AdaptiveLearningSystem",
    repoPath: "source/repos/AdaptiveLearningSystem",
    accent: "from-lime-300/25 to-emerald-700/25",
  },
  {
    slug: "product-management-api",
    name: "Product Management API",
    tier: "flagship",
    tagline: "Catalog backend for products and suppliers",
    story:
      "A REST API I use as the backbone when a client needs product data shared between a POS, a website, or a mobile app. Categories, suppliers, customers — all wired up with proper HTTP responses and Swagger so integration isn't guesswork.",
    details: [
      "CRUD on products, categories, suppliers, customers",
      "EF Core relationships + validation",
      "Swagger UI out of the box",
      "Ready for SQL Server hosting",
    ],
    stack: ["ASP.NET Core", "EF Core", "SQL Server", "Swagger"],
    category: "API",
    demoUrl: "/demo/product-api",
    githubUrl: "https://github.com/kentsayyy/ProductManagementSystemAPI",
    repoPath: "source/repos/ProductManagementSystemAPI",
    accent: "from-teal-300/20 to-emerald-800/30",
  },
  {
    slug: "pos-system",
    name: "Aguilar Sari-Sari POS",
    tier: "flagship",
    tagline: "WPF checkout for a neighborhood store",
    story:
      "Named after a real sari-sari store setup — browse products, build a cart, checkout, preview the receipt before printing. The desktop app uses MVVM so the UI stays separate from the sale logic. This is the kind of project I enjoy most: software someone opens every morning.",
    details: [
      "Catalog grid + double-click to add",
      "Cart qty controls and line removal",
      "Receipt preview window",
      "Thermal printer name in settings",
    ],
    stack: ["C#", "WPF", "XAML", ".NET Framework", "MVVM"],
    category: "Desktop",
    demoUrl: "/demo/pos",
    githubUrl: "https://github.com/kentsayyy/POSSystem",
    repoPath: "source/repos/POSSystem",
    accent: "from-yellow-300/25 to-lime-700/25",
  },
  {
    slug: "chaos-pendulum",
    name: "Chaos Pendulum",
    tier: "flagship",
    tagline: "Canvas physics toy with drag and sparks",
    story:
      "Side project to push my frontend chops — Verlet ropes, a tiny input state machine, particle bursts on wall hits. Not a business app, but it shows I can make interfaces feel alive when a client cares about polish.",
    details: [
      "Drag nodes, release momentum",
      "Scroll to change gravity",
      "60fps canvas loop",
      "Collision sparks",
    ],
    stack: ["JavaScript", "HTML Canvas", "Physics", "FSM"],
    category: "Interactive",
    demoUrl: "/demo/chaos-pendulum",
    githubUrl: "https://github.com/kentsayyy/ChaosPendulum",
    repoPath: "project",
    accent: "from-emerald-300/20 to-green-900/40",
  },
  {
    slug: "inventory-management",
    name: "Inventory Management System",
    tier: "supporting",
    tagline: "Stock engine with an audit trail",
    story:
      "Console app that handles the boring-but-critical stuff: categories, suppliers, stock in/out, and a transaction log every time quantity changes. Pairs with the POS and API projects as the 'back office' piece.",
    details: [
      "Validated product CRUD",
      "Stock movements logged automatically",
      "Search by product name",
      "Low-stock helper methods",
    ],
    stack: ["C#", ".NET", "Console App", "OOP"],
    category: "Desktop",
    demoUrl: "/demo/inventory",
    githubUrl: "https://github.com/kentsayyy/InventoryManagementSystem",
    repoPath: "source/repos/InventoryManagementSystem",
    accent: "from-lime-200/20 to-teal-800/30",
  },
  {
    slug: "gcash-activity",
    name: "GCash Bank Simulator",
    tier: "supporting",
    tagline: "Wallet flows in the terminal",
    story:
      "Modeled after mobile wallet registration and transfers — tiers, daily limits, ₱15 send fee, loyalty points. Console UI with backspace navigation between fields. Good practice for fintech-style validation without touching real money.",
    details: [
      "09-prefix mobile validation",
      "Basic vs Premium daily caps",
      "Send money + category tags",
      "Spending breakdown report",
    ],
    stack: ["C#", ".NET", "Console App", "OOP"],
    category: "Desktop",
    demoUrl: "/demo/gcash",
    githubUrl: "https://github.com/kentsayyy/GcashActivity",
    repoPath: "source/repos/GcashActivity",
    accent: "from-green-300/20 to-emerald-900/35",
  },
  {
    slug: "event-orchestrator",
    name: "Event Orchestrator",
    tier: "supporting",
    tagline: "Python concurrency lab",
    story:
      "Priority event bus, heartbeat timers, terminal animation that keeps running during heavy tasks. Built to hit tight timing targets (±5ms) and clean shutdown. More 'systems' than 'business' — but it shows how I think about threading.",
    details: [
      "A/B/C/D key interrupts",
      "Priority queue processing",
      "Rich terminal UI at 60fps",
      "Graceful thread cleanup",
    ],
    stack: ["Python", "asyncio", "threading", "Rich", "pynput"],
    category: "Systems",
    demoUrl: "/demo/event-orchestrator",
    githubUrl: "https://github.com/kentsayyy/EventOrchestrator",
    repoPath: "High Precision Event Orchestrator",
    accent: "from-yellow-200/20 to-green-800/35",
  },
  {
    slug: "camera-app",
    name: "Camera Capture App",
    tier: "supporting",
    tagline: "Cordova camera + gallery save",
    story:
      "Hybrid Android app that snaps a photo and drops it in the device gallery. Added a webcam fallback so I can test in the browser without plugging in a phone every time.",
    details: [
      "Cordova Camera plugin",
      "Save to Pictures folder",
      "Orientation fix on capture",
      "Browser webcam fallback",
    ],
    stack: ["Cordova", "JavaScript", "HTML/CSS", "Android"],
    category: "Mobile",
    demoUrl: "/demo/camera",
    githubUrl: "https://github.com/kentsayyy/CameraApp",
    repoPath: "CameraApp",
    accent: "from-lime-400/25 to-green-800/30",
  },
];

export const flagshipProjects = projects.filter((p) => p.tier === "flagship");
export const supportingProjects = projects.filter((p) => p.tier === "supporting");
