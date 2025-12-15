import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userIds } = body;

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0) {
      return NextResponse.json(
        { success: false, error: 'User IDs are required' },
        { status: 400 }
      );
    }

    // Get n8n webhook URL from environment
    // Use host.docker.internal for Docker, or your n8n URL
    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL || 'http://localhost:5678/webhook';
    const workflowTriggerUrl = `${n8nWebhookUrl}/trigger-workflow`;

    // Trigger n8n workflow with selected user IDs
    const response = await fetch(workflowTriggerUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userIds,
        trigger: 'webhook',
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('n8n webhook error:', errorText);
      throw new Error('Failed to trigger n8n workflow');
    }

    const data = await response.json();

    return NextResponse.json({
      success: true,
      message: 'Workflow triggered successfully',
      executionId: data.executionId,
    });
  } catch (error) {
    console.error('Error triggering workflow:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to trigger workflow',
      },
      { status: 500 }
    );
  }
}

