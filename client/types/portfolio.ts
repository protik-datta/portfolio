export interface NavItem {
  name: string;
  href: string;
}

export interface HighlightItem {
  title: string;
  description: string;
  iconKey: "code" | "ux" | "engineering";
}

export type ProjectStyle = Record<
  keyof typeof import("@/data/project-options.json"),
  string
>;
export type StoryStep = { title: string; description: string };

export type FlowType = keyof typeof import("@/data/flow-options.json").types;
export type FlowStep = StoryStep & { icon?: string; sampleLabel?: string; visible?: boolean };

export interface ProjectItem {
  id: number;
  slug: string;
  problem: string;
  context: string;
  mobileImage: string;
  features: (StoryStep & { image: string; imageAlt: string })[];
  category?: string;
  flowType?: FlowType | "auto" | "";
  flow: FlowStep[];
  style: ProjectStyle;
  signature: string;
  sample: string;
  sampleValues: string[];
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  tags: string[];
  demoUrl: string;
  demoStatus: string;
  githubUrl: string;
  visible: boolean;
  scenes: { id: "reveal" | "problem" | "features" | "flow"; visible: boolean }[];
  seo: ProjectSEO;
}

export type ProjectSEO = typeof import("@/data/portfolio.json").projects.indexSeo;

export interface ServiceItem {
  title: string;
  offer: string;
  solves: string;
  receives: string;
  tech: string[];
  iconKey:
    "layers" | "briefcase" | "cart" | "app" | "plug" | "server" | "gauge";
}

export interface ContactChannel {
  iconKey: "mail" | "phone" | "location";
  label: string;
  value: string;
  href?: string;
}

export interface SocialLink {
  iconKey: "github" | "linkedin" | "twitter" | "instagram";
  label: string;
  href: string;
}

export interface GitHubRepo {
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  fork: boolean;
}

export interface GitHubDay {
  date: string;
  count: number;
  level: number;
}

export interface GitHubCommit {
  repo: string;
  message: string;
  url: string;
  date: string;
}

export interface GitHubPullRequest {
  title: string;
  html_url: string;
}

export interface GitHubLanguageStat {
  name: string;
  percent: number;
}
