// GENERATED FILE — do not edit by hand.
// Run `pnpm gen:compositions` after adding or removing a composition.
import type { LessonComposition } from '../lib/composition';
import * as addACache from './add-a-cache/index';
import * as addADatabase from './add-a-database/index';
import * as analyticalStorage from './analytical-storage/index';
import * as apiDesignPrinciples from './api-design-principles/index';
import * as apiGateways from './api-gateways/index';
import * as apiStyles from './api-styles/index';
import * as authnVsAuthz from './authn-vs-authz/index';
import * as autoscaling from './autoscaling/index';
import * as availabilityAndNines from './availability-and-nines/index';
import * as backOfEnvelope from './back-of-envelope/index';
import * as backpressure from './backpressure/index';
import * as batchVsStream from './batch-vs-stream/index';
import * as bloomFilters from './bloom-filters/index';
import * as boxesAndArrows from './boxes-and-arrows/index';
import * as cacheInvalidation from './cache-invalidation/index';
import * as cacheStampedes from './cache-stampedes/index';
import * as cacheStrategies from './cache-strategies/index';
import * as cacheTiers from './cache-tiers/index';
import * as capAndPacelc from './cap-and-pacelc/index';
import * as cdns from './cdns/index';
import * as cellBasedArchitecture from './cell-based-architecture/index';
import * as changeDataCapture from './change-data-capture/index';
import * as chaosEngineering from './chaos-engineering/index';
import * as circuitBreakers from './circuit-breakers/index';
import * as clientsAndRequests from './clients-and-requests/index';
import * as clocksAndOrdering from './clocks-and-ordering/index';
import * as consensusRaft from './consensus-raft/index';
import * as consistencyModels from './consistency-models/index';
import * as consistentHashing from './consistent-hashing/index';
import * as dataLocality from './data-locality/index';
import * as dataResidency from './data-residency/index';
import * as databaseFamilies from './database-families/index';
import * as deadLetterQueues from './dead-letter-queues/index';
import * as deliveryGuarantees from './delivery-guarantees/index';
import * as deployATinyApp from './deploy-a-tiny-app/index';
import * as disasterRecovery from './disaster-recovery/index';
import * as distributedLocking from './distributed-locking/index';
import * as dns from './dns/index';
import * as eventSourcingAndCqrs from './event-sourcing-and-cqrs/index';
import * as evictionPolicies from './eviction-policies/index';
import * as failureDetection from './failure-detection/index';
import * as gracefulDegradation from './graceful-degradation/index';
import * as httpVersions from './http-versions/index';
import * as idempotency from './idempotency/index';
import * as indexes from './indexes/index';
import * as kafkaInternals from './kafka-internals/index';
import * as latencyNumbers from './latency-numbers/index';
import * as leasesAndSplitBrain from './leases-and-split-brain/index';
import * as loadBalancers from './load-balancers/index';
import * as monolithVsMicroservices from './monolith-vs-microservices/index';
import * as multiRegion from './multi-region/index';
import * as multiTenancy from './multi-tenancy/index';
import * as networksAndAddresses from './networks-and-addresses/index';
import * as oauthAndOidc from './oauth-and-oidc/index';
import * as observability from './observability/index';
import * as outboxPattern from './outbox-pattern/index';
import * as paginationAndFiltering from './pagination-and-filtering/index';
import * as processesAndThreads from './processes-and-threads/index';
import * as pushVsPull from './push-vs-pull/index';
import * as queuesVsStreams from './queues-vs-streams/index';
import * as quorums from './quorums/index';
import * as rateLimiting from './rate-limiting/index';
import * as readingARequestPath from './reading-a-request-path/index';
import * as rebalancingAtScale from './rebalancing-at-scale/index';
import * as replication from './replication/index';
import * as requestLifecycle from './request-lifecycle/index';
import * as retriesAndTimeouts from './retries-and-timeouts/index';
import * as sagas from './sagas/index';
import * as secretsAndKeys from './secrets-and-keys/index';
import * as serverless from './serverless/index';
import * as serviceMesh from './service-mesh/index';
import * as sharding from './sharding/index';
import * as singlePointsOfFailure from './single-points-of-failure/index';
import * as slosAndErrorBudgets from './slos-and-error-budgets/index';
import * as spottingTheBottleneck from './spotting-the-bottleneck/index';
import * as statelessServices from './stateless-services/index';
import * as supplyChainSecurity from './supply-chain-security/index';
import * as tcpAndTls from './tcp-and-tls/index';
import * as thinkingInScale from './thinking-in-scale/index';
import * as transactionsAndIsolation from './transactions-and-isolation/index';
import * as verticalVsHorizontal from './vertical-vs-horizontal/index';
import * as watchItFallOver from './watch-it-fall-over/index';
import * as webhooksAndCallbacks from './webhooks-and-callbacks/index';
import * as websocketsAndStreaming from './websockets-and-streaming/index';
import * as whatADatabaseDoes from './what-a-database-does/index';
import * as whatIsAServer from './what-is-a-server/index';
import * as whatTheCloudIs from './what-the-cloud-is/index';
import * as whyCache from './why-cache/index';
import * as workloadIdentity from './workload-identity/index';

export const compositions = {
  'add-a-cache': addACache,
  'add-a-database': addADatabase,
  'analytical-storage': analyticalStorage,
  'api-design-principles': apiDesignPrinciples,
  'api-gateways': apiGateways,
  'api-styles': apiStyles,
  'authn-vs-authz': authnVsAuthz,
  'autoscaling': autoscaling,
  'availability-and-nines': availabilityAndNines,
  'back-of-envelope': backOfEnvelope,
  'backpressure': backpressure,
  'batch-vs-stream': batchVsStream,
  'bloom-filters': bloomFilters,
  'boxes-and-arrows': boxesAndArrows,
  'cache-invalidation': cacheInvalidation,
  'cache-stampedes': cacheStampedes,
  'cache-strategies': cacheStrategies,
  'cache-tiers': cacheTiers,
  'cap-and-pacelc': capAndPacelc,
  'cdns': cdns,
  'cell-based-architecture': cellBasedArchitecture,
  'change-data-capture': changeDataCapture,
  'chaos-engineering': chaosEngineering,
  'circuit-breakers': circuitBreakers,
  'clients-and-requests': clientsAndRequests,
  'clocks-and-ordering': clocksAndOrdering,
  'consensus-raft': consensusRaft,
  'consistency-models': consistencyModels,
  'consistent-hashing': consistentHashing,
  'data-locality': dataLocality,
  'data-residency': dataResidency,
  'database-families': databaseFamilies,
  'dead-letter-queues': deadLetterQueues,
  'delivery-guarantees': deliveryGuarantees,
  'deploy-a-tiny-app': deployATinyApp,
  'disaster-recovery': disasterRecovery,
  'distributed-locking': distributedLocking,
  'dns': dns,
  'event-sourcing-and-cqrs': eventSourcingAndCqrs,
  'eviction-policies': evictionPolicies,
  'failure-detection': failureDetection,
  'graceful-degradation': gracefulDegradation,
  'http-versions': httpVersions,
  'idempotency': idempotency,
  'indexes': indexes,
  'kafka-internals': kafkaInternals,
  'latency-numbers': latencyNumbers,
  'leases-and-split-brain': leasesAndSplitBrain,
  'load-balancers': loadBalancers,
  'monolith-vs-microservices': monolithVsMicroservices,
  'multi-region': multiRegion,
  'multi-tenancy': multiTenancy,
  'networks-and-addresses': networksAndAddresses,
  'oauth-and-oidc': oauthAndOidc,
  'observability': observability,
  'outbox-pattern': outboxPattern,
  'pagination-and-filtering': paginationAndFiltering,
  'processes-and-threads': processesAndThreads,
  'push-vs-pull': pushVsPull,
  'queues-vs-streams': queuesVsStreams,
  'quorums': quorums,
  'rate-limiting': rateLimiting,
  'reading-a-request-path': readingARequestPath,
  'rebalancing-at-scale': rebalancingAtScale,
  'replication': replication,
  'request-lifecycle': requestLifecycle,
  'retries-and-timeouts': retriesAndTimeouts,
  'sagas': sagas,
  'secrets-and-keys': secretsAndKeys,
  'serverless': serverless,
  'service-mesh': serviceMesh,
  'sharding': sharding,
  'single-points-of-failure': singlePointsOfFailure,
  'slos-and-error-budgets': slosAndErrorBudgets,
  'spotting-the-bottleneck': spottingTheBottleneck,
  'stateless-services': statelessServices,
  'supply-chain-security': supplyChainSecurity,
  'tcp-and-tls': tcpAndTls,
  'thinking-in-scale': thinkingInScale,
  'transactions-and-isolation': transactionsAndIsolation,
  'vertical-vs-horizontal': verticalVsHorizontal,
  'watch-it-fall-over': watchItFallOver,
  'webhooks-and-callbacks': webhooksAndCallbacks,
  'websockets-and-streaming': websocketsAndStreaming,
  'what-a-database-does': whatADatabaseDoes,
  'what-is-a-server': whatIsAServer,
  'what-the-cloud-is': whatTheCloudIs,
  'why-cache': whyCache,
  'workload-identity': workloadIdentity,
} satisfies Record<string, LessonComposition>;

export type CompositionId = keyof typeof compositions;
