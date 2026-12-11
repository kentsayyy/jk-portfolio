export const site = {
  name: "Jhon Kenneth Aguilar",
  title: "Full-stack developer",
  tagline:
    "IT student in Legazpi City. I build POS, inventory, school, and API projects with .NET and SQL Server, plus Next.js and hybrid mobile when the project needs it. Looking for a junior full-stack role.",
  cv: "/Kenneth-Aguilar-CV.pdf",
  email: "kennethaguilar436@gmail.com",
  location: "Legazpi City, Philippines",
  availability: "Open to junior roles and freelance",
  social: {
    github: "https://github.com/kentsayyy",
    githubUsername: "kentsayyy",
  },
} as const;

export const services = [
  {
    title: "POS & checkout",
    description:
      "Desktop or web-based sales screens, carts, receipts — the kind of thing a sari-sari store or small grocery actually uses every day.",
    icon: "store",
  },
  {
    title: "Inventory & stock",
    description:
      "Track what's on the shelf, who supplied it, and what moved in or out. With a log so you can trace changes later.",
    icon: "boxes",
  },
  {
    title: "APIs & backends",
    description:
      "ASP.NET Core APIs hooked to SQL Server. Swagger included so your frontend dev (or future you) knows how to call it.",
    icon: "server",
  },
  {
    title: "School & admin portals",
    description:
      "Login roles, dashboards, student records — I built AdaptLearn PH for exactly this kind of workflow.",
    icon: "graduation-cap",
  },
  {
    title: "Hybrid mobile",
    description:
      "Cordova apps when you need camera, file storage, or a simple Android build without going full native.",
    icon: "smartphone",
  },
] as const;

export const skillGroups = [
  {
    label: "Where I'm strongest",
    skills: ["POS flows", "Inventory logic", "ASP.NET Core", "SQL Server", "EF Core"],
  },
  {
    label: "Also work with",
    skills: ["Next.js", "React", "WPF", "Cordova", "Razor MVC", "Python"],
  },
  {
    label: "Tools",
    skills: ["Visual Studio", "Git", "Postman", "Swagger", "Android Studio"],
  },
] as const;
