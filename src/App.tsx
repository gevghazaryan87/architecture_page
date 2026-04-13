/**
 * DevPulse Architecture Showcase
 * Public route — no authentication required.
 * A fully animated, scroll-driven visual breakdown of the system.
 */
import { useRef, useEffect, useState, useCallback } from "react";
import { motion, useInView, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { Link, BrowserRouter } from "react-router-dom";
import {
  Zap, Database, Server, Globe, Shield,
  Activity, Brain, BarChart3, Lock, Repeat,
  ChevronRight, ArrowRight, ExternalLink, Code2, Layers,
  Workflow, Bell, FileText, Settings,
  TrendingUp, EyeOff, GitMerge,
  UserX, Clock, ShieldOff, BarChart2, Lightbulb,
  CheckCircle2, Fingerprint, Telescope, HeartPulse,
  Github, BookOpen, GitBranch, Search, Tag, Cpu,
} from "lucide-react";

// ─── Data ─────────────────────────────────────────────────────────────────────

const TECH_STACK = [
  {
    category: "Frontend",
    color: "#38bdf8",
    glow: "rgba(56,189,248,0.25)",
    items: [
      { name: "React 18", detail: "Component-based UI with concurrent features" },
      { name: "TypeScript", detail: "End-to-end type safety across the entire codebase" },
      { name: "Vite", detail: "Sub-100ms HMR for instant development feedback" },
      { name: "TailwindCSS", detail: "Utility-first design system with CSS tokens" },
      { name: "Framer Motion", detail: "Physics-based animations and page transitions" },
      { name: "Recharts", detail: "Composable SVG charts (Radar, Area, Line, Pie)" },
      { name: "TanStack Query", detail: "Server state, caching, background sync" },
      { name: "React Router v6", detail: "Declarative routing with role-based guards" },
    ],
  },
  {
    category: "Backend",
    color: "#34d399",
    glow: "rgba(52,211,153,0.25)",
    items: [
      { name: "FastAPI", detail: "Async Python API with auto-generated OpenAPI docs" },
      { name: "SQLAlchemy 2", detail: "ORM with typed models and relationship mapping" },
      { name: "Alembic", detail: "Database migration versioning with rollback support" },
      { name: "Pydantic v2", detail: "Schema validation and serialization layer" },
      { name: "Celery", detail: "Distributed task queue for async background jobs" },
      { name: "Redis", detail: "Cache, pub/sub channel, and Celery broker" },
      { name: "SlowAPI", detail: "Rate limiting middleware protecting all endpoints" },
      { name: "python-jose", detail: "JWT creation, signing, and verification" },
    ],
  },
  {
    category: "Data & AI",
    color: "#a78bfa",
    glow: "rgba(167,139,250,0.25)",
    items: [
      { name: "PostgreSQL 16", detail: "Primary OLTP store with JSONB for flexible fields" },
      { name: "Ollama", detail: "Local LLM runtime — 9 AI features, no data leaves the cluster" },
      { name: "Llama 3 / Phi-3", detail: "On-premise models for complexity, narrative, burnout analysis" },
      { name: "httpx", detail: "Async HTTP client for GitHub, Jira, Slack, SIEM integration calls" },
      { name: "NumPy-style math", detail: "Sc, Ci, Bs coefficient computation in pure Python" },
    ],
  },
  {
    category: "Infrastructure",
    color: "#fb923c",
    glow: "rgba(251,146,60,0.25)",
    items: [
      { name: "Docker Compose", detail: "6-service orchestration (db, redis, backend, worker, frontend, ollama)" },
      { name: "WebSocket", detail: "Real-time event streaming via Starlette WebSocket" },
      { name: "httpOnly Cookies", detail: "Refresh tokens stored in server-set httpOnly cookies" },
      { name: "Axios Interceptors", detail: "Silent token refresh with request queue on 401" },
    ],
  },
];

const MODULES = [
  {
    id: "auth",
    icon: Lock,
    title: "Authentication & Sessions",
    color: "#38bdf8",
    bg: "rgba(56,189,248,0.08)",
    border: "rgba(56,189,248,0.2)",
    points: [
      "JWT access tokens (15-min TTL) stored in sessionStorage",
      "httpOnly refresh tokens (7-day TTL) set via Set-Cookie header",
      "Silent refresh: Axios 401 interceptor transparently re-issues tokens",
      "Concurrent 401 queue — only one refresh call in-flight at a time",
      "Login / logout both write audit log entries",
    ],
  },
  {
    id: "rbac",
    icon: Shield,
    title: "Role-Based Access Control",
    color: "#34d399",
    bg: "rgba(52,211,153,0.08)",
    border: "rgba(52,211,153,0.2)",
    points: [
      "Three roles: dev · lead · admin — enforced on every backend route",
      "FastAPI `Depends(require_role(...))` guards on all sensitive endpoints",
      "Frontend `RequireRole` wrapper redirects unauthorised access",
      "Sidebar nav items conditionally rendered per role",
      "Admin-only routes: user management, demo reset, audit log",
    ],
  },
  {
    id: "workspace",
    icon: Layers,
    title: "Workspace / Multi-tenancy",
    color: "#a78bfa",
    bg: "rgba(167,139,250,0.08)",
    border: "rgba(167,139,250,0.2)",
    points: [
      "Top-level Workspace entity — all data is workspace-scoped",
      "Users and Teams carry workspace_id FK — no cross-tenant data leaks",
      "Workspace slug used for routing and API identification",
      "Alembic migration 002 backfills a Default Workspace for existing data",
    ],
  },
  {
    id: "metrics",
    icon: BarChart3,
    title: "SPACE Framework Metrics",
    color: "#fb923c",
    bg: "rgba(251,146,60,0.08)",
    border: "rgba(251,146,60,0.2)",
    points: [
      "Health Score (0–100): throughput 30% + cycle time 25% + BRI 30% + quality 15%",
      "BRI (Burnout Risk Index): (after-hours × 1.5 + ctx-switches × 2 + task-age) ÷ focus-time",
      "DORA metric: Change Failure Rate = hotfixes ÷ completed tasks",
      "XP & Levels: story_points × quality_factor — gamified developer growth",
      "Radar chart: Stamina · Speed · Quality · Consistency · Versatility",
    ],
  },
  {
    id: "tpe",
    icon: Brain,
    title: "Trait Profiling Engine (TPE)",
    color: "#f472b6",
    bg: "rgba(244,114,182,0.08)",
    border: "rgba(244,114,182,0.2)",
    points: [
      "Stamina Coefficient (Sc): heavy-task weight ratio over 90-day window",
      "Consistency Index (Ci): Ci = 1 − (σ_weekly / μ_weekly) per ISO week",
      "Burstiness Score (Bs): fraction of tasks in burst weeks (> 1.5× mean)",
      "4 Archetypes: Marathoner · Sprinter · Metronome · Catalyst",
      "Career arc tracked in JSONB profile_history — evolution visible over months",
      "AI Work Style Narrative: LLM generates personalised archetype summary",
      "Team composition page surfaces archetype balance warnings",
    ],
  },
  {
    id: "ai",
    icon: Cpu,
    title: "AI Intelligence Suite (9 features)",
    color: "#fbbf24",
    bg: "rgba(251,191,36,0.08)",
    border: "rgba(251,191,36,0.2)",
    points: [
      "Ollama LLM runs entirely on-premise — no data leaves the cluster",
      "Task complexity scorer: 0–100 score + story-point suggestion + risk flags",
      "AI task description improver: rewrites title, description, acceptance criteria",
      "Developer matching: recommends best assignee for a task with reasoning",
      "Work DNA narrative: personalised archetype summary per developer",
      "Burnout analysis: explains BRI drivers + actionable recommendations",
      "Sprint health summary: highlights, warnings, next-sprint hint",
      "Sprint retrospective: what went well, improvements, action items",
      "Anomaly detection: flags unusual commit/task patterns with severity",
      "Audit log AI summary: notable events and risk signals from recent activity",
    ],
  },
  {
    id: "integrations",
    icon: Zap,
    title: "Integrations (5 live)",
    color: "#34d399",
    bg: "rgba(52,211,153,0.08)",
    border: "rgba(52,211,153,0.2)",
    points: [
      "GitHub: PAT auth, PR→task import, commit activity, inbound webhook receiver",
      "Jira: REST API v3, issue sync with real cycle-time from changelog, delta upsert",
      "Outbound Webhooks: HMAC-SHA256 signed, per-event filtering, delivery logs",
      "Slack: Incoming Webhooks, Block Kit, BRI alerts + daily team digest",
      "SIEM Export: Splunk HEC · Datadog · Azure Sentinel · generic JSON formats",
      "All config stored in polymorphic integrations table (JSONB config column)",
      "Per-integration test button + delivery_logs (last 50 entries kept)",
    ],
  },
  {
    id: "audit",
    icon: FileText,
    title: "Audit Log",
    color: "#94a3b8",
    bg: "rgba(148,163,184,0.08)",
    border: "rgba(148,163,184,0.2)",
    points: [
      "Immutable event log: login · logout · register · export · admin actions",
      "audit_logs table with JSONB details, IP, user-agent, actor_id",
      "Filterable by action type and date range via paginated API",
      "AI Audit Intelligence: LLM summarises recent activity + flags risk signals",
      "SIEM export: push audit events to Splunk / Datadog / Azure Sentinel",
      "Accessible to admin and lead roles only",
    ],
  },
  {
    id: "realtime",
    icon: Activity,
    title: "Real-Time Updates",
    color: "#10b981",
    bg: "rgba(16,185,129,0.08)",
    border: "rgba(16,185,129,0.2)",
    points: [
      "WebSocket endpoint: /ws/metrics streamed over Starlette",
      "Frontend auto-reconnects on disconnect with exponential backoff",
      "Redis pub/sub used as the broadcast channel",
      "Celery worker publishes metric updates to the Redis channel",
      "Dashboard live-indicator pulses green when socket is healthy",
    ],
  },
];

// ─── Topology nodes with rich detail ─────────────────────────────────────────

const ARCH_NODES = [
  {
    id: "browser",
    label: "Browser",
    sub: "React 18 + Vite 5",
    x: 50, y: 7,
    color: "#38bdf8",
    icon: Globe,
    layer: "Client",
    details: [
      "React 18 concurrent mode + TypeScript",
      "TanStack Query — data fetching & caching",
      "Framer Motion — physics-based animations",
      "WebSocket client — live metric updates",
      "Axios interceptors — silent token refresh",
    ],
  },
  {
    id: "nginx",
    label: "Nginx / Dev Server",
    sub: "Reverse Proxy · TLS",
    x: 50, y: 24,
    color: "#94a3b8",
    icon: Layers,
    layer: "Gateway",
    details: [
      "SSL/TLS termination in production",
      "Static file serving for React bundle",
      "WebSocket upgrade header passthrough",
      "Upstream routing to FastAPI & Celery",
      "Vite dev server in development mode",
    ],
  },
  {
    id: "api",
    label: "FastAPI",
    sub: "Python 3.12 · Async",
    x: 25, y: 45,
    color: "#34d399",
    icon: Server,
    layer: "Services",
    details: [
      "75+ REST endpoints with OpenAPI docs",
      "Pydantic v2 — request/response validation",
      "SQLAlchemy 2 ORM with typed models",
      "JWT middleware + require_role() guards",
      "SlowAPI — per-IP rate limiting",
    ],
  },
  {
    id: "worker",
    label: "Celery Worker",
    sub: "Background Jobs · Beat",
    x: 75, y: 45,
    color: "#fb923c",
    icon: Workflow,
    layer: "Services",
    details: [
      "Nightly metrics batch at 00:05 UTC",
      "XP, level & badge computation per developer",
      "Async Ollama inference — non-blocking API",
      "WebSocket broadcast to all connected clients",
      "Celery Beat scheduler + Redis broker",
    ],
  },
  {
    id: "redis",
    label: "Redis",
    sub: "Cache · Broker · PubSub",
    x: 50, y: 65,
    color: "#f472b6",
    icon: Repeat,
    layer: "Cache",
    details: [
      "Celery task broker + result backend",
      "WebSocket pub/sub broadcast channel",
      "Session & response caching layer",
      "Rate-limit counter storage (SlowAPI)",
      "In-memory — sub-millisecond latency",
    ],
  },
  {
    id: "postgres",
    label: "PostgreSQL 16",
    sub: "Primary Database",
    x: 25, y: 86,
    color: "#a78bfa",
    icon: Database,
    layer: "Storage",
    details: [
      "11 app tables · 6 Alembic migrations",
      "JSONB columns for audit, profiles & integrations",
      "Full-text search on tasks & users",
      "Row-level workspace isolation",
      "Indexed FKs for relational integrity",
    ],
  },
  {
    id: "ollama",
    label: "Ollama LLM",
    sub: "Local Inference · Private",
    x: 75, y: 86,
    color: "#fbbf24",
    icon: Brain,
    layer: "AI",
    details: [
      "Llama 3 / Phi-3 — runs on-premise, air-gapped",
      "Task complexity scoring 0–100 + story-point hints",
      "Profile narratives, burnout analysis, anomaly detection",
      "Sprint summaries, retrospectives, developer matching",
      "9 AI features served via /v1/ai/* endpoints",
    ],
  },
];

const ARCH_EDGES = [
  { from: "browser",  to: "nginx",    label: "HTTPS / WSS",       color: "#38bdf8", protocol: "http"  },
  { from: "nginx",    to: "api",      label: "REST API",           color: "#34d399", protocol: "http"  },
  { from: "nginx",    to: "worker",   label: "WS Proxy",           color: "#94a3b8", protocol: "ws"    },
  { from: "api",      to: "redis",    label: "pub / sub",          color: "#f472b6", protocol: "tcp"   },
  { from: "api",      to: "postgres", label: "ORM queries",        color: "#a78bfa", protocol: "tcp"   },
  { from: "worker",   to: "redis",    label: "broker",             color: "#f472b6", protocol: "tcp"   },
  { from: "worker",   to: "ollama",   label: "HTTP inference",     color: "#fbbf24", protocol: "http"  },
  { from: "worker",   to: "postgres", label: "DB writes",          color: "#a78bfa", protocol: "tcp"   },
  { from: "api",      to: "ollama",   label: "AI endpoints",       color: "#fbbf24", protocol: "http"  },
];

// ─── Integrations data ────────────────────────────────────────────────────────

const INTEGRATIONS = [
  // ── LIVE ──────────────────────────────────────────────────────────────────
  {
    id: "jira",
    name: "Jira",
    icon: GitBranch,
    color: "#38bdf8",
    accentColor: "#38bdf8",
    status: "Live",
    tagline: "Bi-directional issue sync with real cycle-time backfill",
    description:
      "Fully implemented Jira REST API v3 integration. Enter your Atlassian domain, email, and an API token to connect. DevPulse pulls all issues from a given project key, maps them to its task schema, and extracts real cycle times from Jira's changelog — giving every imported task an accurate started_at and completed_at without any manual entry.",
    inputs: [
      { field: "Jira domain", example: "mycompany.atlassian.net", why: "Base URL for all API calls to your cloud/server instance" },
      { field: "Atlassian email", example: "you@company.com", why: "Identifies the account; used for Basic-Auth alongside the API token" },
      { field: "API token", example: "ATATTx… (from id.atlassian.com)", why: "Password replacement that grants scoped read/write access without exposing your password" },
      { field: "Project key", example: "DEV, PLATFORM, FE", why: "Scopes the sync to one Jira project — prevents importing unrelated boards" },
      { field: "Sync direction", example: "Jira → DevPulse / bidirectional", why: "Controls whether DevPulse only reads issues or also pushes status changes back" },
    ],
    dataPoints: [
      { label: "Jira issue summary", maps: "→ Task title ([KEY] prefix preserved)" },
      { label: "Issue type",         maps: "→ task_type (story→feature, bug→bug)" },
      { label: "Priority",           maps: "→ DevPulse priority (highest→critical)" },
      { label: "customfield_10016",  maps: "→ story_points (Jira's SP field)" },
      { label: "Changelog In-Progress→Done", maps: "→ real cycle_time_hours" },
      { label: "resolutiondate",     maps: "→ completed_at timestamp" },
    ],
    flow: [
      "Admin clicks 'Test connection' — JiraClient calls /rest/api/3/myself and /project/{key}",
      "Live response shows account display name + project issue count",
      "Admin clicks 'Sync now' — fetch_all_issues() paginates Jira with expand=changelog",
      "Each issue upserted: new → INSERT, existing (by [KEY] prefix) → UPDATE",
      "JiraClient.extract_cycle_time_hours() reads changelog status transitions",
      "Imported tasks flow into BRI, health-score, and TPE calculations immediately",
    ],
  },
  {
    id: "webhook",
    name: "Outbound Webhooks",
    icon: Zap,
    color: "#a78bfa",
    accentColor: "#a78bfa",
    status: "Live",
    tagline: "Signed HTTP callbacks for any DevPulse event",
    description:
      "Register any HTTPS endpoint to receive real-time events from DevPulse. Each payload is signed with HMAC-SHA256 using a shared secret (header: X-DevPulse-Signature). Supports per-endpoint event filtering, SSL verification toggle, and a delivery log showing status codes and latencies for the last 50 calls.",
    inputs: [
      { field: "Endpoint URL", example: "https://your-server.com/devpulse-hook", why: "The HTTPS endpoint that will receive POST requests for each event" },
      { field: "Signing secret", example: "whsec_abc123…", why: "Used to compute HMAC-SHA256 of each payload body — lets your server verify authenticity" },
      { field: "Events", example: "task.created, bri.alert, sprint.completed", why: "Filter noise — only subscribe to events your consumer actually processes" },
      { field: "Verify SSL", example: "true (prod) / false (dev)", why: "Enforces TLS certificate validation; disable only for self-signed local endpoints" },
    ],
    dataPoints: [
      { label: "X-DevPulse-Event", maps: "→ event name in header" },
      { label: "X-DevPulse-Signature", maps: "→ sha256=HMAC(secret, body)" },
      { label: "payload.event",        maps: "→ e.g. task.created" },
      { label: "payload.timestamp",    maps: "→ ISO-8601 UTC" },
      { label: "payload.data",         maps: "→ full entity snapshot" },
    ],
    flow: [
      "Admin creates webhook with URL, secret, and event list",
      "DevPulse event fires (task created, BRI threshold crossed, etc.)",
      "webhook_service.deliver() signs payload with HMAC-SHA256",
      "httpx POSTs to the endpoint with a 10-second timeout",
      "Status code + latency appended to delivery_logs (last 50 kept)",
      "Integration status flips to 'error' on non-2xx response",
    ],
  },
  {
    id: "slack",
    name: "Slack",
    icon: Bell,
    color: "#10b981",
    accentColor: "#10b981",
    status: "Live",
    tagline: "BRI alerts and daily digests via Incoming Webhooks",
    description:
      "Connect a Slack Incoming Webhook URL to receive real-time burnout risk alerts, daily team health digests, and sprint completion notifications. Uses Slack Block Kit for rich formatting. Per-channel configuration lets different teams receive different notification types.",
    inputs: [
      { field: "Incoming Webhook URL", example: "https://hooks.slack.com/services/T.../B.../…", why: "Obtained from your Slack App's 'Incoming Webhooks' settings — the single credential for posting" },
      { field: "Default channel", example: "#engineering, #alerts", why: "Channel override — if not set, Slack uses the channel configured in the webhook itself" },
      { field: "Notification events", example: "bri.alert, daily_digest, sprint.completed", why: "Controls which events trigger a Slack post — prevents noisy channels" },
    ],
    dataPoints: [
      { label: "BRI alert payload",    maps: "→ developer name + BRI score + status" },
      { label: "Daily digest payload", maps: "→ tasks done + avg BRI + at-risk count" },
      { label: "Block Kit sections",   maps: "→ formatted with emoji status indicators" },
      { label: "Timestamp context",    maps: "→ UTC time on every message" },
    ],
    flow: [
      "Admin creates Slack app at api.slack.com → Incoming Webhooks → Add to Workspace",
      "Copies Webhook URL into DevPulse integration form",
      "Clicks 'Send test' — DevPulse POSTs a Block Kit ping message",
      "Slack returns HTTP 200 'ok' confirming delivery",
      "On BRI threshold breach, slack_service.send_bri_alert() fires automatically",
      "Daily Celery task calls send_daily_digest() with team summary data",
    ],
  },
  {
    id: "siem",
    name: "SIEM Export",
    icon: Shield,
    color: "#f59e0b",
    accentColor: "#f59e0b",
    status: "Live",
    tagline: "Stream audit logs to Splunk, Datadog, or Azure Sentinel",
    description:
      "Forward DevPulse audit logs to your enterprise SIEM in real time or on-demand. Supports four output formats: Splunk HEC (HTTP Event Collector), Datadog Logs API, Azure Sentinel (Log Analytics), and a generic JSON envelope. An 'Export now' button pushes the last 100 audit entries immediately.",
    inputs: [
      { field: "Endpoint URL", example: "https://inputs.splunk.example.com:8088/services/collector", why: "The HEC/API endpoint of your SIEM that accepts inbound log events" },
      { field: "Payload format", example: "splunk_hec / datadog_logs / azure_sentinel / generic_json", why: "Tells DevPulse how to shape the JSON envelope so your SIEM parser recognises it" },
      { field: "API key / token", example: "Splunk HEC token, Datadog API key, etc.", why: "Authenticates DevPulse with your SIEM; sent as Bearer token in Authorization header" },
      { field: "Verify SSL", example: "true (prod)", why: "Enforces TLS on the SIEM endpoint — should always be true in production" },
    ],
    dataPoints: [
      { label: "splunk_hec format",     maps: "→ { time, source, sourcetype, event }" },
      { label: "datadog_logs format",   maps: "→ { ddsource, service, status, message, ddtags }" },
      { label: "azure_sentinel format", maps: "→ { TimeGenerated, SourceSystem, Category, … }" },
      { label: "generic_json format",   maps: "→ { source, timestamp, event_type, … }" },
      { label: "audit_logs fields",     maps: "→ action, user_id, ip_address, details" },
    ],
    flow: [
      "Admin configures SIEM endpoint URL, format, and API key",
      "Clicks 'Test' — DevPulse POSTs a sample audit.test event",
      "SIEM responds with 200 → integration marked Active",
      "Click 'Export now' to immediately push the last 100 audit entries",
      "Celery beat can schedule nightly export (roadmap: configurable schedule)",
      "Each export result stored in delivery_logs for auditability",
    ],
  },
  {
    id: "github",
    name: "GitHub",
    icon: Github,
    color: "#e2e8f0",
    accentColor: "#a78bfa",
    status: "Live",
    tagline: "PRs → tasks with real cycle time · commit activity · inbound webhooks",
    description:
      "Full GitHub integration using a Personal Access Token (PAT). DevPulse polls the GitHub REST API v3 to import pull requests as tasks with real cycle_time_hours and scans commit history for after-hours patterns. An inbound webhook receiver at /api/v1/integrations/github/{id}/events accepts HMAC-SHA256-signed push and pull_request events in real time.",
    inputs: [
      { field: "Personal Access Token (PAT)", example: "ghp_xxxx… (scope: repo)", why: "Bearer credential for all GitHub API calls — create at github.com/settings/tokens" },
      { field: "Owner", example: "my-org or myusername", why: "GitHub organization or username that owns the repository" },
      { field: "Repository name", example: "my-repo", why: "Scopes the sync to one repo — one integration per repo/branch" },
      { field: "Branch", example: "main", why: "Which branch commit history to pull for the throughput metric" },
      { field: "History window (days)", example: "30", why: "How far back to look on first sync — limits API calls and data volume" },
      { field: "Webhook secret", example: "random-string (optional)", why: "DevPulse verifies X-Hub-Signature-256 on every inbound event, rejecting tampered payloads" },
    ],
    dataPoints: [
      { label: "PR title + body",            maps: "→ task title ([GH#N]) + description" },
      { label: "PR created_at",              maps: "→ task started_at" },
      { label: "PR merged_at",               maps: "→ task completed_at + status = done" },
      { label: "merged_at − created_at",     maps: "→ real cycle_time_hours (Ci input)" },
      { label: "additions + deletions",      maps: "→ heuristic story_points (1–8 SP)" },
      { label: "commit author.date ≥ 19:00", maps: "→ BRI after_hours_work signal" },
      { label: "commit author email",        maps: "→ matched to DevPulse user by email" },
    ],
    flow: [
      "Create PAT at github.com/settings/tokens (scope: repo), paste into form",
      "Click 'Test' — DevPulse calls GET /user + GET /repos/{owner}/{repo}",
      "Test returns login, repo visibility, default branch, open issue count",
      "Click 'Sync now' — client paginates GET /repos/{o}/{r}/pulls?state=all",
      "Each PR upserted: new → INSERT Task [GH#N], existing → UPDATE status + cycle_time",
      "Commit history scanned for after-hours patterns (author.date ≥ 19:00 UTC)",
      "Paste inbound Webhook URL into GitHub repo → Settings → Webhooks",
      "Subsequent push/PR events arrive in real time via the receiver endpoint",
    ],
  },
];

// ─── Cheat Sheet data ─────────────────────────────────────────────────────────

const CHEAT_SHEET = [
  // Metrics
  {
    term: "BRI",
    full: "Burnout Risk Index",
    category: "Metrics",
    color: "#f87171",
    description:
      "Composite score measuring developer stress risk. Formula: (after_hours × 1.5 + context_switches × 2 + task_age_days) ÷ focus_time. A score above 2.0 triggers a red alert on the dashboard and the developer's health card.",
  },
  {
    term: "CFR",
    full: "Change Failure Rate",
    category: "Metrics",
    color: "#f87171",
    description:
      "DORA metric: CFR = hotfix tasks ÷ total completed tasks. A low CFR indicates stable releases with fewer production incidents. DevPulse counts any task tagged as 'hotfix' as a failure event.",
  },
  {
    term: "SP",
    full: "Story Points",
    category: "Metrics",
    color: "#fb923c",
    description:
      "Relative effort estimate for a task. DevPulse tracks story points per developer to compute velocity, XP, and the health score throughput component. The AI analyser suggests SP based on task description complexity.",
  },
  {
    term: "XP",
    full: "Experience Points",
    category: "Metrics",
    color: "#fb923c",
    description:
      "Gamification metric computed nightly by Celery: XP = story_points × quality_score, where quality_score = max(0, (1 − CFR) × 100). XP determines a developer's level (level = XP ÷ 100 + 1) and unlocks badge eligibility.",
  },
  // Frameworks
  {
    term: "SPACE",
    full: "Satisfaction, Performance, Activity, Communication, Efficiency",
    category: "Frameworks",
    color: "#38bdf8",
    description:
      "A developer productivity research framework from GitHub (2021). DevPulse maps its health score to SPACE dimensions: throughput → Performance, cycle time → Efficiency, BRI → Satisfaction, audit events → Activity.",
  },
  {
    term: "DORA",
    full: "DevOps Research and Assessment",
    category: "Frameworks",
    color: "#34d399",
    description:
      "Four key engineering metrics proven to predict organisational performance: Deployment Frequency, Lead Time for Changes, Change Failure Rate (CFR), and Time to Restore. DevPulse currently computes CFR from task data.",
  },
  // TPE
  {
    term: "TPE",
    full: "Trait Profiling Engine",
    category: "TPE",
    color: "#a78bfa",
    description:
      "DevPulse's proprietary system that analyses developer working style using three coefficients (Sc, Ci, Bs) computed over a 90-day rolling window. It classifies each developer into one of four archetypes: Marathoner, Sprinter, Metronome, or Catalyst.",
  },
  {
    term: "Sc",
    full: "Stamina Coefficient",
    category: "TPE",
    color: "#a78bfa",
    description:
      "Measures how consistently a developer handles complex, high-effort tasks. Computed as the weighted ratio of heavy-task completions over 90 days. Sc ≥ 0.7 is the primary indicator of the Marathoner archetype.",
  },
  {
    term: "Ci",
    full: "Consistency Index",
    category: "TPE",
    color: "#a78bfa",
    description:
      "Ci = 1 − (σ_weekly ÷ μ_weekly). Measures week-over-week delivery variance. A Ci of 1.0 means perfectly uniform output; 0.0 means completely erratic. Ci ≥ 0.70 identifies a reliable Metronome archetype developer.",
  },
  {
    term: "Bs",
    full: "Burstiness Score",
    category: "TPE",
    color: "#a78bfa",
    description:
      "Fraction of tasks completed in 'burst weeks' — weeks where output exceeds 1.5× the developer's personal mean. High Bs combined with low Ci indicates a Sprinter. High Bs with high Sc indicates a Catalyst.",
  },
  // Security
  {
    term: "JWT",
    full: "JSON Web Token",
    category: "Security",
    color: "#38bdf8",
    description:
      "Signed, compact token for stateless authentication (RFC 7519). DevPulse issues 15-minute JWTs stored in sessionStorage. Payload contains user_id, role, and workspace_id. Signed with HS256 via python-jose.",
  },
  {
    term: "RBAC",
    full: "Role-Based Access Control",
    category: "Security",
    color: "#38bdf8",
    description:
      "Access control model that assigns permissions to roles rather than users. Three roles in DevPulse: dev (read own data), lead (read team data, manage tasks), admin (full access including user management and audit log). Enforced independently on frontend and backend.",
  },
  {
    term: "httpOnly",
    full: "HTTP-Only Cookie Flag",
    category: "Security",
    color: "#38bdf8",
    description:
      "Cookie attribute that prevents JavaScript from reading the cookie value, protecting against XSS token theft. DevPulse stores 7-day refresh tokens in httpOnly cookies set by FastAPI via the Set-Cookie response header.",
  },
  {
    term: "TTL",
    full: "Time To Live",
    category: "Security",
    color: "#38bdf8",
    description:
      "Expiry duration for tokens or cache entries. JWT access token TTL = 15 minutes (short, reduces exposure on theft). Refresh token TTL = 7 days (allows silent re-issue). Redis cache entries have configurable TTLs per key type.",
  },
  // Tech
  {
    term: "ORM",
    full: "Object-Relational Mapper",
    category: "Tech",
    color: "#34d399",
    description:
      "Library that maps Python classes to database tables, eliminating raw SQL. DevPulse uses SQLAlchemy 2 with typed declarative models. Alembic handles schema versioning (create, alter, rollback migrations).",
  },
  {
    term: "HMR",
    full: "Hot Module Replacement",
    category: "Tech",
    color: "#38bdf8",
    description:
      "Vite's development feature that replaces changed modules in the browser instantly without a full page reload, preserving component state. DevPulse achieves <100ms HMR latency during development.",
  },
  {
    term: "LLM",
    full: "Large Language Model",
    category: "Tech",
    color: "#fbbf24",
    description:
      "AI model trained on large text datasets capable of generating and analysing text. DevPulse runs Llama 3 or Phi-3 locally via Ollama at http://ollama:11434. Used for task complexity scoring, SP suggestions, and risk flag extraction.",
  },
  {
    term: "JSONB",
    full: "JSON Binary (PostgreSQL column type)",
    category: "Tech",
    color: "#a78bfa",
    description:
      "PostgreSQL column type that stores JSON in a decomposed binary format, enabling fast indexing and querying of nested fields. Used in DevPulse for audit_logs.details, developer_profiles.profile_history, and task ai_* result fields.",
  },
  {
    term: "pub/sub",
    full: "Publish / Subscribe",
    category: "Tech",
    color: "#f472b6",
    description:
      "Messaging pattern where publishers send messages to a named channel and all subscribers receive them. DevPulse's Celery worker publishes to a Redis channel; the FastAPI WebSocket manager subscribes and forwards events to connected browsers.",
  },
  {
    term: "WSS",
    full: "WebSocket Secure",
    category: "Tech",
    color: "#94a3b8",
    description:
      "TLS-encrypted WebSocket protocol (wss://). DevPulse uses /ws/metrics for real-time dashboard updates. The frontend auto-reconnects with exponential backoff on disconnect. Dashboard shows a pulsing green indicator when the socket is healthy.",
  },
  {
    term: "OLTP",
    full: "Online Transaction Processing",
    category: "Tech",
    color: "#a78bfa",
    description:
      "Database workload pattern characterised by many short, concurrent read/write transactions. PostgreSQL is DevPulse's OLTP store — optimised for fast individual record inserts/updates rather than large analytical aggregations.",
  },
];

const CATEGORY_COLORS: Record<string, string> = {
  Metrics:    "#f87171",
  Frameworks: "#38bdf8",
  TPE:        "#a78bfa",
  Security:   "#34d399",
  Tech:       "#94a3b8",
};

// ─── Animation variants ───────────────────────────────────────────────────────

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.55, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] },
  }),
};

const stagger = { visible: { transition: { staggerChildren: 0.08 } } };

function useScrollReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  return { ref, isInView };
}

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const { ref, isInView } = useScrollReveal();
  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={stagger}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Splash screen ────────────────────────────────────────────────────────────

function SplashScreen({ onDismiss }: { onDismiss: () => void }) {
  useEffect(() => {
    const handler = () => onDismiss();
    window.addEventListener("scroll", handler, { once: true });
    // Auto-dismiss fallback after 3 s so users who don't scroll still see the page
    const t = setTimeout(() => onDismiss(), 3000);
    return () => {
      window.removeEventListener("scroll", handler);
      clearTimeout(t);
    };
  }, [onDismiss]);

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden"
      style={{ background: "#020617" }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(circle at 50% 50%, rgba(56,189,248,0.06) 0%, transparent 70%)" }}
      />

      {/* Pulsing rings */}
      {[100, 180, 270, 380].map((size, i) => (
        <motion.div
          key={size}
          className="absolute rounded-full pointer-events-none"
          style={{ width: size, height: size, border: "1px solid rgba(56,189,248,0.15)" }}
          animate={{ scale: [1, 1.35, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2.8, delay: i * 0.45, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}

      {/* Logo */}
      <motion.div
        className="relative z-10 flex items-center justify-center w-24 h-24 rounded-3xl"
        style={{ background: "linear-gradient(135deg, #0284c7, #7c3aed)", boxShadow: "0 0 60px rgba(56,189,248,0.3)" }}
        initial={{ scale: 0, rotate: -90, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ duration: 0.9, type: "spring", stiffness: 160, damping: 16 }}
      >
        <Zap className="w-12 h-12 text-white" />
        <motion.div
          className="absolute inset-0 rounded-3xl"
          style={{ border: "2px solid rgba(56,189,248,0.6)" }}
          animate={{ scale: [1, 1.25, 1], opacity: [0.7, 0, 0.7] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        />
      </motion.div>

      {/* Wordmark */}
      <motion.div
        className="relative z-10 mt-8 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="text-4xl font-black tracking-tighter text-white">
          Dev<span className="text-sky-400">Pulse</span>
        </p>
        <p className="text-sm text-slate-500 mt-2 tracking-[0.3em] uppercase font-mono">
          Architecture Overview
        </p>
      </motion.div>

      {/* Status line */}
      <motion.div
        className="relative z-10 mt-6 flex items-center gap-2 px-4 py-1.5 rounded-full border border-sky-500/20 bg-sky-500/5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9, duration: 0.5 }}
      >
        <motion.span
          className="w-1.5 h-1.5 rounded-full bg-sky-400"
          animate={{ opacity: [1, 0.3, 1] }}
          transition={{ duration: 1.2, repeat: Infinity }}
        />
        <span className="text-[11px] font-mono text-sky-400">Loading system topology…</span>
      </motion.div>

      {/* Scroll cue */}
      <motion.div
        className="absolute bottom-12 flex flex-col items-center gap-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.5 }}
      >
        <motion.span
          className="text-[10px] tracking-[0.25em] uppercase text-slate-600 font-mono"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          scroll to explore
        </motion.span>
        <motion.div
          className="w-px h-10 bg-gradient-to-b from-slate-500 to-transparent"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </motion.div>
  );
}

// ─── Particle background ──────────────────────────────────────────────────────

function Particles() {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 1,
    duration: Math.random() * 12 + 8,
    delay: Math.random() * 5,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-sky-400/20"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
          animate={{ y: [0, -60, 0], opacity: [0.2, 0.6, 0.2] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
    </div>
  );
}

// ─── Architecture diagram (improved) ─────────────────────────────────────────

const LAYER_LABELS: { label: string; y: number; color: string }[] = [
  { label: "Client",   y: 7,  color: "#38bdf8" },
  { label: "Gateway",  y: 24, color: "#94a3b8" },
  { label: "Services", y: 45, color: "#34d399" },
  { label: "Cache",    y: 65, color: "#f472b6" },
  { label: "Storage",  y: 86, color: "#a78bfa" },
];

function AnimatedDot({
  ax, ay, bx, by, color, delay,
}: {
  ax: number; ay: number; bx: number; by: number;
  color: string; delay: number;
}) {
  return (
    <motion.circle
      r={1.4}
      fill={color}
      initial={{ cx: ax, cy: ay, opacity: 0 }}
      animate={{
        cx: [ax, bx],
        cy: [ay, by],
        opacity: [0, 0.9, 0.9, 0],
      }}
      transition={{
        duration: 1.8,
        delay,
        repeat: Infinity,
        repeatDelay: 1.5,
        ease: "easeInOut",
        times: [0, 0.12, 0.88, 1],
      }}
    />
  );
}

function ArchDiagram() {
  const { ref, isInView } = useScrollReveal();
  const [hovered, setHovered] = useState<string | null>(null);

  const nodeMap = Object.fromEntries(ARCH_NODES.map((n) => [n.id, n]));
  const hoveredNode = hovered ? nodeMap[hovered] : null;

  return (
    <div ref={ref} className="relative w-full select-none" style={{ height: 560 }}>

      {/* Layer labels — far left */}
      {LAYER_LABELS.map((l) => (
        <div
          key={l.label}
          className="absolute left-0 flex items-center gap-1.5"
          style={{ top: `${l.y}%`, transform: "translateY(-50%)" }}
        >
          <div className="w-1 h-4 rounded-full" style={{ backgroundColor: l.color, opacity: 0.5 }} />
          <span className="text-[9px] font-mono uppercase tracking-widest" style={{ color: l.color, opacity: 0.6 }}>
            {l.label}
          </span>
        </div>
      ))}

      {/* SVG: edges + animated dots */}
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
        <defs>
          <marker id="arrowBlue" markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto">
            <path d="M0,0 L0,4 L4,2 z" fill="rgba(56,189,248,0.6)" />
          </marker>
          <marker id="arrowGray" markerWidth="4" markerHeight="4" refX="3" refY="2" orient="auto">
            <path d="M0,0 L0,4 L4,2 z" fill="rgba(148,163,184,0.4)" />
          </marker>
        </defs>

        {/* Horizontal layer separators */}
        {[16, 34, 55, 75].map((y) => (
          <line key={y} x1="8%" y1={`${y}%`} x2="92%" y2={`${y}%`}
            stroke="rgba(148,163,184,0.06)" strokeWidth={0.3} strokeDasharray="1 2" />
        ))}

        {/* Edges */}
        {ARCH_EDGES.map((e, i) => {
          const a = nodeMap[e.from];
          const b = nodeMap[e.to];
          if (!a || !b) return null;
          const isActive = hovered === e.from || hovered === e.to;
          return (
            <g key={i}>
              <motion.line
                x1={`${a.x}%`} y1={`${a.y}%`}
                x2={`${b.x}%`} y2={`${b.y}%`}
                stroke={isActive ? e.color : "rgba(148,163,184,0.2)"}
                strokeWidth={isActive ? 0.6 : 0.25}
                strokeDasharray="2 2"
                markerEnd={isActive ? "url(#arrowBlue)" : "url(#arrowGray)"}
                initial={{ opacity: 0 }}
                animate={isInView ? { opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 0.8, delay: i * 0.1 + 0.4 }}
                style={{ transition: "stroke 0.3s, stroke-width 0.3s" }}
              />
              {/* Edge label on active */}
              {isActive && (
                <motion.text
                  x={`${(a.x + b.x) / 2}%`}
                  y={`${(a.y + b.y) / 2}%`}
                  fill={e.color}
                  fontSize={2.8}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="font-mono pointer-events-none"
                  style={{ paintOrder: "stroke", stroke: "rgba(2,6,23,0.9)", strokeWidth: 1 }}
                >
                  {e.label}
                </motion.text>
              )}
              {/* Animated data packets — 2 staggered dots per edge */}
              {isInView && [0, 1].map((j) => (
                <AnimatedDot
                  key={j}
                  ax={a.x} ay={a.y} bx={b.x} by={b.y}
                  color={e.color}
                  delay={i * 0.3 + j * 0.9 + 0.6}
                />
              ))}
            </g>
          );
        })}
      </svg>

      {/* Nodes */}
      {ARCH_NODES.map((node, i) => {
        const Icon = node.icon;
        const isActive = hovered === node.id;
        return (
          <motion.div
            key={node.id}
            className="absolute flex flex-col items-center cursor-pointer"
            style={{ left: `${node.x}%`, top: `${node.y}%`, transform: "translate(-50%, -50%)" }}
            initial={{ scale: 0, opacity: 0 }}
            animate={isInView ? { scale: 1, opacity: 1 } : {}}
            transition={{ duration: 0.5, delay: i * 0.1 + 0.2, type: "spring", stiffness: 200 }}
            onMouseEnter={() => setHovered(node.id)}
            onMouseLeave={() => setHovered(null)}
          >
            <motion.div
              className="relative flex items-center justify-center w-14 h-14 rounded-2xl border z-10"
              style={{
                backgroundColor: isActive ? `${node.color}22` : "rgba(15,23,42,0.85)",
                borderColor: isActive ? node.color : "rgba(148,163,184,0.18)",
                boxShadow: isActive ? `0 0 28px ${node.color}55` : "none",
              }}
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3 + i * 0.4, repeat: Infinity, ease: "easeInOut", delay: i * 0.3 }}
            >
              <Icon style={{ color: node.color, width: 22, height: 22 }} />
              {isActive && (
                <motion.div
                  className="absolute inset-0 rounded-2xl"
                  style={{ boxShadow: `0 0 0 2px ${node.color}`, opacity: 0.6 }}
                  animate={{ scale: [1, 1.2, 1], opacity: [0.6, 0, 0.6] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              )}
            </motion.div>
            <div className="mt-1.5 text-center pointer-events-none">
              <p className="text-[11px] font-semibold text-slate-200 leading-tight">{node.label}</p>
              <p className="text-[9px] text-slate-500 leading-tight">{node.sub}</p>
            </div>
          </motion.div>
        );
      })}

      {/* Hover detail panel */}
      <AnimatePresence>
        {hoveredNode && (
          <motion.div
            key={hoveredNode.id}
            className="absolute z-20 pointer-events-none"
            style={{
              left: hoveredNode.x > 60 ? "auto" : `calc(${hoveredNode.x}% + 52px)`,
              right: hoveredNode.x > 60 ? `calc(${100 - hoveredNode.x}% + 52px)` : "auto",
              top: `${hoveredNode.y}%`,
              transform: "translateY(-50%)",
              maxWidth: 200,
            }}
            initial={{ opacity: 0, x: hoveredNode.x > 60 ? 8 : -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: hoveredNode.x > 60 ? 8 : -8 }}
            transition={{ duration: 0.2 }}
          >
            <div
              className="rounded-xl border p-3 text-left"
              style={{
                backgroundColor: "rgba(8,15,30,0.96)",
                borderColor: hoveredNode.color,
                boxShadow: `0 0 20px ${hoveredNode.color}22`,
              }}
            >
              <p className="text-[10px] font-bold mb-2" style={{ color: hoveredNode.color }}>
                {hoveredNode.label}
              </p>
              <ul className="space-y-1">
                {hoveredNode.details.map((d, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <div className="w-1 h-1 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: hoveredNode.color }} />
                    <span className="text-[9px] text-slate-400 leading-relaxed">{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Tech stack card ──────────────────────────────────────────────────────────

function TechCard({ item, color, delay }: { item: { name: string; detail: string }; color: string; delay: number }) {
  const [hov, setHov] = useState(false);
  return (
    <motion.div
      variants={fadeUp}
      custom={delay}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      className="relative p-3 rounded-xl border cursor-default overflow-hidden transition-colors duration-200"
      style={{
        borderColor: hov ? color : "rgba(148,163,184,0.12)",
        backgroundColor: hov ? `${color}0d` : "rgba(15,23,42,0.6)",
      }}
    >
      <div className="flex items-start gap-2">
        <div className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ backgroundColor: color }} />
        <div>
          <p className="text-sm font-semibold text-slate-200">{item.name}</p>
          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{item.detail}</p>
        </div>
      </div>
      {hov && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ background: `radial-gradient(circle at 20% 50%, ${color}10, transparent 70%)` }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        />
      )}
    </motion.div>
  );
}

// ─── Module card (fixed: independent expand per column) ───────────────────────

function ModuleCard({ mod, index }: { mod: typeof MODULES[0]; index: number }) {
  const [open, setOpen] = useState(false);
  const Icon = mod.icon;
  return (
    <motion.div
      variants={fadeUp}
      custom={index * 0.5}
      onClick={() => setOpen((o) => !o)}
      className="rounded-2xl border cursor-pointer overflow-hidden transition-all duration-300"
      style={{
        borderColor: open ? mod.border : "rgba(148,163,184,0.1)",
        backgroundColor: open ? mod.bg : "rgba(15,23,42,0.5)",
      }}
    >
      <div className="flex items-center gap-3 p-4">
        <div
          className="flex items-center justify-center w-9 h-9 rounded-xl flex-shrink-0"
          style={{ backgroundColor: `${mod.color}1a`, border: `1px solid ${mod.border}` }}
        >
          <Icon style={{ width: 16, height: 16, color: mod.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-200">{mod.title}</p>
          <p className="text-xs text-slate-500">{mod.points.length} implementation details</p>
        </div>
        <motion.div animate={{ rotate: open ? 90 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronRight className="w-4 h-4 text-slate-500" />
        </motion.div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-2 border-t" style={{ borderColor: mod.border }}>
              {mod.points.map((pt, i) => (
                <motion.div
                  key={i}
                  initial={{ x: -8, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-start gap-2 pt-2"
                >
                  <div className="w-1 h-1 rounded-full mt-2 flex-shrink-0" style={{ backgroundColor: mod.color }} />
                  <p className="text-xs text-slate-400 leading-relaxed">{pt}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Scrolling ticker ─────────────────────────────────────────────────────────

const TICKER_ITEMS = [
  "FastAPI · SQLAlchemy · Alembic · Pydantic v2",
  "React 18 · TypeScript · Vite · TailwindCSS",
  "JWT + httpOnly Cookies · Silent Refresh · RBAC",
  "Trait Profiling Engine · Archetype Classification",
  "BRI · SPACE Framework · DORA Metrics",
  "Ollama · Local LLM · On-premise AI",
  "WebSocket · Redis pub/sub · Celery",
  "PostgreSQL · JSONB · Alembic Migrations",
];

function Ticker() {
  const doubled = [...TICKER_ITEMS, ...TICKER_ITEMS];
  return (
    <div className="relative overflow-hidden py-3 border-y border-slate-800/60 my-16">
      <div className="absolute inset-y-0 left-0 w-16 z-10" style={{ background: "linear-gradient(to right, #020617, transparent)" }} />
      <div className="absolute inset-y-0 right-0 w-16 z-10" style={{ background: "linear-gradient(to left, #020617, transparent)" }} />
      <motion.div
        className="flex gap-10 whitespace-nowrap"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
      >
        {doubled.map((item, i) => (
          <span key={i} className="text-xs font-mono text-slate-500 flex items-center gap-3">
            <span className="w-1 h-1 rounded-full bg-sky-500/60 inline-block" />
            {item}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

// ─── Integrations section ─────────────────────────────────────────────────────

function IntegrationCard({ integration }: { integration: typeof INTEGRATIONS[0] }) {
  const [activeStep, setActiveStep]   = useState<number | null>(null);
  const [activeInput, setActiveInput] = useState<number | null>(null);
  const [tab, setTab] = useState<"inputs" | "data" | "flow">("inputs");
  const Icon = integration.icon;
  const isLive = integration.status === "Live";

  const statusStyle = isLive
    ? { color: "#34d399", borderColor: "rgba(52,211,153,0.35)", backgroundColor: "rgba(52,211,153,0.08)" }
    : { color: "#fbbf24", borderColor: "rgba(251,191,36,0.3)",  backgroundColor: "rgba(251,191,36,0.08)" };

  return (
    <motion.div
      variants={fadeUp}
      className="rounded-3xl border overflow-hidden"
      style={{ borderColor: "rgba(148,163,184,0.12)", backgroundColor: "rgba(15,23,42,0.6)" }}
      whileHover={{ borderColor: `${integration.accentColor}40`, transition: { duration: 0.25 } }}
    >
      {/* Header */}
      <div
        className="px-6 py-5 border-b"
        style={{ borderColor: "rgba(148,163,184,0.08)", background: `linear-gradient(135deg, ${integration.accentColor}08, transparent)` }}
      >
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex items-center justify-center w-11 h-11 rounded-2xl border"
              style={{ backgroundColor: `${integration.accentColor}15`, borderColor: `${integration.accentColor}30` }}
            >
              <Icon style={{ width: 22, height: 22, color: integration.accentColor }} />
            </div>
            <div>
              <p className="text-base font-bold text-slate-100">{integration.name}</p>
              <p className="text-xs text-slate-500">{integration.tagline}</p>
            </div>
          </div>
          <span className="text-[9px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full border" style={statusStyle}>
            {integration.status}
          </span>
        </div>

        {/* Animated connection visual */}
        <div className="flex items-center gap-3 py-3">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl border flex-shrink-0"
            style={{ borderColor: `${integration.accentColor}30`, backgroundColor: `${integration.accentColor}0d` }}>
            <Icon style={{ width: 14, height: 14, color: integration.accentColor }} />
            <span className="text-xs font-semibold text-slate-300">{integration.name}</span>
          </div>

          <div className="flex-1 relative h-6 flex items-center">
            <div className="w-full h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent" />
            {[0, 1, 2].map((i) => (
              <motion.div key={i} className="absolute w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: integration.accentColor }}
                animate={{ left: ["0%", "100%"], opacity: [0, 1, 1, 0] }}
                transition={{ duration: 1.8, delay: i * 0.6, repeat: Infinity, ease: "linear", times: [0, 0.1, 0.9, 1] }}
              />
            ))}
          </div>

          <div className="flex items-center gap-2 px-3 py-2 rounded-xl border flex-shrink-0 border-sky-500/30 bg-sky-500/08">
            <div className="w-4 h-4 rounded-md bg-gradient-to-br from-sky-600 to-violet-600 flex items-center justify-center flex-shrink-0">
              <Zap style={{ width: 10, height: 10, color: "white" }} />
            </div>
            <span className="text-xs font-semibold text-slate-300">DevPulse</span>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="p-6 space-y-5">
        {/* Description */}
        <p className="text-xs text-slate-400 leading-relaxed">{integration.description}</p>

        {/* Tab switcher */}
        <div className="flex gap-1 p-1 rounded-xl border border-slate-800/60 bg-slate-900/40 w-fit">
          {(["inputs", "data", "flow"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className="px-3 py-1 rounded-lg text-[11px] font-mono uppercase tracking-wide transition-all"
              style={tab === t
                ? { backgroundColor: `${integration.accentColor}20`, color: integration.accentColor }
                : { color: "#64748b" }}>
              {t === "inputs" ? "📥 Inputs" : t === "data" ? "⟶ Data map" : "⚡ Flow"}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          {tab === "inputs" && (
            <motion.div key="inputs" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
              className="space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-600 mb-3">Configuration fields</p>
              {(integration.inputs ?? []).map((inp, i) => (
                <div key={i}
                  className="rounded-xl border p-3 cursor-pointer transition-all duration-200"
                  style={{
                    borderColor: activeInput === i ? `${integration.accentColor}40` : "rgba(148,163,184,0.1)",
                    backgroundColor: activeInput === i ? `${integration.accentColor}08` : "rgba(15,23,42,0.4)",
                  }}
                  onMouseEnter={() => setActiveInput(i)}
                  onMouseLeave={() => setActiveInput(null)}>
                  <div className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5"
                      style={{ backgroundColor: `${integration.accentColor}20` }}>
                      <span className="text-[9px] font-bold" style={{ color: integration.accentColor }}>{i + 1}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-200">{inp.field}</p>
                      <p className="text-[11px] font-mono text-slate-500 mt-0.5 truncate">{inp.example}</p>
                      <AnimatePresence>
                        {activeInput === i && (
                          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                            className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">
                            💡 {inp.why}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {tab === "data" && (
            <motion.div key="data" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
              className="space-y-2">
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-600 mb-3">Field mapping</p>
              {integration.dataPoints.map((dp, i) => (
                <div key={i} className="flex items-center gap-3 py-1.5 border-b border-slate-800/40 last:border-0">
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: integration.accentColor }} />
                  <span className="text-xs font-mono text-slate-300 flex-1">{dp.label}</span>
                  <span className="text-[11px] text-slate-500 flex-shrink-0">{dp.maps}</span>
                </div>
              ))}
            </motion.div>
          )}

          {tab === "flow" && (
            <motion.div key="flow" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
              className="space-y-0">
              <p className="text-[10px] font-mono uppercase tracking-widest text-slate-600 mb-3">
                {isLive ? "Implementation flow" : "Planned flow"}
              </p>
              {integration.flow.map((step, i) => (
                <div key={i} className="flex items-start gap-2 cursor-pointer group"
                  onMouseEnter={() => setActiveStep(i)}
                  onMouseLeave={() => setActiveStep(null)}>
                  <div className="flex flex-col items-center">
                    <motion.div className="w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 text-[9px] font-bold transition-all duration-200"
                      style={{
                        borderColor: activeStep === i ? integration.accentColor : "rgba(148,163,184,0.15)",
                        backgroundColor: activeStep === i ? `${integration.accentColor}20` : "rgba(15,23,42,0.8)",
                        color: activeStep === i ? integration.accentColor : "#64748b",
                      }}>
                      {i + 1}
                    </motion.div>
                    {i < integration.flow.length - 1 && (
                      <div className="w-px flex-1 my-0.5" style={{ height: 14, backgroundColor: "rgba(148,163,184,0.08)" }} />
                    )}
                  </div>
                  <p className="text-[11px] pb-2.5 leading-relaxed transition-colors duration-200"
                    style={{ color: activeStep === i ? "rgb(226,232,240)" : "rgb(100,116,139)" }}>
                    {step}
                  </p>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

// ─── Cheat sheet section ──────────────────────────────────────────────────────

function CheatSheetSection() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const categories = Object.keys(CATEGORY_COLORS);

  const filtered = CHEAT_SHEET.filter((item) => {
    const q = query.toLowerCase();
    const matchesQuery =
      !q ||
      item.term.toLowerCase().includes(q) ||
      item.full.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    const matchesCategory = !activeCategory || item.category === activeCategory;
    return matchesQuery && matchesCategory;
  });

  return (
    <Section className="mb-24">
      <motion.div variants={fadeUp} className="text-center mb-10">
        <div className="inline-flex items-center gap-2 text-xs font-mono text-sky-400 uppercase tracking-widest mb-3">
          <div className="w-8 h-px bg-sky-400/40" /> Cheat Sheet <div className="w-8 h-px bg-sky-400/40" />
        </div>
        <h2 className="text-3xl font-bold text-white">Terminology &amp; Abbreviations</h2>
        <p className="text-slate-500 mt-2 text-sm">Every acronym and concept used in DevPulse, explained.</p>
      </motion.div>

      {/* Controls */}
      <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search terms, abbreviations, descriptions…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-700/60 bg-slate-900/60 text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-sky-500/50 transition-colors"
          />
        </div>
        {/* Category filters */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory(null)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
            style={{
              backgroundColor: !activeCategory ? "rgba(56,189,248,0.15)" : "rgba(15,23,42,0.6)",
              color: !activeCategory ? "#38bdf8" : "#64748b",
              border: `1px solid ${!activeCategory ? "rgba(56,189,248,0.3)" : "rgba(148,163,184,0.1)"}`,
            }}
          >
            All
          </button>
          {categories.map((cat) => {
            const col = CATEGORY_COLORS[cat];
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setActiveCategory(active ? null : cat)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150"
                style={{
                  backgroundColor: active ? `${col}20` : "rgba(15,23,42,0.6)",
                  color: active ? col : "#64748b",
                  border: `1px solid ${active ? `${col}40` : "rgba(148,163,184,0.1)"}`,
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Term count */}
      <motion.p variants={fadeUp} className="text-[11px] text-slate-600 mb-4 font-mono">
        {filtered.length} {filtered.length === 1 ? "term" : "terms"} found
      </motion.p>

      {/* Cards grid */}
      <AnimatePresence mode="popLayout">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((item) => {
            const catColor = CATEGORY_COLORS[item.category] ?? "#94a3b8";
            return (
              <motion.div
                key={item.term}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="p-4 rounded-2xl border group cursor-default overflow-hidden relative"
                style={{
                  borderColor: "rgba(148,163,184,0.1)",
                  backgroundColor: "rgba(15,23,42,0.65)",
                }}
                whileHover={{
                  borderColor: catColor,
                  backgroundColor: `${catColor}08`,
                  transition: { duration: 0.2 },
                }}
              >
                <div className="flex items-start justify-between mb-2">
                  <span
                    className="text-xl font-black font-mono tracking-tight"
                    style={{ color: catColor }}
                  >
                    {item.term}
                  </span>
                  <span
                    className="text-[9px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full flex-shrink-0 ml-2"
                    style={{ color: catColor, backgroundColor: `${catColor}15`, border: `1px solid ${catColor}25` }}
                  >
                    {item.category}
                  </span>
                </div>
                <p className="text-[10px] font-semibold text-slate-400 mb-2 leading-tight">{item.full}</p>
                <p className="text-[11px] text-slate-500 leading-relaxed">{item.description}</p>

                {/* Hover glow */}
                <div
                  className="absolute -top-8 -right-8 w-24 h-24 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ background: `radial-gradient(circle, ${catColor}20, transparent 70%)` }}
                />
              </motion.div>
            );
          })}
        </div>
      </AnimatePresence>

      {filtered.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <BookOpen className="w-8 h-8 text-slate-700 mx-auto mb-3" />
          <p className="text-slate-600 text-sm">No terms match your search.</p>
        </motion.div>
      )}
    </Section>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

function ArchitecturePage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  const [splashDone, setSplashDone] = useState(false);
  const dismissSplash = useCallback(() => setSplashDone(true), []);

  return (
    <div
      className="min-h-screen text-slate-200 overflow-x-hidden"
      style={{ background: "linear-gradient(to bottom, #020617 0%, #0a0f1e 40%, #020617 100%)" }}
    >
      {/* ── Splash screen ────────────────────────────────────────────── */}
      <AnimatePresence>
        {!splashDone && <SplashScreen onDismiss={dismissSplash} />}
      </AnimatePresence>

      {/* ── Nav bar ─────────────────────────────────────────────────── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4"
        style={{ background: "rgba(2,6,23,0.8)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(148,163,184,0.08)" }}>
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-gradient-to-br from-sky-600 to-sky-500">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-sm font-bold tracking-tight">Dev<span className="text-sky-400">Pulse</span></span>
          <span className="ml-2 px-1.5 py-0.5 text-[9px] font-mono uppercase tracking-widest text-sky-400 border border-sky-400/30 rounded bg-sky-400/5">
            Architecture
          </span>
        </div>
        <Link
          to="/login"
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white border border-slate-700 hover:border-sky-500/50 rounded-lg transition-all duration-200"
        >
          Open App <ArrowRight className="w-3 h-3" />
        </Link>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────────── */}
      <div ref={heroRef} className="relative flex flex-col items-center justify-center min-h-screen text-center px-6 overflow-hidden">
        <Particles />

        {/* Glow orbs */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(56,189,248,0.07) 0%, transparent 70%)" }} />
        <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] rounded-full pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(167,139,250,0.06) 0%, transparent 70%)" }} />

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="relative z-10 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-sky-500/20 bg-sky-500/5 text-xs text-sky-400 font-medium mb-6"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
            Technical Architecture · Demo Overview
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="text-5xl sm:text-7xl font-black tracking-tighter leading-[0.95] mb-6"
          >
            <span className="text-white">Dev</span>
            <span style={{ backgroundImage: "linear-gradient(135deg, #38bdf8, #818cf8, #a78bfa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Pulse
            </span>
            <br />
            <span className="text-slate-400 text-4xl sm:text-5xl font-light">Platform Architecture</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed mb-10"
          >
            An enterprise-grade developer intelligence platform built on a modern async stack.
            Real-time metrics, 9 AI features via on-premise Ollama, behavioural trait profiling,
            5 live integrations (GitHub · Jira · Webhooks · Slack · SIEM), and end-to-end observability.
          </motion.p>

          {/* Stat chips */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="flex flex-wrap items-center justify-center gap-3"
          >
            {[
              { label: "Microservices", value: "6" },
              { label: "API endpoints", value: "75+" },
              { label: "React pages", value: "18+" },
              { label: "DB tables", value: "11" },
              { label: "Alembic migrations", value: "6" },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center gap-2 px-4 py-2 rounded-full border border-slate-700/60 bg-slate-900/60 text-sm">
                <span className="font-bold text-white">{value}</span>
                <span className="text-slate-500">{label}</span>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          initial={{ opacity: 0 }}
          style={{ opacity: heroOpacity }}
        >
          <span className="text-[10px] tracking-widest uppercase text-slate-600">Scroll</span>
          <div className="w-px h-10 bg-gradient-to-b from-slate-500 to-transparent" />
        </motion.div>
      </div>

      {/* ── Main content ─────────────────────────────────────────────── */}
      <div className="max-w-6xl mx-auto px-6 pb-24">

        {/* ── Goals ──────────────────────────────────────────────────── */}
        <Section className="mb-20 mt-4">
          <motion.div variants={fadeUp} className="text-center mb-12">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-sky-400 uppercase tracking-widest mb-3">
              <div className="w-8 h-px bg-sky-400/40" /> Mission <div className="w-8 h-px bg-sky-400/40" />
            </div>
            <h2 className="text-4xl font-bold text-white mb-3">What DevPulse sets out to do</h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-sm leading-relaxed">
              Engineering intelligence for teams that care about sustainable performance — not surveillance.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: Telescope,
                color: "#38bdf8",
                title: "Give leaders real visibility",
                body: "Replace gut-feel sprint planning with actual velocity data, cycle-time trends, and burnout risk signals — presented in a single health score per developer and team.",
                tag: "Data-driven decisions",
              },
              {
                icon: HeartPulse,
                color: "#f472b6",
                title: "Surface burnout before it hits",
                body: "The Burnout Risk Index (BRI) combines after-hours commits, context switches, and task age into an early-warning metric that gives managers time to act.",
                tag: "Wellbeing",
              },
              {
                icon: Brain,
                color: "#a78bfa",
                title: "Match people to the right work",
                body: "The Trait Profiling Engine classifies each developer's working style — Marathoner, Sprinter, Metronome, or Catalyst — and surfaces AI-powered task-match hints for leads.",
                tag: "Work DNA",
              },
              {
                icon: Lightbulb,
                color: "#fbbf24",
                title: "AI that stays on-premise",
                body: "Ollama runs the LLM locally inside the Docker cluster. Task complexity scoring, story-point suggestions, and risk flag extraction never send your code to an external server.",
                tag: "Privacy-first AI",
              },
              {
                icon: Fingerprint,
                color: "#34d399",
                title: "Enterprise-ready from day one",
                body: "Workspace multi-tenancy, role-based access control, httpOnly refresh tokens, an immutable audit log, and rate-limited APIs — all built in, not bolted on.",
                tag: "Security & Compliance",
              },
              {
                icon: TrendingUp,
                color: "#fb923c",
                title: "Make developer growth visible",
                body: "XP, levels, badges, and the career-arc chart show how a developer's trait profile evolves over months — turning abstract seniority into a concrete, encouraging story.",
                tag: "Growth tracking",
              },
            ].map((goal, i) => {
              const Icon = goal.icon;
              return (
                <motion.div
                  key={goal.title}
                  variants={fadeUp}
                  custom={i * 0.4}
                  className="group relative rounded-2xl border p-5 overflow-hidden cursor-default"
                  style={{
                    borderColor: "rgba(148,163,184,0.1)",
                    backgroundColor: "rgba(15,23,42,0.6)",
                  }}
                  whileHover={{
                    borderColor: goal.color,
                    backgroundColor: `${goal.color}08`,
                    transition: { duration: 0.25 },
                  }}
                >
                  <div
                    className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{ background: `radial-gradient(circle, ${goal.color}18, transparent 70%)` }}
                  />

                  <div
                    className="inline-flex items-center justify-center w-10 h-10 rounded-xl mb-4"
                    style={{ backgroundColor: `${goal.color}1a`, border: `1px solid ${goal.color}30` }}
                  >
                    <Icon style={{ width: 18, height: 18, color: goal.color }} />
                  </div>

                  <span
                    className="inline-block text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded-full mb-3"
                    style={{ color: goal.color, backgroundColor: `${goal.color}14`, border: `1px solid ${goal.color}25` }}
                  >
                    {goal.tag}
                  </span>

                  <h3 className="text-sm font-bold text-slate-100 mb-2 leading-tight">{goal.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{goal.body}</p>
                </motion.div>
              );
            })}
          </div>
        </Section>

        <Ticker />

        {/* ── Problems solved ─────────────────────────────────────────── */}
        <Section className="mb-24">
          <motion.div variants={fadeUp} className="text-center mb-12">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-rose-400 uppercase tracking-widest mb-3">
              <div className="w-8 h-px bg-rose-400/40" /> Pain points <div className="w-8 h-px bg-rose-400/40" />
            </div>
            <h2 className="text-4xl font-bold text-white mb-3">Problems DevPulse solves</h2>
            <p className="text-slate-400 max-w-2xl mx-auto text-sm leading-relaxed">
              Every feature maps directly to a real frustration felt by engineers, leads, and engineering managers.
            </p>
          </motion.div>

          <div className="space-y-3">
            {[
              {
                pain: "\"I have no idea who to assign this task to.\"",
                icon: UserX,
                painColor: "#f87171",
                solution: "The Trait Profiling Engine (TPE) computes Stamina, Consistency, and Burstiness coefficients for every developer. The Team Composition view surfaces an AI task-match hint showing which archetype fits the task — e.g. 'This architecture task needs a Marathoner; Dev_Max has Sc = 0.92.'",
                solvedBy: ["TPE archetypes", "Team Composition page", "Task-to-dev matching guide"],
                solutionColor: "#34d399",
              },
              {
                pain: "\"We only notice burnout after someone quits.\"",
                icon: HeartPulse,
                painColor: "#f87171",
                solution: "The Burnout Risk Index (BRI) aggregates after-hours work, context switches, and task age into a 0–∞ score. Anything above 2.0 is flagged red in the dashboard. Managers see BRI trends before a developer reaches a breaking point.",
                solvedBy: ["BRI formula", "Developer health score", "BriMeter component"],
                solutionColor: "#34d399",
              },
              {
                pain: "\"Sprint velocity is completely unpredictable.\"",
                icon: BarChart2,
                painColor: "#f87171",
                solution: "The Consistency Index (Ci = 1 − σ/μ) tracks week-over-week delivery variance. Metronome-archetype developers have Ci ≥ 0.70 and should anchor sprint commitments. Leads can see at a glance which members are reliable critical-path contributors.",
                solvedBy: ["Consistency Index (Ci)", "Metronome archetype", "Team radar chart"],
                solutionColor: "#34d399",
              },
              {
                pain: "\"Our AI tools send code and tickets to OpenAI / external APIs.\"",
                icon: ShieldOff,
                painColor: "#f87171",
                solution: "Ollama runs entirely inside the Docker cluster. The Celery worker calls http://ollama:11434 — traffic never leaves your network. Task complexity scoring, story-point suggestions, and risk flag extraction are fully on-premise.",
                solvedBy: ["Ollama local LLM", "Celery async worker", "No external API calls"],
                solutionColor: "#34d399",
              },
              {
                pain: "\"We can't prove compliance — there's no audit trail.\"",
                icon: EyeOff,
                painColor: "#f87171",
                solution: "Every sensitive action (login, logout, export, role change, user creation) is appended to an immutable audit_logs table with actor ID, IP address, user-agent, and a JSONB details field. The Audit Log page lets compliance officers filter and search the trail.",
                solvedBy: ["Immutable audit_logs table", "Audit Log UI", "JSONB details field"],
                solutionColor: "#34d399",
              },
              {
                pain: "\"We can't see individual developer growth over time.\"",
                icon: TrendingUp,
                painColor: "#f87171",
                solution: "The Career Arc chart plots Sc, Ci, and Bs month-over-month from the profile_history JSONB array. XP and level progress turn story-point delivery into a visible, encouraging growth narrative. Badges reinforce milestone achievements.",
                solvedBy: ["Career Arc chart", "XP & Level system", "Badge awards", "profile_history JSONB"],
                solutionColor: "#34d399",
              },
              {
                pain: "\"Estimation always turns into a 30-minute argument.\"",
                icon: Clock,
                painColor: "#f87171",
                solution: "The AI task analyser scores complexity 0–100 and suggests story points before the team even opens the ticket. Risk flags and recommendations are attached to the task card, giving the meeting a starting point instead of a blank slate.",
                solvedBy: ["AI complexity score", "Story-point suggestion", "Risk flag extraction"],
                solutionColor: "#34d399",
              },
              {
                pain: "\"We don't have the budget for another SaaS per-seat tool.\"",
                icon: GitMerge,
                painColor: "#f87171",
                solution: "DevPulse is fully self-hosted via Docker Compose. One docker compose up -d spins up all six services — database, cache, backend, worker, frontend, and AI model. No per-seat licensing, no vendor lock-in, no data leaving your infrastructure.",
                solvedBy: ["Docker Compose (6 services)", "Self-hosted", "Open architecture"],
                solutionColor: "#34d399",
              },
            ].map((item, i) => {
              const PainIcon = item.icon;
              return (
                <motion.div
                  key={i}
                  variants={fadeUp}
                  custom={i * 0.25}
                  className="grid grid-cols-1 lg:grid-cols-2 gap-0 rounded-2xl border border-slate-800/50 overflow-hidden"
                  style={{ backgroundColor: "rgba(15,23,42,0.55)" }}
                  whileHover={{ borderColor: "rgba(148,163,184,0.2)", transition: { duration: 0.2 } }}
                >
                  <div
                    className="flex items-start gap-4 p-5 border-b lg:border-b-0 lg:border-r"
                    style={{ borderColor: "rgba(148,163,184,0.08)", backgroundColor: "rgba(248,113,113,0.03)" }}
                  >
                    <div
                      className="flex items-center justify-center w-9 h-9 rounded-xl flex-shrink-0 mt-0.5"
                      style={{ backgroundColor: "rgba(248,113,113,0.12)", border: "1px solid rgba(248,113,113,0.2)" }}
                    >
                      <PainIcon className="w-4 h-4" style={{ color: item.painColor }} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[9px] font-mono uppercase tracking-widest text-red-400/60 border border-red-400/20 px-1.5 py-0.5 rounded">
                          Pain point
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-slate-300 leading-snug italic">{item.pain}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 p-5" style={{ backgroundColor: "rgba(52,211,153,0.02)" }}>
                    <div
                      className="flex items-center justify-center w-9 h-9 rounded-xl flex-shrink-0 mt-0.5"
                      style={{ backgroundColor: "rgba(52,211,153,0.12)", border: "1px solid rgba(52,211,153,0.2)" }}
                    >
                      <CheckCircle2 className="w-4 h-4" style={{ color: item.solutionColor }} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[9px] font-mono uppercase tracking-widest text-emerald-400/60 border border-emerald-400/20 px-1.5 py-0.5 rounded">
                          DevPulse solution
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed mb-3">{item.solution}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.solvedBy.map((tag) => (
                          <span
                            key={tag}
                            className="text-[10px] font-mono px-2 py-0.5 rounded-full"
                            style={{
                              color: item.solutionColor,
                              backgroundColor: "rgba(52,211,153,0.08)",
                              border: "1px solid rgba(52,211,153,0.15)",
                            }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </Section>

        {/* ── System Architecture Diagram ───────────────────────────── */}
        <Section className="mb-24">
          <motion.div variants={fadeUp} className="text-center mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-sky-400 uppercase tracking-widest mb-3">
              <div className="w-8 h-px bg-sky-400/40" /> System Design <div className="w-8 h-px bg-sky-400/40" />
            </div>
            <h2 className="text-3xl font-bold text-white">Infrastructure Topology</h2>
            <p className="text-slate-500 mt-2 text-sm">Hover a node to inspect its role and see data flows animate</p>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="rounded-3xl border border-slate-800/60 overflow-hidden"
            style={{ background: "linear-gradient(135deg, rgba(15,23,42,0.9), rgba(2,6,23,0.95))" }}
          >
            <div className="p-6 border-b border-slate-800/60">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500/60" />
                  <div className="w-3 h-3 rounded-full bg-yellow-500/60" />
                  <div className="w-3 h-3 rounded-full bg-green-500/60" />
                  <span className="ml-3 text-xs font-mono text-slate-600">docker-compose.yml · 6 services</span>
                </div>
                {/* Protocol legend */}
                <div className="hidden sm:flex items-center gap-4">
                  {[
                    { label: "HTTP/S", color: "#34d399" },
                    { label: "WebSocket", color: "#94a3b8" },
                    { label: "TCP", color: "#f472b6" },
                    { label: "Inference", color: "#fbbf24" },
                  ].map((p) => (
                    <div key={p.label} className="flex items-center gap-1.5">
                      <div className="w-4 h-px" style={{ backgroundColor: p.color, opacity: 0.6 }} />
                      <span className="text-[9px] font-mono text-slate-600">{p.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="px-6 pb-6 pt-2">
              <ArchDiagram />
            </div>
          </motion.div>
        </Section>

        {/* ── Tech Stack ────────────────────────────────────────────── */}
        <Section className="mb-24">
          <motion.div variants={fadeUp} className="text-center mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-400 uppercase tracking-widest mb-3">
              <div className="w-8 h-px bg-emerald-400/40" /> Technology <div className="w-8 h-px bg-emerald-400/40" />
            </div>
            <h2 className="text-3xl font-bold text-white">Tech Stack</h2>
            <p className="text-slate-500 mt-2 text-sm">Hover a card to inspect the design decision</p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {TECH_STACK.map((group, gi) => (
              <motion.div key={group.category} variants={fadeUp} custom={gi}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: group.color }} />
                  <h3 className="text-xs font-mono uppercase tracking-widest" style={{ color: group.color }}>{group.category}</h3>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {group.items.map((item, ii) => (
                    <TechCard key={item.name} item={item} color={group.color} delay={ii} />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* ── Modules ───────────────────────────────────────────────── */}
        <Section className="mb-24">
          <motion.div variants={fadeUp} className="text-center mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-purple-400 uppercase tracking-widest mb-3">
              <div className="w-8 h-px bg-purple-400/40" /> Modules <div className="w-8 h-px bg-purple-400/40" />
            </div>
            <h2 className="text-3xl font-bold text-white">Feature Modules</h2>
            <p className="text-slate-500 mt-2 text-sm">Click any card to expand implementation details</p>
          </motion.div>

          {/* items-start prevents neighbour cards from stretching when one expands */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
            {MODULES.map((mod, i) => (
              <ModuleCard key={mod.id} mod={mod} index={i} />
            ))}
          </div>
        </Section>

        {/* ── Data flow ─────────────────────────────────────────────── */}
        <Section className="mb-24">
          <motion.div variants={fadeUp} className="text-center mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-amber-400 uppercase tracking-widest mb-3">
              <div className="w-8 h-px bg-amber-400/40" /> Flow <div className="w-8 h-px bg-amber-400/40" />
            </div>
            <h2 className="text-3xl font-bold text-white">Key Data Flows</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                title: "Auth Flow",
                color: "#38bdf8",
                steps: [
                  "POST /v1/auth/login → FastAPI",
                  "Validate credentials + bcrypt",
                  "Issue JWT (15 min) in body",
                  "Set httpOnly refresh cookie (7 day)",
                  "Browser stores JWT in sessionStorage",
                  "401 → interceptor calls /auth/refresh",
                  "New JWT issued via httpOnly cookie",
                  "Original request retried silently",
                ],
              },
              {
                title: "TPE Computation",
                color: "#f472b6",
                steps: [
                  "GET /v1/profiles/me or /developer/:id",
                  "ProfilerService.compute_profile()",
                  "Query tasks from last 90 days",
                  "Compute Sc (stamina coefficient)",
                  "Compute Ci (consistency index)",
                  "Compute Bs (burstiness score)",
                  "Classify archetype (4-way decision)",
                  "Upsert DeveloperProfile row",
                ],
              },
              {
                title: "AI Intelligence",
                color: "#fbbf24",
                steps: [
                  "9 AI endpoints under /v1/ai/*",
                  "analyze-task · improve-task · match-developer",
                  "profile-narrative · burnout-narrative",
                  "sprint-summary · retrospective",
                  "anomalies · audit-summary",
                  "FastAPI calls ai_service.py helpers",
                  "ai_service calls Ollama at :11434",
                  "Graceful fallback if Ollama offline",
                ],
              },
              {
                title: "GitHub Sync",
                color: "#a78bfa",
                steps: [
                  "POST /v1/integrations/github/{id}/sync",
                  "GitHubClient paginates /repos/.../pulls",
                  "PRs mapped to Task rows ([GH#N] prefix)",
                  "cycle_time_hours = merged_at − created_at",
                  "story_points estimated from PR line diff",
                  "Commit history scanned for after-hours",
                  "Authors matched by email → DevPulse user",
                  "POST .../events receives live push/PR webhooks",
                ],
              },
            ].map((flow, fi) => (
              <motion.div
                key={flow.title}
                variants={fadeUp}
                custom={fi}
                className="rounded-2xl border border-slate-800/60 overflow-hidden"
                style={{ backgroundColor: "rgba(15,23,42,0.6)" }}
              >
                <div className="px-4 py-3 border-b border-slate-800/60 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: flow.color }} />
                  <p className="text-sm font-semibold text-slate-200">{flow.title}</p>
                </div>
                <div className="p-4 space-y-0">
                  {flow.steps.map((step, si) => (
                    <motion.div
                      key={si}
                      className="flex items-start gap-2"
                      initial={{ opacity: 0, x: -8 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      transition={{ delay: si * 0.05 + fi * 0.1 }}
                      viewport={{ once: true }}
                    >
                      <div className="flex flex-col items-center" style={{ paddingTop: "6px" }}>
                        <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: flow.color }} />
                        {si < flow.steps.length - 1 && (
                          <div className="w-px flex-1 my-0.5" style={{ height: 14, backgroundColor: `${flow.color}25` }} />
                        )}
                      </div>
                      <p className="text-xs text-slate-400 pb-2 leading-relaxed font-mono">{step}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* ── Integrations ──────────────────────────────────────────── */}
        <Section className="mb-24">
          <motion.div variants={fadeUp} className="text-center mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-violet-400 uppercase tracking-widest mb-3">
              <div className="w-8 h-px bg-violet-400/40" /> Integrations <div className="w-8 h-px bg-violet-400/40" />
            </div>
            <h2 className="text-3xl font-bold text-white">Ecosystem Connections</h2>
            <p className="text-slate-500 mt-2 text-sm max-w-2xl mx-auto">
              <span className="text-green-400 font-medium">5 integrations are live</span> and configurable from the
              Integrations page today. Click any card to explore configuration fields, data mappings,
              and how each integration connects to DevPulse internals.
            </p>
            <div className="flex items-center justify-center gap-2 mt-4 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-green-400 inline-block" />
                <span className="text-slate-400">Live — configure in Settings → Integrations</span>
              </span>
            </div>
          </motion.div>

          {/* All live integrations */}
          <motion.div variants={fadeUp}>
            <p className="text-[10px] font-mono uppercase tracking-widest text-green-500/70 mb-4 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse inline-block" /> Live — 5 integrations
            </p>
          </motion.div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
            {INTEGRATIONS.map((integration) => (
              <IntegrationCard key={integration.id} integration={integration} />
            ))}
          </div>

          {/* Note */}
          <motion.div variants={fadeUp} className="p-5 rounded-2xl border border-slate-800/40 bg-slate-900/30">
            <div className="flex items-start gap-3">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-violet-500/10 border border-violet-500/20 flex-shrink-0 mt-0.5">
                <Tag className="w-4 h-4 text-violet-400" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-200 mb-1">GitHub vs. the other integrations</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  GitHub is the only <strong className="text-slate-300">inbound</strong> integration — GitHub pushes events to DevPulse.
                  Uses PAT auth (no GitHub App registration required), with an optional webhook receiver at
                  <code className="text-violet-400 mx-1">/api/v1/integrations/github/{"{id}"}/events</code>
                  for real-time updates. All other integrations are outbound: Jira is polled on demand,
                  Webhooks/Slack/SIEM push events from DevPulse out to your systems.
                </p>
              </div>
            </div>
          </motion.div>
        </Section>

        {/* ── Database schema summary ───────────────────────────────── */}
        <Section className="mb-24">
          <motion.div variants={fadeUp} className="text-center mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-violet-400 uppercase tracking-widest mb-3">
              <div className="w-8 h-px bg-violet-400/40" /> Schema <div className="w-8 h-px bg-violet-400/40" />
            </div>
            <h2 className="text-3xl font-bold text-white">Database Schema</h2>
            <p className="text-slate-500 mt-2 text-sm">PostgreSQL · 6 Alembic migrations applied · 11 app tables</p>
          </motion.div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {[
              { table: "workspaces",          cols: "id · name · slug · created_at",                     color: "#a78bfa", migration: "002" },
              { table: "users",               cols: "id · email · role · workspace_id · team_id",        color: "#38bdf8", migration: "001" },
              { table: "teams",               cols: "id · name · workspace_id",                          color: "#34d399", migration: "001" },
              { table: "sprints",             cols: "id · name · team_id · goal_sp · status · ai_retro", color: "#fb923c", migration: "001" },
              { table: "tasks",               cols: "id · title · assignee_id · sp · ai_* · cycle_time", color: "#fbbf24", migration: "001" },
              { table: "badges",              cols: "id · developer_id · badge_type · awarded_at",       color: "#f472b6", migration: "001" },
              { table: "developer_history",   cols: "id · user_id · avg_cycle_time · bri · week",        color: "#94a3b8", migration: "001" },
              { table: "user_settings",       cols: "id · user_id · deep_work_* · email_digest",         color: "#64748b", migration: "001" },
              { table: "audit_logs",          cols: "id · action · actor_id · ip · details (JSONB)",     color: "#e2e8f0", migration: "003" },
              { table: "developer_profiles",  cols: "id · user_id · Sc · Ci · Bs · archetype · ai_narrative", color: "#f472b6", migration: "004" },
              { table: "integrations",        cols: "id · kind · name · status · config (JSONB) · delivery_logs", color: "#34d399", migration: "006" },
            ].map((t, i) => (
              <motion.div
                key={t.table}
                variants={fadeUp}
                custom={i * 0.3}
                className="p-3 rounded-xl border overflow-hidden"
                style={{
                  borderColor: "rgba(148,163,184,0.1)",
                  backgroundColor: "rgba(15,23,42,0.7)",
                }}
                whileHover={{
                  borderColor: t.color,
                  backgroundColor: `${t.color}0d`,
                  transition: { duration: 0.2 },
                }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: t.color }} />
                  <span className="text-[9px] font-mono text-slate-600">m{t.migration}</span>
                </div>
                <p className="text-xs font-bold text-slate-200 font-mono mb-1">{t.table}</p>
                <p className="text-[10px] text-slate-600 leading-relaxed font-mono">{t.cols}</p>
              </motion.div>
            ))}
          </div>
        </Section>

        {/* ── Security posture ──────────────────────────────────────── */}
        <Section className="mb-24">
          <motion.div variants={fadeUp} className="text-center mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-400 uppercase tracking-widest mb-3">
              <div className="w-8 h-px bg-emerald-400/40" /> Security <div className="w-8 h-px bg-emerald-400/40" />
            </div>
            <h2 className="text-3xl font-bold text-white">Security Posture</h2>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: Lock,       color: "#38bdf8", title: "Token Strategy",       body: "Short-lived JWTs in sessionStorage. httpOnly refresh cookies prevent XSS token theft. CORS locked to origin." },
              { icon: Shield,     color: "#34d399", title: "RBAC Enforcement",     body: "Every sensitive route uses require_role() FastAPI dependency. Frontend role gates and backend gates are independent layers." },
              { icon: Activity,   color: "#f472b6", title: "Rate Limiting",        body: "SlowAPI middleware enforces per-IP rate limits on auth and AI endpoints. 200 req/min default, lower on auth routes." },
              { icon: FileText,   color: "#a78bfa", title: "Audit Trail",          body: "All login, logout, register, export, and admin actions are immutably logged with actor, IP, and user-agent." },
              { icon: Bell,       color: "#fb923c", title: "Security Headers",     body: "X-Content-Type-Options, X-Frame-Options, CSP, and Referrer-Policy headers returned on every response." },
              { icon: Settings,   color: "#fbbf24", title: "Secrets Management",   body: "All credentials loaded from environment variables. Docker secrets via .env file. No secrets in source code." },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  variants={fadeUp}
                  custom={i * 0.3}
                  className="p-4 rounded-2xl border border-slate-800/60"
                  style={{ backgroundColor: "rgba(15,23,42,0.6)" }}
                  whileHover={{ borderColor: item.color, backgroundColor: `${item.color}08`, transition: { duration: 0.2 } }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <div className="flex items-center justify-center w-7 h-7 rounded-lg" style={{ backgroundColor: `${item.color}1a` }}>
                      <Icon style={{ width: 13, height: 13, color: item.color }} />
                    </div>
                    <p className="text-sm font-semibold text-slate-200">{item.title}</p>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{item.body}</p>
                </motion.div>
              );
            })}
          </div>
        </Section>

        {/* ── Cheat Sheet ───────────────────────────────────────────── */}
        <CheatSheetSection />

        {/* ── CTA ───────────────────────────────────────────────────── */}
        <Section>
          <motion.div
            variants={fadeUp}
            className="relative rounded-3xl border border-sky-500/20 overflow-hidden text-center p-12"
            style={{ background: "linear-gradient(135deg, rgba(56,189,248,0.06), rgba(167,139,250,0.06))" }}
          >
            <div className="absolute inset-0 pointer-events-none"
              style={{ background: "radial-gradient(circle at 50% 0%, rgba(56,189,248,0.08), transparent 70%)" }} />
            <div className="relative z-10">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-600 to-violet-600 mb-6">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-white mb-3">
                Explore the live demo
              </h2>
              <p className="text-slate-400 text-sm max-w-lg mx-auto mb-8 leading-relaxed">
                Login with <code className="bg-slate-800 px-1.5 py-0.5 rounded text-sky-400">admin@devpulse.dev</code> / <code className="bg-slate-800 px-1.5 py-0.5 rounded text-sky-400">Admin123!</code>
                {" "}or any demo user with password <code className="bg-slate-800 px-1.5 py-0.5 rounded text-sky-400">Demo123!</code>
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/login"
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200"
                  style={{ background: "linear-gradient(135deg, #0284c7, #7c3aed)", boxShadow: "0 4px 24px rgba(56,189,248,0.25)" }}
                >
                  <Zap className="w-4 h-4" /> Open DevPulse
                </Link>
                <a
                  href="/api/docs"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-slate-300 border border-slate-700 hover:border-sky-500/50 transition-all duration-200"
                >
                  <Code2 className="w-4 h-4" /> API Docs <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </motion.div>
        </Section>

      </div>

      {/* ── Footer ────────────────────────────────────────────────────── */}
      <footer className="border-t border-slate-800/60 py-8 text-center">
        <p className="text-xs text-slate-600">
          DevPulse · FastAPI · React · TypeScript · PostgreSQL · Redis · Ollama · Docker
        </p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ArchitecturePage />
    </BrowserRouter>
  );
}
