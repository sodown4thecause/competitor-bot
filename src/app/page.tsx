import { ResearchForm } from '@/components/research-form';

export default function Home() {
  return (
    <main className="min-h-screen p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Competitive Research Agent</h1>
      <p className="text-gray-600 mb-8">
        Analyze your competitors with AI-powered research. Enter company names and research goals to get started.
      </p>
      <ResearchForm />
    </main>
  );
}
