/**
 * The widget catalog. A lesson may only reference ids listed here, and every id
 * here must resolve to an exported component in @course/diagram-kit — both
 * directions are enforced by `pnpm validate`, so the catalog cannot drift.
 */
export const WIDGET_IDS = [
  'RequestLifecycle',
  'LatencyLadder',
  'EstimationCalculator',
  'DnsResolver',
  'TcpHandshake',
  'HttpVersionCompare',
  'LoadBalancerRouter',
  'CdnMap',
  'BTreeVsLsm',
  'ReplicationLag',
  'ShardRouter',
  'ConsistentHashRing',
  'IsolationLevelExplorer',
  'CacheStrategyCompare',
  'EvictionSimulator',
  'CacheStampede',
  'QueueVsStream',
  'KafkaPartitions',
  'DeliveryGuarantees',
  'BackpressureSim',
  'CapTriangle',
  'RaftElection',
  'VectorClocks',
  'QuorumCalculator',
  'OutboxPattern',
  'SagaOrchestrator',
  'RateLimiterCompare',
  'CircuitBreaker',
  'RetryStorm',
  'TraceViewer',
  'SloBudget',
  'AutoscalerSim',
  'MonolithVsServices',
  'MultiRegionFailover',
  'OAuthFlow',
  'TenancyModels',
  'MigrationTimeline',
  'CostModeler',
  'IncidentReplay',
  'TeamTopology',
  'DesignDocAnnotator',
] as const;

export type WidgetId = (typeof WIDGET_IDS)[number];

export const isWidgetId = (value: string): value is WidgetId =>
  (WIDGET_IDS as readonly string[]).includes(value);
