import type { Metadata } from 'next';
import WorkbenchClient from '@/components/workbench/workbench-client';
import { WorkbenchShell } from '@/components/workbench/workbench-shell';

export const metadata: Metadata = { title: 'Devtools | Architecture Workspace', description: 'Validate a directed system architecture, render its components and export a typed JSON or TypeScript contract.', alternates: { canonical: '/tools/devtools' } };
export default function DevtoolsPage() { return <WorkbenchShell current="devtools" title="Make the connections explicit." description="Map components, interfaces and data paths. Validate the structure, inspect the architecture and export a portable system definition."><WorkbenchClient kind="devtools"/></WorkbenchShell>; }
