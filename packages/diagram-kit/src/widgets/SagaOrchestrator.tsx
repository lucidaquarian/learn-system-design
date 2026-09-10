'use client';

import { WidgetPlaceholder } from './WidgetPlaceholder';
import type { StaticFrameProps } from '../anim/clock';

export type SagaOrchestratorProps = StaticFrameProps;

/** Catalog stub. Owner is assigned in PROGRESS.md; the first module that needs
 *  this widget implements it in place of the placeholder. */
export function SagaOrchestrator(props: SagaOrchestratorProps) {
  return <WidgetPlaceholder name="SagaOrchestrator" {...props} />;
}
