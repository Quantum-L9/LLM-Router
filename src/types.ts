/** Core public contracts for the legacy L9 router. */
export enum Provider {
  ANTHROPIC_DIRECT = "anthropic_direct",
  OPENAI_DIRECT = "openai_direct",
  OPENROUTER = "openrouter",
  PERPLEXITY = "perplexity",
}

export enum SonarModel {
  SONAR = "sonar",
  SONAR_DEEP_RESEARCH = "sonar-deep-research",
  SONAR_PRO = "sonar-pro",
  /** @deprecated Perplexity removed `sonar-reasoning` on 2025-12-15; alias of the pro model. */
  SONAR_REASONING = "sonar-reasoning-pro",
  // eslint-disable-next-line @typescript-eslint/no-duplicate-enum-values
  SONAR_REASONING_PRO = "sonar-reasoning-pro",
}

/**
 * The canonical table of OpenRouter model ids: each value is the id sent on the wire.
 * The `*_VISION` members and the deprecated `GEMINI_PRO`, `O1` and `O3` members are aliases
 * retained for 1.x source compatibility. The nightly runs scripts/verify-models.mjs, which fails when
 * OpenRouter no longer lists one of these ids.
 */
export enum GeneralModel {
  CLAUDE_HAIKU = "anthropic/claude-haiku-4.5",
  CLAUDE_OPUS = "anthropic/claude-opus-4.6",
  CLAUDE_SONNET = "anthropic/claude-sonnet-4.6",
  // eslint-disable-next-line @typescript-eslint/no-duplicate-enum-values
  CLAUDE_SONNET_VISION = "anthropic/claude-sonnet-4.6",
  /** The critical reasoning tier. */
  GEMINI_ARGON = "google/gemini-4-argon",
  GEMINI_FLASH = "google/gemini-3.5-flash-lite",
  // eslint-disable-next-line @typescript-eslint/no-duplicate-enum-values
  GEMINI_FLASH_VISION = "google/gemini-3.5-flash-lite",
  /** @deprecated OpenRouter retired `google/gemini-2.5-pro`; alias of `GEMINI_ARGON`. */
  // eslint-disable-next-line @typescript-eslint/no-duplicate-enum-values
  GEMINI_PRO = "google/gemini-4-argon",
  GPT4O = "openai/gpt-4o",
  GPT4O_MINI = "openai/gpt-4o-mini",
  // eslint-disable-next-line @typescript-eslint/no-duplicate-enum-values
  GPT4O_VISION = "openai/gpt-4o",
  /** @deprecated OpenRouter retired `openai/o1`; alias of `GEMINI_ARGON`. */
  // eslint-disable-next-line @typescript-eslint/no-duplicate-enum-values
  O1 = "google/gemini-4-argon",
  /** @deprecated OpenRouter retired `openai/o3`; alias of `GEMINI_ARGON`. */
  // eslint-disable-next-line @typescript-eslint/no-duplicate-enum-values
  O3 = "google/gemini-4-argon",
}

/**
 * Why a routing decision required (or did not require) a search provider.
 *
 * EXPLICIT     — the caller set `TaskDescriptor.requiresSearch` to a boolean.
 * TASK_DEFAULT — the caller left it undefined, so the `TaskType` default applied.
 */
export enum SearchPolicySource {
  EXPLICIT = "explicit",
  TASK_DEFAULT = "task_default",
}

export interface SearchPolicyResolution {
  required: boolean;
  source: SearchPolicySource;
}

export enum SearchContextSize {
  HIGH = "high",
  LOW = "low",
  MEDIUM = "medium",
}
export enum SearchMode {
  ACADEMIC = "academic",
  SEC = "sec",
  WEB = "web",
}
export enum RecencyFilter {
  DAY = "day",
  HOUR = "hour",
  MONTH = "month",
  NONE = "none",
  WEEK = "week",
  YEAR = "year",
}
export enum MessageStrategy {
  SYSTEM_USER = "system_user",
  SYSTEM_USER_ASSISTANT = "system_user_asst",
}
export enum TaskComplexity {
  CRITICAL = "critical",
  HIGH = "high",
  LOW = "low",
  MEDIUM = "medium",
  TRIVIAL = "trivial",
}

export const TASK_COMPLEXITY_RANK: Readonly<Record<TaskComplexity, number>> = Object.freeze({
  [TaskComplexity.TRIVIAL]: 0,
  [TaskComplexity.LOW]: 1,
  [TaskComplexity.MEDIUM]: 2,
  [TaskComplexity.HIGH]: 3,
  [TaskComplexity.CRITICAL]: 4,
});

export function complexityRank(value: TaskComplexity): number {
  return TASK_COMPLEXITY_RANK[value];
}

export enum TaskType {
  CITATION_CHECK = "citation_check",
  CLASSIFICATION = "classification",
  CODE_GENERATION = "code_generation",
  COMPETITOR_RESEARCH = "competitor_research",
  CONTENT_GENERATION = "content_generation",
  EXTRACTION = "extraction",
  FACT_VERIFICATION = "fact_verification",
  LAYOUT_VALIDATION = "layout_validation",
  LINK_PROSPECTING = "link_prospecting",
  MARKET_RESEARCH = "market_research",
  SCORING = "scoring",
  SCREENSHOT_ANALYSIS = "screenshot_analysis",
  STRATEGIC_REASONING = "strategic_reasoning",
  VISUAL_QA = "visual_qa",
}

export interface PerplexityConfig {
  model: SonarModel;
  searchContextSize: SearchContextSize;
  searchMode: SearchMode;
  recencyFilter: RecencyFilter;
  messageStrategy: MessageStrategy;
  temperature: number;
  maxTokens: number;
  domainFilter: string[];
  variations: number;
  reasoningEffort?: "low" | "medium" | "high";
  disableSearch: boolean;
  estimatedCostPerCall: number;
  resolutionReason: string;
}

export interface GeneralModelConfig {
  model: GeneralModel;
  provider: Provider;
  temperature: number;
  maxTokens: number;
  responseFormat?: "json" | "text";
  estimatedCostPerCall: number;
  resolutionReason: string;
}

export interface VisionConfig {
  model: GeneralModel;
  provider: Provider;
  maxTokens: number;
  detail: "low" | "high" | "auto";
  estimatedCostPerCall: number;
  resolutionReason: string;
}

export interface TaskDescriptor {
  type: TaskType;
  complexity: TaskComplexity;
  expectedOutputTokens?: number;
  requiresReasoning?: boolean;
  requiresSearch?: boolean;
  recency?: RecencyFilter;
  domainFilter?: string[];
  images?: string[];
  viewport?: "desktop" | "mobile";
  clientId?: string;
  description?: string;
}

export interface BudgetState {
  clientId: string;
  monthlyBudget: number;
  monthSpend: number;
  weekSpend: number;
  weekTarget: number;
  todaySpend: number;
  weeklyHardCeiling: number;
  surgeAllowance: boolean;
  remainingMonthly: number;
  remainingWeekly: number;
  throttleLevel: "none" | "soft" | "hard";
  reservedSpend: number;
  activeReservations: number;
}

export interface BudgetConfig {
  monthlyBudgetPerClient: number;
  weeklyTarget: number;
  weeklyHardCeiling: number;
  globalMonthlyHardCeiling: number;
  surgeThreshold: number;
}

export interface BudgetReservation {
  id: string;
  clientId: string;
  estimatedCost: number;
  createdAt: string;
}

export interface LLMResponse {
  content: string;
  model: string;
  provider: Provider;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  cost: number;
  latencyMs: number;
  cached: boolean;
  citations?: string[];
  searchResults?: Record<string, unknown>[];
  requestId?: string;
  finishReason?: string;
}

export interface RouterConfig {
  perplexityApiKey: string;
  openrouterApiKey: string;
  /**
   * OpenAI-compatible endpoint for the OpenRouter provider. Defaults to
   * `https://openrouter.ai/api/v1`; may also be supplied via the
   * `OPENROUTER_BASE_URL` environment variable (explicit config wins over env).
   * Enables gateways, proxies, and self-hosted OpenAI-compatible backends
   * without code changes. Existing deployments are unaffected.
   */
  openrouterBaseUrl?: string;
  appName?: string;
  budget?: Partial<BudgetConfig>;
  circuitBreaker?: Partial<CircuitBreakerConfig>;
  providerTimeoutMs?: number;
  /** Must remain zero so every provider attempt is visible to router accounting. */
  providerMaxRetries?: 0;
}

export interface RoutingResolution {
  taskType: TaskType;
  complexity: TaskComplexity;
  provider: Provider;
  model: GeneralModel | SonarModel;
  estimatedCost: number;
  reason: string;
  /** Whether this decision resolved to a search-capable provider plane. */
  searchRequired: boolean;
  /** Whether `searchRequired` came from the caller or from the TaskType default. */
  searchPolicySource: SearchPolicySource;
  /** Whether the task type implies a vision-backed provider. Dispatch consumes this instead of re-deriving vision from the task. */
  visionRequired: boolean;
}

export interface RoutingDecision extends RoutingResolution {
  taskId: string;
  clientId: string;
  actualCost?: number;
  latencyMs?: number;
  timestamp: string;
  downgraded?: boolean;
  downgradedFrom?: GeneralModel | SonarModel;
  /** Terminal state of the routed call. Set to SUCCESS on provider completion; FAILED when the call fails after route resolution. */
  outcome?: "SUCCESS" | "FAILED";
  /** Classification of a failed routed call. Never carries prompts, keys, or image contents. */
  failureKind?: ProviderFailureKind;
  /** Provider error code, or the error name for local policy failures. */
  errorCode?: string;
}

export interface CircuitBreakerState {
  provider: Provider;
  state: "closed" | "open" | "half-open";
  failureCount: number;
  lastFailure?: Date;
  nextRetryAt?: Date;
  probeInFlight: boolean;
}

export interface CircuitBreakerConfig {
  failureThreshold: number;
  openDurationMs: number;
}

export type ProviderFailureKind =
  | "network"
  | "timeout"
  | "rate_limit"
  | "server"
  | "client"
  | "cancelled"
  | "local"
  | "unknown";

export interface ProviderErrorMetadata {
  provider: Provider;
  kind: ProviderFailureKind;
  retryable: boolean;
  status?: number;
  code?: string;
  requestId?: string;
  retryAfterMs?: number;
  cause?: unknown;
}
