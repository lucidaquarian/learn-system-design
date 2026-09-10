'use client';

import { WidgetPlaceholder } from './WidgetPlaceholder';
import type { StaticFrameProps } from '../anim/clock';

export type BackpressureSimProps = StaticFrameProps;

/** Catalog stub. Owner is assigned in PROGRESS.md; the first module that needs
 *  this widget implements it in place of the placeholder. */
export function BackpressureSim(props: BackpressureSimProps) {
  return <WidgetPlaceholder name="BackpressureSim" {...props} />;
}
