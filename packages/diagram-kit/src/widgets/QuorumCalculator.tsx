'use client';

import { WidgetPlaceholder } from './WidgetPlaceholder';
import type { StaticFrameProps } from '../anim/clock';

export type QuorumCalculatorProps = StaticFrameProps;

/** Catalog stub. Owner is assigned in PROGRESS.md; the first module that needs
 *  this widget implements it in place of the placeholder. */
export function QuorumCalculator(props: QuorumCalculatorProps) {
  return <WidgetPlaceholder name="QuorumCalculator" {...props} />;
}
