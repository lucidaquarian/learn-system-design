'use client';

import { WidgetPlaceholder } from './WidgetPlaceholder';
import type { StaticFrameProps } from '../anim/clock';

export type ShardRouterProps = StaticFrameProps;

/** Catalog stub. Owner is assigned in PROGRESS.md; the first module that needs
 *  this widget implements it in place of the placeholder. */
export function ShardRouter(props: ShardRouterProps) {
  return <WidgetPlaceholder name="ShardRouter" {...props} />;
}
