import type { Layer, Track, WidgetId } from '@course/content-schema';
import { SCOPE } from './scope';

export interface AppendixLesson {
  slug: string;
  title: string;
  widgets: WidgetId[];
  /** Overrides the module default, for lessons the Appendix marks (depth). */
  layer?: Layer;
}

export interface AppendixModule {
  id: string;
  layer: Layer;
  tracks: Track[];
  /** Spawn order for Phase 3 fan-out; earlier modules are built first because
   *  later ones link back to them. */
  order: number;
  lessons: AppendixLesson[];
}

/**
 * The complete lesson list from the prompt's Appendix, as data.
 *
 * This is the source of truth for what "the whole course" means: PROGRESS.md is
 * generated from it, widget ownership is assigned from it, and each fan-out
 * worker scaffolds its module from it. Editing a lesson's title or widgets here
 * and regenerating is the intended way to change the plan.
 */
export const APPENDIX: AppendixModule[] = [
  {
    id: 'b0-how-software-runs',
    layer: 'foundations',
    tracks: ['foundations'],
    order: 0,
    lessons: [
      { slug: 'what-is-a-server', title: 'What a Server Actually Is', widgets: [] },
      {
        slug: 'clients-and-requests',
        title: 'Clients, Requests, and Responses',
        widgets: ['RequestLifecycle'],
      },
      {
        slug: 'processes-and-threads',
        title: 'Processes, Threads, and Why Concurrency Is Hard',
        widgets: [],
      },
      { slug: 'what-a-database-does', title: 'What a Database Does', widgets: [] },
      { slug: 'what-the-cloud-is', title: 'What "the Cloud" Actually Means', widgets: [] },
      {
        slug: 'networks-and-addresses',
        title: 'How Machines Find Each Other',
        widgets: [],
      },
    ],
  },
  {
    id: 'b1-reading-a-diagram',
    layer: 'foundations',
    tracks: ['foundations'],
    order: 1,
    lessons: [
      { slug: 'boxes-and-arrows', title: 'The Visual Vocabulary of This Course', widgets: [] },
      {
        slug: 'reading-a-request-path',
        title: 'Tracing a Request Through a Diagram',
        widgets: ['RequestLifecycle'],
      },
      {
        slug: 'spotting-the-bottleneck',
        title: 'Where Systems Break: Reading for Bottlenecks',
        widgets: [],
      },
    ],
  },
  {
    id: 'b2-first-system',
    layer: 'foundations',
    tracks: ['foundations'],
    order: 2,
    lessons: [
      { slug: 'deploy-a-tiny-app', title: 'Deploying Your First App', widgets: [] },
      { slug: 'add-a-database', title: 'Adding a Database', widgets: [] },
      { slug: 'add-a-cache', title: 'Adding a Cache and Watching It Help', widgets: [] },
      { slug: 'watch-it-fall-over', title: 'Load-Testing Until It Breaks', widgets: [] },
    ],
  },
  {
    id: 'm0-foundations-of-scale',
    layer: 'core',
    tracks: ['core', 'staff'],
    order: 3,
    lessons: [
      {
        slug: 'thinking-in-scale',
        title: 'Thinking in Orders of Magnitude',
        widgets: [],
      },
      {
        slug: 'latency-numbers',
        title: 'Latency Numbers Every Engineer Should Know',
        widgets: ['LatencyLadder'],
      },
      {
        slug: 'back-of-envelope',
        title: 'Back-of-Envelope Estimation',
        widgets: ['EstimationCalculator'],
      },
      { slug: 'request-lifecycle', title: 'The Life of a Request', widgets: ['RequestLifecycle'] },
      {
        slug: 'availability-and-nines',
        title: 'Availability, Nines, and What They Cost',
        widgets: ['SloBudget'],
      },
      {
        slug: 'single-points-of-failure',
        title: 'Finding the Single Point of Failure',
        widgets: ['RequestLifecycle'],
      },
      {
        slug: 'vertical-vs-horizontal',
        title: 'Scaling Up vs Scaling Out',
        widgets: ['AutoscalerSim'],
      },
    ],
  },
  {
    id: 'm1-networking-and-delivery',
    layer: 'core',
    tracks: ['core', 'staff'],
    order: 4,
    lessons: [
      { slug: 'dns', title: 'DNS: How Names Become Addresses', widgets: ['DnsResolver'] },
      {
        slug: 'tcp-and-tls',
        title: 'TCP, UDP, and TLS Handshakes',
        widgets: ['TcpHandshake'],
      },
      { slug: 'http-versions', title: 'HTTP/1.1 vs 2 vs 3', widgets: ['HttpVersionCompare'] },
      {
        slug: 'load-balancers',
        title: 'Load Balancers: L4 vs L7',
        widgets: ['LoadBalancerRouter'],
      },
      { slug: 'cdns', title: 'CDNs and Edge Delivery', widgets: ['CdnMap'] },
      { slug: 'api-gateways', title: 'Reverse Proxies and API Gateways', widgets: [] },
      {
        slug: 'websockets-and-streaming',
        title: 'WebSockets, SSE, and Long Polling',
        widgets: [],
        layer: 'depth',
      },
    ],
  },
  {
    id: 'm1a-api-design',
    layer: 'core',
    tracks: ['core', 'staff'],
    order: 5,
    lessons: [
      {
        slug: 'api-styles',
        title: 'REST, RPC, and GraphQL',
        widgets: ['HttpVersionCompare'],
      },
      {
        slug: 'api-design-principles',
        title: 'Designing an API That Survives Its Callers',
        widgets: [],
      },
      {
        slug: 'pagination-and-filtering',
        title: 'Pagination, Filtering, and Large Result Sets',
        widgets: [],
      },
      {
        slug: 'webhooks-and-callbacks',
        title: 'Webhooks and Outbound Integration',
        widgets: ['DeliveryGuarantees'],
      },
    ],
  },
  {
    id: 'm2-storage-fundamentals',
    layer: 'core',
    tracks: ['core', 'staff'],
    order: 6,
    lessons: [
      {
        slug: 'database-families',
        title: 'Relational, Document, Wide-Column, Key-Value',
        widgets: [],
      },
      { slug: 'indexes', title: 'Indexes: B-Trees and LSM Trees', widgets: ['BTreeVsLsm'] },
      {
        slug: 'replication',
        title: 'Replication: Leader/Follower, Sync/Async',
        widgets: ['ReplicationLag'],
      },
      { slug: 'sharding', title: 'Sharding and Partition Keys', widgets: ['ShardRouter'] },
      { slug: 'consistent-hashing', title: 'Consistent Hashing', widgets: ['ConsistentHashRing'] },
      {
        slug: 'transactions-and-isolation',
        title: 'Transactions and Isolation Levels',
        widgets: ['IsolationLevelExplorer'],
      },
      {
        slug: 'rebalancing-at-scale',
        title: 'Rebalancing Shards Without Downtime',
        widgets: ['ConsistentHashRing', 'MigrationTimeline'],
        layer: 'depth',
      },
      {
        slug: 'bloom-filters',
        title: 'Bloom Filters and Probabilistic Structures',
        widgets: [],
      },
    ],
  },
  {
    id: 'm3-caching',
    layer: 'core',
    tracks: ['core', 'staff'],
    order: 7,
    lessons: [
      { slug: 'why-cache', title: 'Why Caching Works', widgets: [] },
      {
        slug: 'cache-strategies',
        title: 'Cache-Aside, Write-Through, Write-Back',
        widgets: ['CacheStrategyCompare'],
      },
      { slug: 'eviction-policies', title: 'LRU, LFU, and Friends', widgets: ['EvictionSimulator'] },
      { slug: 'cache-invalidation', title: 'Invalidation and Staleness', widgets: [] },
      {
        slug: 'cache-stampedes',
        title: 'Stampedes, Thundering Herds, and Request Coalescing',
        widgets: ['CacheStampede'],
      },
      {
        slug: 'cache-tiers',
        title: 'Browser, CDN, App, and DB Cache Tiers',
        widgets: [],
        layer: 'depth',
      },
    ],
  },
  {
    id: 'm4-async-systems',
    layer: 'core',
    tracks: ['core', 'staff'],
    order: 8,
    lessons: [
      {
        slug: 'queues-vs-streams',
        title: 'Message Queues vs Event Streams',
        widgets: ['QueueVsStream'],
      },
      {
        slug: 'kafka-internals',
        title: 'Kafka: Partitions, Consumer Groups, Offsets',
        widgets: ['KafkaPartitions'],
      },
      {
        slug: 'delivery-guarantees',
        title: 'At-Most, At-Least, Exactly-Once',
        widgets: ['DeliveryGuarantees'],
      },
      { slug: 'idempotency', title: 'Idempotency Keys and Deduplication', widgets: [] },
      { slug: 'dead-letter-queues', title: 'Dead-Letter Queues and Poison Messages', widgets: [] },
      {
        slug: 'backpressure',
        title: 'Backpressure and Flow Control',
        widgets: ['BackpressureSim'],
      },
      {
        slug: 'event-sourcing-and-cqrs',
        title: 'Event Sourcing and CQRS',
        widgets: [],
        layer: 'depth',
      },
      {
        slug: 'change-data-capture',
        title: 'Change Data Capture',
        widgets: ['OutboxPattern'],
      },
      {
        slug: 'batch-vs-stream',
        title: 'Batch and Stream Processing',
        widgets: ['QueueVsStream'],
      },
      {
        slug: 'push-vs-pull',
        title: 'Push, Pull, and Fan-out Strategies',
        widgets: ['QueueVsStream'],
      },
      {
        slug: 'analytical-storage',
        title: 'Lakehouses and Open Table Formats',
        widgets: [],
      },
    ],
  },
  {
    id: 'm5-distributed-theory',
    layer: 'core',
    tracks: ['core', 'staff'],
    order: 9,
    lessons: [
      { slug: 'cap-and-pacelc', title: 'CAP and PACELC', widgets: ['CapTriangle'] },
      { slug: 'consensus-raft', title: 'Consensus: Raft Step by Step', widgets: ['RaftElection'] },
      {
        slug: 'clocks-and-ordering',
        title: 'Logical Clocks and Vector Clocks',
        widgets: ['VectorClocks'],
      },
      { slug: 'quorums', title: 'Quorums and Tunable Consistency', widgets: ['QuorumCalculator'] },
      {
        slug: 'leases-and-split-brain',
        title: 'Leases, Fencing Tokens, and Split-Brain',
        widgets: [],
      },
      { slug: 'outbox-pattern', title: 'The Transactional Outbox', widgets: ['OutboxPattern'] },
      { slug: 'sagas', title: 'Sagas and Distributed Transactions', widgets: ['SagaOrchestrator'] },
      {
        slug: 'consistency-models',
        title: 'Linearizability, Sequential, Causal, Eventual',
        widgets: [],
        layer: 'depth',
      },
      {
        slug: 'failure-detection',
        title: 'Heartbeats, Gossip, and Knowing a Node Is Dead',
        widgets: [],
      },
      {
        slug: 'distributed-locking',
        title: 'Distributed Locks and Why They Are Hard',
        widgets: [],
      },
    ],
  },
  {
    id: 'm6-reliability-and-ops',
    layer: 'core',
    tracks: ['core', 'staff'],
    order: 10,
    lessons: [
      { slug: 'rate-limiting', title: 'Rate Limiting Algorithms', widgets: ['RateLimiterCompare'] },
      {
        slug: 'circuit-breakers',
        title: 'Circuit Breakers and Bulkheads',
        widgets: ['CircuitBreaker'],
      },
      {
        slug: 'retries-and-timeouts',
        title: 'Retries, Jitter, Timeouts, and Retry Storms',
        widgets: ['RetryStorm'],
      },
      { slug: 'observability', title: 'Metrics, Logs, and Traces', widgets: ['TraceViewer'] },
      { slug: 'slos-and-error-budgets', title: 'SLOs and Error Budgets', widgets: ['SloBudget'] },
      {
        slug: 'graceful-degradation',
        title: 'Graceful Degradation and Load Shedding',
        widgets: [],
      },
      {
        slug: 'cell-based-architecture',
        title: 'Cells, Blast Radius, and Shuffle Sharding',
        widgets: ['MultiRegionFailover'],
      },
      {
        slug: 'chaos-engineering',
        title: 'Chaos Engineering in Practice',
        widgets: [],
        layer: 'depth',
      },
      {
        slug: 'disaster-recovery',
        title: 'Backups, RPO, and RTO',
        widgets: ['MultiRegionFailover'],
      },
    ],
  },
  {
    id: 'm7-scaling-compute',
    layer: 'core',
    tracks: ['core', 'staff'],
    order: 11,
    lessons: [
      { slug: 'stateless-services', title: 'Stateless Services and Session Stores', widgets: [] },
      { slug: 'autoscaling', title: 'Autoscaling Policies', widgets: ['AutoscalerSim'] },
      {
        slug: 'monolith-vs-microservices',
        title: 'Monolith, Modular Monolith, Microservices',
        widgets: ['MonolithVsServices'],
      },
      { slug: 'service-mesh', title: 'Service Discovery and Service Mesh', widgets: [] },
      { slug: 'serverless', title: 'Serverless Trade-offs', widgets: [] },
      {
        slug: 'multi-region',
        title: 'Multi-Region and Active-Active',
        widgets: ['MultiRegionFailover'],
      },
      {
        slug: 'data-locality',
        title: 'Data Locality and Cross-Region Consistency',
        widgets: [],
        layer: 'depth',
      },
    ],
  },
  {
    id: 'm8-security-and-tenancy',
    layer: 'core',
    tracks: ['core', 'staff'],
    order: 12,
    lessons: [
      { slug: 'authn-vs-authz', title: 'Authentication vs Authorization', widgets: [] },
      { slug: 'oauth-and-oidc', title: 'OAuth 2 and OIDC Flows', widgets: ['OAuthFlow'] },
      { slug: 'secrets-and-keys', title: 'Secrets Management and Key Rotation', widgets: [] },
      {
        slug: 'multi-tenancy',
        title: 'Multi-Tenancy Isolation Models',
        widgets: ['TenancyModels'],
      },
      {
        slug: 'workload-identity',
        title: 'Service Identity, mTLS, and Short-Lived Credentials',
        widgets: [],
      },
      {
        slug: 'supply-chain-security',
        title: 'Dependencies, Signing, and Provenance',
        widgets: [],
      },
      {
        slug: 'data-residency',
        title: 'Data Residency and Compliance Boundaries',
        widgets: [],
        layer: 'depth',
      },
    ],
  },
  {
    id: 'm9-capstones',
    layer: 'core',
    tracks: ['core', 'staff'],
    order: 13,
    lessons: [
      {
        slug: 'answering-a-design-question',
        title: 'A Framework for Any Design Question',
        widgets: ['EstimationCalculator'],
      },
      { slug: 'design-url-shortener', title: 'Design a URL Shortener', widgets: [] },
      {
        slug: 'design-rate-limiter',
        title: 'Design a Distributed Rate Limiter',
        widgets: ['RateLimiterCompare'],
      },
      { slug: 'design-chat', title: 'Design a Chat System', widgets: [] },
      { slug: 'design-news-feed', title: 'Design a News Feed', widgets: [] },
      { slug: 'design-notifications', title: 'Design a Notification Service', widgets: [] },
      { slug: 'design-ride-matching', title: 'Design Ride Matching', widgets: [] },
      { slug: 'design-video-streaming', title: 'Design Video Streaming', widgets: [] },
      { slug: 'design-autocomplete', title: 'Design Search Autocomplete', widgets: [] },
      { slug: 'design-payments', title: 'Design a Payment System', widgets: ['SagaOrchestrator'] },
      { slug: 'design-file-store', title: 'Design a Distributed File Store', widgets: [] },
    ],
  },
  {
    id: 'm10-more-capstone-designs',
    layer: 'core',
    tracks: ['core', 'staff'],
    order: 14,
    lessons: [
      {
        slug: 'design-key-value-store',
        title: 'Design a Distributed Key-Value Store',
        widgets: ['ConsistentHashRing', 'QuorumCalculator'],
      },
      {
        slug: 'design-web-crawler',
        title: 'Design a Web Crawler',
        widgets: ['BackpressureSim'],
      },
      {
        slug: 'design-job-scheduler',
        title: 'Design a Distributed Job Scheduler',
        widgets: ['QueueVsStream'],
      },
      {
        slug: 'design-proximity-service',
        title: 'Design a Proximity Service',
        widgets: ['ShardRouter'],
      },
      {
        slug: 'design-collaborative-editor',
        title: 'Design a Collaborative Editor',
        widgets: ['VectorClocks'],
      },
      {
        slug: 'design-ticket-booking',
        title: 'Design a Ticket Booking System',
        widgets: ['IsolationLevelExplorer'],
      },
      {
        slug: 'design-metrics-platform',
        title: 'Design a Metrics and Analytics Platform',
        widgets: ['TraceViewer'],
      },
    ],
  },
  {
    id: 'm11-ai-infrastructure',
    layer: 'core',
    tracks: ['core', 'staff'],
    order: 15,
    lessons: [
      {
        slug: 'vector-search',
        title: 'Vector Search and Approximate Nearest Neighbours',
        widgets: [],
      },
      {
        slug: 'embeddings-and-reindexing',
        title: 'Embeddings, Drift, and the Re-index Problem',
        widgets: [],
      },
      { slug: 'rag-pipelines', title: 'Retrieval-Augmented Generation End to End', widgets: [] },
      {
        slug: 'llm-serving',
        title: 'Serving a Model: Batching, KV Cache, and GPU Scheduling',
        widgets: ['BackpressureSim'],
      },
      {
        slug: 'inference-latency-and-cost',
        title: 'When a Call Takes Seconds and Costs Money',
        widgets: ['LatencyLadder'],
      },
      {
        slug: 'semantic-caching-and-quotas',
        title: 'Caching and Limiting What You Cannot Count',
        widgets: ['CacheStrategyCompare'],
      },
      {
        slug: 'evals-and-guardrails',
        title: 'Evaluation and Guardrails as System Design',
        widgets: [],
      },
      {
        slug: 'agentic-systems',
        title: 'Tool Use, Long-Running State, and Human in the Loop',
        widgets: ['SagaOrchestrator'],
      },
      { slug: 'design-rag-service', title: 'Design a Document Q&A Service', widgets: [] },
      {
        slug: 'design-llm-gateway',
        title: 'Design an LLM Gateway',
        widgets: ['RateLimiterCompare'],
      },
    ],
  },
  {
    id: 's1-designing-for-change',
    layer: 'depth',
    tracks: ['staff'],
    order: 16,
    lessons: [
      {
        slug: 'strangler-fig',
        title: 'The Strangler Fig Migration',
        widgets: ['MigrationTimeline'],
      },
      { slug: 'dual-writes-and-backfills', title: 'Dual Writes and Backfills', widgets: [] },
      { slug: 'api-versioning', title: 'API and Schema Versioning', widgets: [] },
      { slug: 'deprecation', title: 'Deprecating Systems Without Breaking Users', widgets: [] },
      {
        slug: 'zero-downtime-migrations',
        title: 'Zero-Downtime Data Migrations',
        widgets: ['MigrationTimeline'],
      },
    ],
  },
  {
    id: 's2-tradeoff-reasoning',
    layer: 'depth',
    tracks: ['staff'],
    order: 17,
    lessons: [
      { slug: 'cost-modelling', title: 'Modelling Infrastructure Cost', widgets: ['CostModeler'] },
      { slug: 'build-vs-buy', title: 'Build vs Buy', widgets: [] },
      {
        slug: 'consistency-as-business-decision',
        title: 'Consistency as a Business Decision',
        widgets: [],
      },
      { slug: 'when-not-to-scale', title: 'When Not to Scale', widgets: [] },
      {
        slug: 'technical-debt-portfolio',
        title: 'Managing Technical Debt as a Portfolio',
        widgets: [],
      },
    ],
  },
  {
    id: 's3-failure-analysis',
    layer: 'depth',
    tracks: ['staff'],
    order: 18,
    lessons: [
      { slug: 'cascading-failures', title: 'Cascading Failures', widgets: ['IncidentReplay'] },
      {
        slug: 'retry-storm-postmortem',
        title: 'Anatomy of a Retry Storm',
        widgets: ['IncidentReplay', 'RetryStorm'],
      },
      {
        slug: 'thundering-herd-postmortem',
        title: 'Anatomy of a Thundering Herd',
        widgets: ['IncidentReplay'],
      },
      {
        slug: 'config-change-outages',
        title: 'When Config Changes Take Down Production',
        widgets: ['IncidentReplay'],
      },
      { slug: 'writing-postmortems', title: 'Writing Blameless Postmortems', widgets: [] },
    ],
  },
  {
    id: 's4-org-design',
    layer: 'depth',
    tracks: ['staff'],
    order: 19,
    lessons: [
      { slug: 'conways-law', title: "Conway's Law in Practice", widgets: ['TeamTopology'] },
      {
        slug: 'service-and-team-boundaries',
        title: 'Aligning Service and Team Boundaries',
        widgets: ['TeamTopology'],
      },
      { slug: 'platform-teams', title: 'Platform Teams and Paved Roads', widgets: [] },
      { slug: 'ownership-models', title: 'Ownership, On-Call, and Escalation', widgets: [] },
      { slug: 'scaling-the-org', title: 'Scaling Engineering Orgs Alongside Systems', widgets: [] },
    ],
  },
  {
    id: 's5-strategy-and-communication',
    layer: 'depth',
    tracks: ['staff'],
    order: 20,
    lessons: [
      {
        slug: 'writing-design-docs',
        title: 'Writing a Design Doc That Gets Approved',
        widgets: ['DesignDocAnnotator'],
      },
      { slug: 'rfc-review', title: 'Running an RFC Review', widgets: ['DesignDocAnnotator'] },
      { slug: 'driving-alignment', title: 'Driving Technical Alignment', widgets: [] },
      {
        slug: 'presenting-to-non-engineers',
        title: 'Presenting Designs to Non-Engineers',
        widgets: [],
      },
      { slug: 'roadmap-sequencing', title: 'Sequencing a Technical Roadmap', widgets: [] },
    ],
  },
  {
    id: 's6-staff-interview-craft',
    layer: 'depth',
    tracks: ['staff'],
    order: 21,
    lessons: [
      {
        slug: 'staff-design-round',
        title: 'How the Design Round Changes at Staff Level',
        widgets: [],
      },
      { slug: 'handling-ambiguity', title: 'Handling Ambiguous Prompts', widgets: [] },
      { slug: 'pushing-back-on-requirements', title: 'Pushing Back on Requirements', widgets: [] },
      { slug: 'system-you-led', title: 'Telling the "System You Led" Story', widgets: [] },
      {
        slug: 'manager-design-interview',
        title: 'The Engineering Manager Design Interview',
        widgets: [],
      },
    ],
  },
  {
    id: 's7-senior-capstones',
    layer: 'depth',
    tracks: ['staff'],
    order: 22,
    lessons: [
      {
        slug: 'migrate-monolith-zero-downtime',
        title: 'Migrate a Monolith to Services With Zero Downtime',
        widgets: ['MigrationTimeline', 'TeamTopology'],
      },
      {
        slug: 'cut-infra-cost-40',
        title: 'Cut Infrastructure Cost by 40%',
        widgets: ['CostModeler'],
      },
      {
        slug: 'multi-region-payments',
        title: 'Take Payments Multi-Region',
        widgets: ['MultiRegionFailover', 'SagaOrchestrator'],
      },
      {
        slug: 'three-teams-ownership',
        title: 'Split One System Across Three Teams',
        widgets: ['TeamTopology'],
      },
      {
        slug: 'replace-the-cache-layer',
        title: 'Replace a Cache Layer Under Load',
        widgets: ['ConsistentHashRing', 'MigrationTimeline'],
      },
      {
        slug: 'incident-to-redesign',
        title: 'From Incident to Redesign',
        widgets: ['IncidentReplay'],
      },
      {
        slug: 'platform-for-50-teams',
        title: 'Design a Platform for 50 Teams',
        widgets: ['TeamTopology'],
      },
      {
        slug: 'sunset-a-legacy-system',
        title: 'Sunset a Legacy System',
        widgets: ['MigrationTimeline'],
      },
    ],
  },
];

export const TOTAL_LESSONS = APPENDIX.reduce((n, m) => n + m.lessons.length, 0);

/**
 * Assigns each widget to the first module (in spawn order) that needs it, so
 * two parallel workers never both try to implement the same one.
 */
export function widgetOwnership(): Map<WidgetId, string> {
  const owners = new Map<WidgetId, string>();
  for (const module of [...APPENDIX].sort((a, b) => a.order - b.order)) {
    for (const lesson of module.lessons) {
      for (const widget of lesson.widgets) {
        if (!owners.has(widget)) owners.set(widget, module.id);
      }
    }
  }
  return owners;
}

/** The scope contract for a lesson, or an empty list if none is recorded. */
export const coversFor = (slug: string): readonly string[] => SCOPE[slug] ?? [];

/** Planned slugs that still have no scope contract. */
export const lessonsWithoutScope = (): string[] =>
  APPENDIX.flatMap((m) => m.lessons.map((l) => l.slug)).filter((slug) => !SCOPE[slug]);

export const layerFor = (module: AppendixModule, lesson: AppendixLesson): Layer =>
  lesson.layer ?? module.layer;
