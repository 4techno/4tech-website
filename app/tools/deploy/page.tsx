import type { Metadata } from 'next';
import WorkbenchClient from '@/components/workbench/workbench-client';
import { WorkbenchShell } from '@/components/workbench/workbench-shell';

export const metadata: Metadata = { title: 'Deploy, mau! | Release Workspace', description: 'Document release scope, test evidence, security review and delivery notes in an exportable handover manifest.', alternates: { canonical: '/tools/deploy' } };
export default function DeployPage() { return <WorkbenchShell current="deploy" title="A release worth handing over." description="Collect the decisions and checks that belong with your build. Prepare a release record with explicit readiness gates."><WorkbenchClient kind="deploy"/></WorkbenchShell>; }
