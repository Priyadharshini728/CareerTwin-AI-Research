import { NextResponse } from 'next/server';
import { getSupabaseConfig } from '@/lib/supabase/client';
import { getAIServiceConfig } from '@/lib/ai/client';

export async function GET() {
  const supabase = getSupabaseConfig();
  const ai = getAIServiceConfig();

  return NextResponse.json({
    status: 'operational',
    service: 'CareerTwin AI — Evidence-Driven Digital Career Twin Prototype',
    phase: 'foundation',
    timestamp: new Date().toISOString(),
    integrations: {
      supabase: {
        configured: supabase.isConfigured,
      },
      aiService: {
        configured: ai.isConfigured,
        model: ai.model,
        embeddingsModel: ai.embeddingsModel,
      },
    },
  });
}
