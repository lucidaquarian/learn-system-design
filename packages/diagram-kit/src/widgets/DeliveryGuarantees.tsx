'use client';

import { WidgetPlaceholder } from './WidgetPlaceholder';
import type { StaticFrameProps } from '../anim/clock';

export type DeliveryGuaranteesProps = StaticFrameProps;

/** Catalog stub. Owner is assigned in PROGRESS.md; the first module that needs
 *  this widget implements it in place of the placeholder. */
export function DeliveryGuarantees(props: DeliveryGuaranteesProps) {
  return <WidgetPlaceholder name="DeliveryGuarantees" {...props} />;
}
