import type { Layer, Track, WidgetId } from '@course/content-schema';

export interface AppendixLesson {
  slug: string;
  title: string;
  widgets: WidgetId[];
  /** Overrides the module default, for lessons the Appendix marks (depth). */
  layer?: Layer;
  /**
   * Points the lesson must cover. `pnpm scaffold` writes these into the MDX as
   * a checklist so a fan-out worker inherits the scope rather than guessing it.
   *
   * Populated where scope was found to be ambiguous or where coverage was
   * missing entirely — see CURRICULUM-REVIEW.md. Not every lesson needs one.
   */
  covers?: string[];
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
        covers: [
          'IP addresses and ports: what a machine is addressed by',
          'The layers, in plain language: link, network, transport, application',
          'Why a request needs both an address and a port',
          'Public vs private addresses, and what NAT does',
        ],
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
        covers: [
          'Latency, throughput and bandwidth are three different things',
          'Reasoning in powers of ten rather than exact figures',
          'Which order of magnitude changes a design and which does not',
        ],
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
        covers: [
          'Nines as minutes of downtime per year, with the arithmetic',
          'Availability of components in series versus in parallel',
          'Why each extra nine costs disproportionately more',
          'Availability is not reliability and neither is durability',
        ],
      },
      {
        slug: 'single-points-of-failure',
        title: 'Finding the Single Point of Failure',
        widgets: ['RequestLifecycle'],
        covers: [
          'Reading a diagram for the component with no redundancy',
          'The SPOFs that are not boxes: a shared config store, a DNS record, one on-call engineer',
          'Redundancy that is not redundancy, such as replicas in one rack',
          'Where removing a SPOF is not worth the cost',
        ],
      },
      {
        slug: 'vertical-vs-horizontal',
        title: 'Scaling Up vs Scaling Out',
        widgets: ['AutoscalerSim'],
        covers: [
          'What a bigger machine buys and where the ceiling is',
          'What horizontal scaling demands in return: statelessness, partitioning, coordination',
          'Cost curves of each, including the cost of the complexity',
          'Why scaling up first is often the right answer',
        ],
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
        covers: [
          'The TCP handshake and what it costs in round trips',
          'TLS on top of it, and what session resumption saves',
          'UDP: what you give up and what you get back',
          'Which of the two each of HTTP/1.1, HTTP/2 and HTTP/3 sits on',
        ],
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
        covers: [
          'Resources and verbs versus procedures versus a query language',
          'What gRPC buys over JSON over HTTP, and what it costs',
          'GraphQL: the N+1 problem it solves for clients and the one it creates for servers',
          'Choosing by caller: public API, internal service call, mobile client',
        ],
      },
      {
        slug: 'api-design-principles',
        title: 'Designing an API That Survives Its Callers',
        widgets: [],
        covers: [
          'Naming, resource modelling, and consistent error shapes',
          'Status codes that mean something, and what to put in the body when it fails',
          'Making writes safe to retry, and where the idempotency key lives',
          'Designing for the caller you cannot deploy alongside',
        ],
      },
      {
        slug: 'pagination-and-filtering',
        title: 'Pagination, Filtering, and Large Result Sets',
        widgets: [],
        covers: [
          'Offset pagination and why page 5,000 is slow',
          'Cursor and keyset pagination, and what the cursor must encode',
          'Stable ordering when the underlying set is changing beneath the reader',
          'Bounding a query so one caller cannot ask for everything',
        ],
      },
      {
        slug: 'webhooks-and-callbacks',
        title: 'Webhooks and Outbound Integration',
        widgets: ['DeliveryGuarantees'],
        covers: [
          'Pushing to a receiver you do not control, and what that changes',
          'Retries, backoff, and why receivers must be idempotent',
          'Signing payloads so a receiver can verify the sender',
          'Ordering is not guaranteed; give the receiver a sequence number or a timestamp',
          'When to hand out a polling API instead',
        ],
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
        covers: [
          'How a Bloom filter trades memory for a bounded false-positive rate',
          'No false negatives, and why that asymmetry is what makes it useful',
          'Where they sit in real systems: LSM-tree reads, cache admission, crawler dedup',
          'Sizing one, and what happens when it fills up',
          'A one-line mention of counting Bloom filters and HyperLogLog as neighbours',
        ],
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
        covers: [
          'Reading the database log instead of asking the application to publish',
          'Log-based CDC versus polling a changed-at column, and what each misses',
          'How it relates to the transactional outbox: same problem, different place to solve it',
          'Schema changes, backfills, and ordering guarantees across tables',
        ],
      },
      {
        slug: 'batch-vs-stream',
        title: 'Batch and Stream Processing',
        widgets: ['QueueVsStream'],
        covers: [
          'The same computation expressed over a window versus over a bounded set',
          'Event time versus processing time, and what late data does to a result',
          'Watermarks and windowing, at a level that survives the interview',
          'When a nightly batch job is the correct answer',
        ],
      },
      {
        slug: 'push-vs-pull',
        title: 'Push, Pull, and Fan-out Strategies',
        widgets: ['QueueVsStream'],
        covers: [
          'Fan-out on write versus fan-out on read, with the cost of each',
          'The celebrity problem, and the hybrid that real feeds use',
          'Where polling beats a push channel',
          'Backfilling a pushed view after an outage',
        ],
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
        covers: [
          'Why you cannot distinguish a dead node from a slow one',
          'Heartbeats and timeouts, and what the timeout value costs either way',
          'Phi-accrual detectors: suspicion as a number rather than a boolean',
          'Gossip as an alternative to a central monitor, and how membership converges',
        ],
      },
      {
        slug: 'distributed-locking',
        title: 'Distributed Locks and Why They Are Hard',
        widgets: [],
        covers: [
          'What a lock means when the holder can pause mid-critical-section',
          'Lease expiry plus a fencing token, and why the token is the part that matters',
          'Lock services built on a consensus store (ZooKeeper, etcd) versus on a single cache node',
          'The Redlock debate, stated fairly from both sides',
          'Designs that avoid needing the lock at all',
        ],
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
        slug: 'chaos-engineering',
        title: 'Chaos Engineering in Practice',
        widgets: [],
        layer: 'depth',
      },
      {
        slug: 'disaster-recovery',
        title: 'Backups, RPO, and RTO',
        widgets: ['MultiRegionFailover'],
        covers: [
          'RPO and RTO as the two numbers that define the requirement',
          'Backup, replica and snapshot are three different things',
          'A backup you have never restored is not a backup',
          'Cost ladder: cold standby, warm standby, active-active',
          'What a region loss actually looks like, including DNS and certificate dependencies',
        ],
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
        covers: [
          'The order: requirements, estimation, high-level design, deep dives, bottlenecks, evolution',
          'Functional versus non-functional requirements, and getting numbers out of the interviewer',
          'How much time to spend in each phase, and the signal that you are stuck in one',
          'Saying what you are not designing, and why that earns credit rather than losing it',
          'How to disagree with the interviewer without derailing the round',
        ],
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
        covers: [
          'Partitioning with a hash ring, replication to the next N distinct nodes',
          'Tunable consistency: R, W and N, and which combinations are useful',
          'Conflict resolution: last-write-wins versus vector clocks',
          'Anti-entropy, hinted handoff, and read repair',
        ],
      },
      {
        slug: 'design-web-crawler',
        title: 'Design a Web Crawler',
        widgets: ['BackpressureSim'],
        covers: [
          'The frontier: prioritisation, politeness, and per-host rate limits',
          'Deduplicating URLs and content at a scale where a set will not fit in memory',
          'Trap detection: infinite calendars, session ids in URLs, redirect loops',
          'Recrawl scheduling driven by observed change rate',
        ],
      },
      {
        slug: 'design-job-scheduler',
        title: 'Design a Distributed Job Scheduler',
        widgets: ['QueueVsStream'],
        covers: [
          'One-off, recurring, and delayed jobs, and why delay is the hard one',
          'Exactly-once execution is not available; at-least-once plus idempotency is',
          'Leader election for the scheduler, and what happens during a failover',
          'Backlog, starvation, and fairness across tenants',
        ],
      },
      {
        slug: 'design-proximity-service',
        title: 'Design a Proximity Service',
        widgets: ['ShardRouter'],
        covers: [
          'Why a two-column index on latitude and longitude does not answer "near me"',
          'Geohash, quadtree and S2: what each does to the query',
          'Boundary cases at cell edges, and searching neighbouring cells',
          'Dense cities versus empty regions, and the skew that creates',
        ],
      },
      {
        slug: 'design-collaborative-editor',
        title: 'Design a Collaborative Editor',
        widgets: ['VectorClocks'],
        covers: [
          'Two people editing the same character: the problem stated precisely',
          'Operational transformation versus CRDTs, and the trade each makes',
          'Presence, cursors, and why they need different guarantees from the document',
          'Offline editing and what reconciliation looks like on reconnect',
        ],
      },
      {
        slug: 'design-ticket-booking',
        title: 'Design a Ticket Booking System',
        widgets: ['IsolationLevelExplorer'],
        covers: [
          'The double-booking problem, and why optimistic and pessimistic locking differ here',
          'Holding a seat during checkout: reservation with expiry',
          'The flash sale: a hundred thousand people for a thousand seats',
          'Payment failure after reservation, and releasing inventory safely',
        ],
      },
      {
        slug: 'design-metrics-platform',
        title: 'Design a Metrics and Analytics Platform',
        widgets: ['TraceViewer'],
        covers: [
          'Ingest volume, and why you cannot store every raw point forever',
          'Pre-aggregation, rollups, and downsampling by age',
          'Time-series storage: why a general-purpose table struggles',
          'Cardinality explosions from unbounded label values',
          'Querying across a window that spans raw and rolled-up data',
        ],
      },
    ],
  },
  {
    id: 's1-designing-for-change',
    layer: 'depth',
    tracks: ['staff'],
    order: 15,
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
    order: 16,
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
    order: 17,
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
    order: 18,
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
    order: 19,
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
    order: 20,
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
    order: 21,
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

export const layerFor = (module: AppendixModule, lesson: AppendixLesson): Layer =>
  lesson.layer ?? module.layer;
