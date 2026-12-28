import type { Metadata } from 'next';
import NestHome from '@/components/nestjs/nest-home';

export const metadata: Metadata = {
  title: '4TECH Engineering: Technology That Shapes Tomorrow.',
  description: 'Independent engineering practice in Tamil Nadu, India. Embedded systems, robotics, RF instrumentation, prototype development and practical learning.',
  alternates: { canonical: '/' },
};

export default function Home() {
  return <NestHome />;
}
