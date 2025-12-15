import { NextRequest, NextResponse } from 'next/server';
import { getMessage, updateMessage } from '@/lib/messages-store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messageId } = body;

    if (!messageId) {
      return NextResponse.json(
        { success: false, error: 'Message ID is required' },
        { status: 400 }
      );
    }

    // Find the message
    const message = await getMessage(messageId);

    if (!message) {
      return NextResponse.json(
        { success: false, error: 'Message not found' },
        { status: 404 }
      );
    }

    if (message.status !== 'pending') {
      return NextResponse.json(
        { success: false, error: 'Message already processed' },
        { status: 400 }
      );
    }

    // Call n8n webhook to send the message
    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL || 'http://localhost:5678/webhook';
    const approveWebhookUrl = `${n8nWebhookUrl}/approve-and-send`;

    try {
      const n8nResponse = await fetch(approveWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: message.id,
          userName: message.userName,
          userEmail: message.userEmail,
          message: message.message,
          userData: message.userData,
        }),
      });

      if (!n8nResponse.ok) {
        throw new Error('Failed to send message via n8n');
      }

      const n8nData = await n8nResponse.json();

      // Update message status
      const updatedMessage = await updateMessage(messageId, {
        status: 'sent',
        sentAt: new Date().toISOString(),
      });

      return NextResponse.json({
        success: true,
        message: 'Message approved and sent successfully',
        sentAt: updatedMessage?.sentAt,
        n8nResponse: n8nData,
      });
    } catch (n8nError) {
      console.error('Error calling n8n webhook:', n8nError);
      // Still mark as approved even if n8n fails (for retry later)
      await updateMessage(messageId, { status: 'approved' });
      const updatedMessage = await getMessage(messageId);
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to send message. Please check n8n configuration.',
          message: updatedMessage,
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error approving message:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to approve message' },
      { status: 500 }
    );
  }
}

