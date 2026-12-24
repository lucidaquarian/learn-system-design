// GENERATED FILE — do not edit by hand.
// Run `pnpm gen:compositions` after adding or removing a composition.
import type { LessonComposition } from '../lib/composition';
import * as addACache from './add-a-cache/index';
import * as addADatabase from './add-a-database/index';
import * as boxesAndArrows from './boxes-and-arrows/index';
import * as clientsAndRequests from './clients-and-requests/index';
import * as consistentHashing from './consistent-hashing/index';
import * as deployATinyApp from './deploy-a-tiny-app/index';
import * as networksAndAddresses from './networks-and-addresses/index';
import * as processesAndThreads from './processes-and-threads/index';
import * as readingARequestPath from './reading-a-request-path/index';
import * as spottingTheBottleneck from './spotting-the-bottleneck/index';
import * as watchItFallOver from './watch-it-fall-over/index';
import * as whatADatabaseDoes from './what-a-database-does/index';
import * as whatIsAServer from './what-is-a-server/index';
import * as whatTheCloudIs from './what-the-cloud-is/index';

export const compositions = {
  'add-a-cache': addACache,
  'add-a-database': addADatabase,
  'boxes-and-arrows': boxesAndArrows,
  'clients-and-requests': clientsAndRequests,
  'consistent-hashing': consistentHashing,
  'deploy-a-tiny-app': deployATinyApp,
  'networks-and-addresses': networksAndAddresses,
  'processes-and-threads': processesAndThreads,
  'reading-a-request-path': readingARequestPath,
  'spotting-the-bottleneck': spottingTheBottleneck,
  'watch-it-fall-over': watchItFallOver,
  'what-a-database-does': whatADatabaseDoes,
  'what-is-a-server': whatIsAServer,
  'what-the-cloud-is': whatTheCloudIs,
} satisfies Record<string, LessonComposition>;

export type CompositionId = keyof typeof compositions;
