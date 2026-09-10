import { Composition } from 'remotion';
import { FPS, HEIGHT, WIDTH } from './lib/constants';
import type { LessonComposition } from './lib/composition';
import { compositions } from './compositions/registry.generated';

/**
 * One composition per lesson, id === slug. The registry is generated from the
 * compositions directory (`pnpm gen:compositions`) so adding a lesson never
 * means editing a file that another module's worker is also editing.
 */
export function RemotionRoot() {
  return (
    <>
      {(Object.entries(compositions) as [string, LessonComposition][]).map(([id, mod]) => (
        <Composition
          key={id}
          id={id}
          component={mod.default}
          durationInFrames={mod.durationInFrames}
          fps={FPS}
          width={WIDTH}
          height={HEIGHT}
        />
      ))}
    </>
  );
}
