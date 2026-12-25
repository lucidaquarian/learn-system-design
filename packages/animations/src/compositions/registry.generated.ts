// GENERATED FILE — do not edit by hand.
// Run `pnpm gen:compositions` after adding or removing a composition.
import type { LessonComposition } from '../lib/composition';
import * as addACache from './add-a-cache/index';
import * as addADatabase from './add-a-database/index';
import * as apiDesignPrinciples from './api-design-principles/index';
import * as apiGateways from './api-gateways/index';
import * as apiStyles from './api-styles/index';
import * as availabilityAndNines from './availability-and-nines/index';
import * as backOfEnvelope from './back-of-envelope/index';
import * as bloomFilters from './bloom-filters/index';
import * as boxesAndArrows from './boxes-and-arrows/index';
import * as cacheInvalidation from './cache-invalidation/index';
import * as cacheStampedes from './cache-stampedes/index';
import * as cacheStrategies from './cache-strategies/index';
import * as cacheTiers from './cache-tiers/index';
import * as cdns from './cdns/index';
import * as clientsAndRequests from './clients-and-requests/index';
import * as consistentHashing from './consistent-hashing/index';
import * as databaseFamilies from './database-families/index';
import * as deployATinyApp from './deploy-a-tiny-app/index';
import * as dns from './dns/index';
import * as evictionPolicies from './eviction-policies/index';
import * as httpVersions from './http-versions/index';
import * as indexes from './indexes/index';
import * as latencyNumbers from './latency-numbers/index';
import * as loadBalancers from './load-balancers/index';
import * as networksAndAddresses from './networks-and-addresses/index';
import * as paginationAndFiltering from './pagination-and-filtering/index';
import * as processesAndThreads from './processes-and-threads/index';
import * as readingARequestPath from './reading-a-request-path/index';
import * as rebalancingAtScale from './rebalancing-at-scale/index';
import * as replication from './replication/index';
import * as requestLifecycle from './request-lifecycle/index';
import * as sharding from './sharding/index';
import * as singlePointsOfFailure from './single-points-of-failure/index';
import * as spottingTheBottleneck from './spotting-the-bottleneck/index';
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

export const compositions = {
  'add-a-cache': addACache,
  'add-a-database': addADatabase,
  'api-design-principles': apiDesignPrinciples,
  'api-gateways': apiGateways,
  'api-styles': apiStyles,
  'availability-and-nines': availabilityAndNines,
  'back-of-envelope': backOfEnvelope,
  'bloom-filters': bloomFilters,
  'boxes-and-arrows': boxesAndArrows,
  'cache-invalidation': cacheInvalidation,
  'cache-stampedes': cacheStampedes,
  'cache-strategies': cacheStrategies,
  'cache-tiers': cacheTiers,
  'cdns': cdns,
  'clients-and-requests': clientsAndRequests,
  'consistent-hashing': consistentHashing,
  'database-families': databaseFamilies,
  'deploy-a-tiny-app': deployATinyApp,
  'dns': dns,
  'eviction-policies': evictionPolicies,
  'http-versions': httpVersions,
  'indexes': indexes,
  'latency-numbers': latencyNumbers,
  'load-balancers': loadBalancers,
  'networks-and-addresses': networksAndAddresses,
  'pagination-and-filtering': paginationAndFiltering,
  'processes-and-threads': processesAndThreads,
  'reading-a-request-path': readingARequestPath,
  'rebalancing-at-scale': rebalancingAtScale,
  'replication': replication,
  'request-lifecycle': requestLifecycle,
  'sharding': sharding,
  'single-points-of-failure': singlePointsOfFailure,
  'spotting-the-bottleneck': spottingTheBottleneck,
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
} satisfies Record<string, LessonComposition>;

export type CompositionId = keyof typeof compositions;
