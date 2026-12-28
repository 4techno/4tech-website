import type { Metadata } from 'next';
import WorkbenchClient from '@/components/workbench/workbench-client';
import { WorkbenchShell } from '@/components/workbench/workbench-shell';

export const metadata: Metadata = { title: 'Observe | Measurement Workspace', description: 'Import engineering measurements, inspect a plotted trace and calculate summary statistics in your browser.', alternates: { canonical: '/tools/observe' } };
export default function ObservePage() { return <WorkbenchShell current="observe" title="Observe the data." description="A focused measurement workspace. Inspect your own CSV trace, compare sample values and export validated data."><WorkbenchClient kind="observe"/></WorkbenchShell>; }
