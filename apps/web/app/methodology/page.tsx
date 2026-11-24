import type { Metadata } from 'next';
import { MethodologyContent } from '@/components/methodology/MethodologyContent';

export const metadata: Metadata = {
  title: 'Data & Methodology | Bangladesh Crop Outlook',
  description:
    'Learn how our agricultural forecasts are prepared, data sources, seasonal information, ' +
    'planning guidance, and research methodology across 64 Bangladesh districts.',
};

export default function MethodologyPage() {
  return (
    <main className="w-full min-h-screen py-6 px-4 sm:px-6">
      <MethodologyContent />
    </main>
  );
}
