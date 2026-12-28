import type { Metadata } from 'next';
import { ToolsIndex } from '@/components/workbench/workbench-shell';

export const metadata: Metadata = { title: 'Engineering Tools', description: 'Analyse measurements, map system architectures and prepare release handovers with 4TECH engineering tools.', alternates: { canonical: '/tools' } };
export default function ToolsPage() { return <ToolsIndex/>; }
