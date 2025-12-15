import { NextRequest, NextResponse } from "next/server";
import { getMessages, addMessage } from "@/lib/messages-store";

export async function GET() {
  try {
    console.log("Fetching messages from Supabase...");
    const messages = await getMessages();
    console.log(`Found ${messages.length} messages`);
    return NextResponse.json({
      success: true,
      messages,
    });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to fetch messages",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log("Received message from n8n:", JSON.stringify(body, null, 2));

    // This endpoint receives messages from n8n webhook
    const messageData = {
      userName: body.userName || body.user?.name || "Unknown",
      userEmail: body.userEmail || body.user?.email || "",
      message: body.message || "",
      status: "pending" as const,
      userData: body.userData || body.user || {},
    };

    console.log(
      "Processing message data:",
      JSON.stringify(messageData, null, 2)
    );
    const message = await addMessage(messageData);
    console.log("Message stored successfully:", message.id);

    return NextResponse.json({
      success: true,
      message: "Message stored successfully",
      data: message,
    });
  } catch (error) {
    console.error("Error storing message:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : "Failed to store message",
      },
      { status: 500 }
    );
  }
}
