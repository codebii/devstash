// Sample data for development and demos. See context/features/seed-spec.md.

export type SeedItemType = "snippet" | "prompt" | "command" | "note" | "link" | "file" | "image";

export interface SeedItem {
  title: string;
  type: SeedItemType;
  description: string;
  content?: string;
  url?: string;
  language?: string;
}

export interface SeedCollection {
  name: string;
  description: string;
  isFavorite?: boolean;
  items: SeedItem[];
}

export const DEMO_USER = {
  email: "demo@devstash.io",
  name: "Demo User",
  password: "12345678",
  isPro: false,
} as const;

const reactPatterns: SeedCollection = {
  name: "React Patterns",
  description: "Reusable React patterns and hooks",
  isFavorite: true,
  items: [
    {
      title: "useDebounce and useLocalStorage hooks",
      type: "snippet",
      description: "Debounce a fast-changing value and persist state to localStorage.",
      language: "typescript",
      content: `import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === "undefined") return initialValue;
    const stored = window.localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : initialValue;
  });

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue] as const;
}`,
    },
    {
      title: "Context provider and compound components",
      type: "snippet",
      description: "A typed context provider with a guard hook, used to build a compound Tabs component.",
      language: "typescript",
      content: `import { createContext, useContext, useState, type ReactNode } from "react";

interface TabsContextValue {
  active: string;
  setActive: (id: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabs() {
  const context = useContext(TabsContext);
  if (!context) throw new Error("Tabs components must be used inside <Tabs>");
  return context;
}

export function Tabs({ defaultTab, children }: { defaultTab: string; children: ReactNode }) {
  const [active, setActive] = useState(defaultTab);
  return <TabsContext.Provider value={{ active, setActive }}>{children}</TabsContext.Provider>;
}

Tabs.Trigger = function TabsTrigger({ id, children }: { id: string; children: ReactNode }) {
  const { active, setActive } = useTabs();
  return (
    <button aria-selected={active === id} onClick={() => setActive(id)}>
      {children}
    </button>
  );
};

Tabs.Panel = function TabsPanel({ id, children }: { id: string; children: ReactNode }) {
  const { active } = useTabs();
  return active === id ? <div>{children}</div> : null;
};`,
    },
    {
      title: "Utility functions: cn, formatBytes, groupBy",
      type: "snippet",
      description: "Small helpers that come up in almost every React project.",
      language: "typescript",
      content: `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatBytes(bytes: number, decimals = 1) {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return \`\${(bytes / 1024 ** i).toFixed(decimals)} \${units[i]}\`;
}

export function groupBy<T, K extends PropertyKey>(items: T[], getKey: (item: T) => K) {
  return items.reduce(
    (groups, item) => {
      (groups[getKey(item)] ??= []).push(item);
      return groups;
    },
    {} as Record<K, T[]>,
  );
}`,
    },
  ],
};

const aiWorkflows: SeedCollection = {
  name: "AI Workflows",
  description: "AI prompts and workflow automations",
  isFavorite: true,
  items: [
    {
      title: "Code review",
      type: "prompt",
      description: "Get a focused review that ranks real problems over style nits.",
      content: `You are a senior engineer reviewing a pull request.

Review the code below for:
1. Bugs and logic errors, including edge cases
2. Security issues (auth checks, input validation, injection)
3. Performance problems (unnecessary work, N+1 queries, re-renders)
4. Readability and naming

For each issue, give the line or function, explain why it's a problem, and suggest a fix.
Rank issues from most to least severe. Skip pure style preferences.
If the code looks good, say so briefly.

\`\`\`
{{code}}
\`\`\``,
    },
    {
      title: "Documentation generation",
      type: "prompt",
      description: "Turn a module into clear README-style docs with examples.",
      content: `Write documentation for the code below, aimed at developers who will use it but haven't read its source.

Include:
- A one-paragraph overview of what it does and when to use it
- Installation or setup steps, if any
- Each exported function, component or type: purpose, parameters, return value
- At least one realistic usage example
- Known limitations or gotchas

Use Markdown with headings and code blocks. Don't document private helpers.

\`\`\`
{{code}}
\`\`\``,
    },
    {
      title: "Refactoring assistant",
      type: "prompt",
      description: "Refactor code for clarity without changing its behaviour.",
      content: `Refactor the code below to make it easier to read and maintain.

Rules:
- Do not change its external behaviour or public API
- Prefer small, well-named functions and early returns
- Remove duplication and dead code
- Keep the existing style and libraries; don't add dependencies

Return the refactored code first, then a short list of what you changed and why.
Point out anything that looked like a bug, but don't fix it silently.

\`\`\`
{{code}}
\`\`\``,
    },
  ],
};

const devOps: SeedCollection = {
  name: "DevOps",
  description: "Infrastructure and deployment resources",
  items: [
    {
      title: "Multi-stage Dockerfile for Next.js",
      type: "snippet",
      description: "Small production image using Next.js standalone output.",
      language: "dockerfile",
      content: `FROM node:24-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:24-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/public ./public
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
EXPOSE 3000
CMD ["node", "server.js"]`,
    },
    {
      title: "Deploy with migrations",
      type: "command",
      description: "Apply pending Prisma migrations, then build and restart the app.",
      language: "bash",
      content: `npx prisma migrate deploy && npm ci && npm run build && pm2 reload devstash`,
    },
    {
      title: "Docker documentation",
      type: "link",
      description: "Official Docker docs: Dockerfiles, Compose and builds.",
      url: "https://docs.docker.com/",
    },
    {
      title: "GitHub Actions documentation",
      type: "link",
      description: "Workflow syntax, runners and CI/CD guides.",
      url: "https://docs.github.com/en/actions",
    },
  ],
};

const terminalCommands: SeedCollection = {
  name: "Terminal Commands",
  description: "Useful shell commands for everyday development",
  items: [
    {
      title: "Undo the last commit but keep the changes",
      type: "command",
      description: "Move HEAD back one commit and leave the changes staged.",
      language: "bash",
      content: `git reset --soft HEAD~1`,
    },
    {
      title: "Remove stopped containers and unused images",
      type: "command",
      description: "Free disk space taken by old Docker containers, images and networks.",
      language: "bash",
      content: `docker system prune -a`,
    },
    {
      title: "Find and kill the process on a port",
      type: "command",
      description: "Stop whatever is holding port 3000.",
      language: "bash",
      content: `lsof -ti tcp:3000 | xargs kill -9`,
    },
    {
      title: "List outdated npm packages",
      type: "command",
      description: "Show installed, wanted and latest versions of each dependency.",
      language: "bash",
      content: `npm outdated`,
    },
  ],
};

const designResources: SeedCollection = {
  name: "Design Resources",
  description: "UI/UX resources and references",
  items: [
    {
      title: "Tailwind CSS documentation",
      type: "link",
      description: "Utility class reference and v4 theme configuration.",
      url: "https://tailwindcss.com/docs",
    },
    {
      title: "shadcn/ui",
      type: "link",
      description: "Accessible components you copy into your project and own.",
      url: "https://ui.shadcn.com",
    },
    {
      title: "Material Design 3",
      type: "link",
      description: "Google's design system: foundations, styles and components.",
      url: "https://m3.material.io",
    },
    {
      title: "Lucide icons",
      type: "link",
      description: "Open-source icon library used by shadcn/ui.",
      url: "https://lucide.dev/icons",
    },
  ],
};

export const SEED_COLLECTIONS: SeedCollection[] = [
  reactPatterns,
  aiWorkflows,
  devOps,
  terminalCommands,
  designResources,
];
