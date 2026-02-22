import { NextRequest, NextResponse } from 'next/server';
import { runResearchFlow } from '@/lib/research-controller';
import { companyInputSchema } from '@/lib/schema';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { companyNames, goal, autoDiscover } = companyInputSchema.parse(body);

    const companies = companyNames.map(name => ({ id: crypto.randomUUID(), name }));
    
    const { result, outputs } = await runResearchFlow(companies);

    return NextResponse.json({
      success: true,
      data: {
        result: {
          ...result,
          citations: result.citations.map(c => ({
            ...c,
            confidence: Math.round(c.confidence * 100) / 100,
          })),
        },
        outputs,
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 400 }
    );
  }
}
