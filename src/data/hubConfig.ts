export type IconKey =
  | "claude"
  | "chatgpt"
  | "grok"
  | "github"
  | "gitlab"
  | "slack"
  | "linear"
  | "code"
  | "terminal"
  | "sparkles";

export interface HubNodeConfig {
  id: string;
  label: string;
  sectorId: string;
  icon: IconKey;
  /** Short category or role subtitle shown in the detail popover */
  role: string;
  /** Concise summary shown when the visitor clicks this node */
  description: string;
  /** Key workflows, tools, or portfolio highlights */
  highlights: string[];
  /** Optional external URL or portfolio project anchor */
  href?: string;
  ctaLabel?: string;
}

export interface SectorConfig {
  id: string;
  label: string;
  /** Primary sector fill color */
  color: string;
  /** Darker tint for soft cast shadows inside this sector */
  shadowTint: string;
  /** Text color for sector label & badge */
  labelColor: string;
  /** High-level summary if a user clicks the sector label or inspects it */
  summary: string;
}

export interface ProtocolConfig {
  id: string;
  label: string;
  title: string;
  description: string;
  highlights: string[];
}

export interface CenterHubConfig {
  title: string;
  subtitle: string;
  description: string;
  highlights: string[];
}

export interface HubConfig {
  /** Header / showcase metadata */
  showcaseTitle: string;
  showcaseSubtitle: string;
  sectors: SectorConfig[];
  nodes: HubNodeConfig[];
  protocols: ProtocolConfig[];
  centerHub: CenterHubConfig;
}

/**
 * Default configuration matching the isometric ecosystem diagram.
 * Edit sectors, nodes, icons, or descriptions here to customize for your portfolio.
 */
export const defaultHubConfig: HubConfig = {
  showcaseTitle: "AI Engineering Ecosystem",
  showcaseSubtitle: "Interactive architecture & tooling hub",
  sectors: [
    {
      id: "agents",
      label: "AGENTS",
      color: "#f524c0",
      shadowTint: "rgba(96, 6, 74, 0.34)",
      labelColor: "#141418",
      summary:
        "Autonomous coding & reasoning models orchestrated across planning, implementation, and review.",
    },
    {
      id: "scm",
      label: "SCM",
      color: "#a8fd26",
      shadowTint: "rgba(44, 82, 4, 0.28)",
      labelColor: "#141418",
      summary:
        "Source control, pull request automation, CI pipelines, and repository intelligence.",
    },
    {
      id: "productivity",
      label: "PRODUCTIVITY",
      color: "#f4c40a",
      shadowTint: "rgba(104, 72, 2, 0.28)",
      labelColor: "#141418",
      summary:
        "Issue tracking, engineering triage, async team collaboration, and sprint velocity.",
    },
  ],
  nodes: [
    // AGENTS (ordered left-to-right across the top arc)
    {
      id: "claude",
      label: "Claude",
      sectorId: "agents",
      icon: "claude",
      role: "Primary Reasoning & Code Agent",
      description:
        "Handles multi-file architecture planning, deep codebase exploration, and structured refactoring via tool use and MCP servers.",
      highlights: ["MCP Tool Use", "Codebase Synthesis", "Custom Skills"],
      href: "https://anthropic.com",
      ctaLabel: "Explore workflow",
    },
    {
      id: "chatgpt",
      label: "ChatGPT",
      sectorId: "agents",
      icon: "chatgpt",
      role: "Multimodal & Prototyping Agent",
      description:
        "Powers rapid prototyping, spec drafting, design iteration, and automated evaluation workflows across APIs.",
      highlights: ["Function Calling", "Spec Generation", "Rapid Prototyping"],
      href: "https://openai.com",
      ctaLabel: "Explore workflow",
    },
    {
      id: "grok",
      label: "Grok",
      sectorId: "agents",
      icon: "grok",
      role: "Real-Time Research & Triage",
      description:
        "Integrates live context, fast technical lookups, and parallel reasoning sweeps for real-time developer tooling.",
      highlights: ["Live Context", "Fast Inference", "Research Sweeps"],
      href: "https://x.ai",
      ctaLabel: "Explore workflow",
    },
    // SCM (ordered top-left to bottom-left)
    {
      id: "github",
      label: "GitHub",
      sectorId: "scm",
      icon: "github",
      role: "Repositories, Actions & PR Reviews",
      description:
        "Connects commits, pull requests, and GitHub Actions directly to agent workflows for automated reviews and releases.",
      highlights: ["Pull Requests", "GitHub Actions", "Code Search"],
      href: "https://github.com",
      ctaLabel: "View integration",
    },
    {
      id: "gitlab",
      label: "GitLab",
      sectorId: "scm",
      icon: "gitlab",
      role: "CI/CD Pipelines & Merge Requests",
      description:
        "Automates merge request validation, runner status checks, and release pipelines through CLI and MCP bridges.",
      highlights: ["CI/CD Runners", "Merge Requests", "Issue Boards"],
      href: "https://gitlab.com",
      ctaLabel: "View integration",
    },
    // PRODUCTIVITY (ordered bottom-right to right)
    {
      id: "slack",
      label: "Slack",
      sectorId: "productivity",
      icon: "slack",
      role: "Team Alerts & Async Ops",
      description:
        "Streams deploy summaries, incident triage threads, and interactive agent updates directly into team channels.",
      highlights: ["Thread Summaries", "Deploy Alerts", "Bot Commands"],
      href: "https://slack.com",
      ctaLabel: "View integration",
    },
    {
      id: "linear",
      label: "Linear",
      sectorId: "productivity",
      icon: "linear",
      role: "Issue Tracking & Sprint Cycles",
      description:
        "Syncs engineering specs, bug triage, and branch-to-issue state transitions seamlessly with active PRs.",
      highlights: ["Cycle Planning", "Auto-Triage", "PR Sync"],
      href: "https://linear.app",
      ctaLabel: "View integration",
    },
  ],
  protocols: [
    {
      id: "mcp",
      label: "MCP",
      title: "Model Context Protocol",
      description:
        "Standardized bidirectional protocol connecting agents to live repositories, issue trackers, databases, and internal APIs.",
      highlights: ["Typed Tool Schemas", "Secure Context", "Cross-Agent"],
    },
    {
      id: "skills",
      label: "Skills",
      title: "Composable Agent Skills",
      description:
        "Reusable domain playbooks and prompt modules that teach agents exact project conventions, UI rules, and deploy steps.",
      highlights: ["Portable Playbooks", "Guardrails", "Zero Boilerplate"],
    },
    {
      id: "cli",
      label: "CLI",
      title: "Command-Line Orchestration",
      description:
        "Deterministic local & CI command execution giving agents direct access to git, test runners, build tools, and cloud CLIs.",
      highlights: ["Local Execution", "CI Parity", "Scriptable"],
    },
  ],
  centerHub: {
    title: "Central Orchestrator",
    subtitle: "Context & Tooling Core",
    description:
      "The routing core that bridges AI agents, source control, and productivity tools through MCP, composable Skills, and CLI automation.",
    highlights: ["Unified Context", "Live Cursor Tracking", "Modular Architecture"],
  },
};
