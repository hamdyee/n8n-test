import { NextRequest, NextResponse } from 'next/server';

// Store completion status for polling
let completionStatus: {
  completed: boolean;
  message: string;
  timestamp: string;
} | null = null;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log('Workflow completion received:', body);

    completionStatus = {
      completed: true,
      message: body.message || 'Workflow completed successfully',
      timestamp: body.timestamp || new Date().toISOString(),
    };

    // Clear status after 30 seconds
    setTimeout(() => {
      completionStatus = null;
    }, 30000);

    return NextResponse.json({
      success: true,
      message: 'Completion status updated',
    });
  } catch (error) {
    console.error('Error in POST /api/workflow-complete:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update completion status',
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      success: true,
      status: completionStatus,
    });
  } catch (error) {
    console.error('Error in GET /api/workflow-complete:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to get completion status',
      },
      { status: 500 }
    );
  }
}


