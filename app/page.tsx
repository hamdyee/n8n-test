"use client";

import { useEffect, useState, useCallback } from "react";
import { Toaster, toast } from "react-hot-toast";
import StepIndicator from "@/components/StepIndicator";
import UsersTable from "@/components/UsersTable";
import MessagesTable from "@/components/MessagesTable";
import { User } from "@/types/user";
import { Message } from "@/types/message";

type Step = 1 | 2 | 3 | 4;

export default function Dashboard() {
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [users, setUsers] = useState<User[]>([]);
  const [selectedUserIds, setSelectedUserIds] = useState<Set<string>>(
    new Set()
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch users
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/users");
      if (!response.ok) {
        throw new Error("Failed to fetch users");
      }
      const data = await response.json();
      setUsers(data.users || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch messages
  const fetchMessages = async () => {
    try {
      const response = await fetch("/api/messages");
      if (!response.ok) {
        throw new Error("Failed to fetch messages");
      }
      const data = await response.json();
      setMessages(data.messages || []);
      if (data.messages && data.messages.length > 0) {
        setCurrentStep(3);
      }
    } catch (err) {
      console.error("Error fetching messages:", err);
    }
  };

  // Check for workflow completion
  const checkWorkflowCompletion = useCallback(async () => {
    try {
      const response = await fetch("/api/workflow-complete");
      if (response.ok) {
        const data = await response.json();
        if (data.status?.completed) {
          toast.success(
            data.status.message || "Messages generated successfully!"
          );
          setCurrentStep(3);
          fetchMessages();
          setGenerating(false);
        }
      }
    } catch (err) {
      console.error("Error checking workflow completion:", err);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
    fetchMessages();
  }, []);

  // Poll for workflow completion when generating
  useEffect(() => {
    if (generating) {
      const interval = setInterval(checkWorkflowCompletion, 2000); // Check every 2 seconds
      return () => clearInterval(interval);
    }
  }, [generating, checkWorkflowCompletion]);

  const handleSelectionChange = (userId: string, selected: boolean) => {
    setSelectedUserIds((prev) => {
      const newSet = new Set(prev);
      if (selected) {
        newSet.add(userId);
      } else {
        newSet.delete(userId);
      }
      return newSet;
    });
  };

  const handleSelectAll = (selected: boolean) => {
    if (selected) {
      setSelectedUserIds(new Set(users.map((user) => user.id)));
    } else {
      setSelectedUserIds(new Set());
    }
  };

  const handleGenerateMessages = async () => {
    if (selectedUserIds.size === 0) {
      toast.error("Please select at least one user");
      return;
    }

    try {
      setGenerating(true);
      setCurrentStep(2);
      toast.loading("Generating personalized messages...", {
        id: "generating",
      });

      // Trigger n8n workflow via webhook
      const response = await fetch("/api/trigger-workflow", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userIds: Array.from(selectedUserIds),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to trigger workflow");
      }

      toast.loading("Workflow started. Waiting for completion...", {
        id: "generating",
      });

      // Start polling for completion
      // The workflow will call /api/workflow-complete when done
    } catch (err) {
      setGenerating(false);
      setCurrentStep(1);
      toast.error(
        err instanceof Error ? err.message : "Failed to trigger workflow",
        {
          id: "generating",
        }
      );
      console.error("Error triggering workflow:", err);
    }
  };

  const handleApprove = async (messageId: string) => {
    try {
      const response = await fetch("/api/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ messageId }),
      });

      if (!response.ok) {
        throw new Error("Failed to approve message");
      }

      const data = await response.json();

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId
            ? { ...msg, status: "sent", sentAt: data.sentAt }
            : msg
        )
      );

      toast.success("Message approved and sent successfully!");
      setCurrentStep(4);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to approve message"
      );
      console.error("Error approving message:", err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <Toaster position="top-right" />
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Marketing Automation Dashboard
          </h1>
          <p className="text-gray-600">
            Select users, generate personalized messages, and approve to send
          </p>
        </div>

        <StepIndicator currentStep={currentStep} />

        {/* Step 1: Select Users */}
        {currentStep === 1 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Select Users
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  {selectedUserIds.size} user
                  {selectedUserIds.size !== 1 ? "s" : ""} selected
                </p>
              </div>
              <button
                onClick={handleGenerateMessages}
                disabled={selectedUserIds.size === 0 || generating}
                className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
                Generate Messages with AI
              </button>
            </div>

            {loading && (
              <div className="p-8 text-center text-gray-500">
                Loading users...
              </div>
            )}

            {error && (
              <div className="p-8 text-center text-red-600">
                Error: {error}
                <button
                  onClick={fetchUsers}
                  className="ml-4 text-blue-600 hover:underline"
                >
                  Retry
                </button>
              </div>
            )}

            {!loading && !error && (
              <UsersTable
                users={users}
                selectedUserIds={selectedUserIds}
                onSelectionChange={handleSelectionChange}
                onSelectAll={handleSelectAll}
              />
            )}
          </div>
        )}

        {/* Step 2: Generating Messages */}
        {currentStep === 2 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Generating Personalized Messages
              </h2>
              <p className="text-gray-600">
                AI is creating personalized messages for {selectedUserIds.size}{" "}
                user
                {selectedUserIds.size !== 1 ? "s" : ""}...
              </p>
              <p className="text-sm text-gray-500 mt-2">
                This may take a few moments. Please wait.
              </p>
            </div>
          </div>
        )}

        {/* Step 3: Review & Approve */}
        {currentStep === 3 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Generated Messages
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Review and approve messages to send
                </p>
              </div>
              <button
                onClick={() => {
                  setCurrentStep(1);
                  setSelectedUserIds(new Set());
                }}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Select New Users
              </button>
            </div>

            {messages.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No messages found. Generate messages first.
              </div>
            ) : (
              <MessagesTable messages={messages} onApprove={handleApprove} />
            )}
          </div>
        )}

        {/* Step 4: Sent */}
        {currentStep === 4 && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
                <svg
                  className="w-8 h-8 text-green-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                Messages Sent Successfully!
              </h2>
              <p className="text-gray-600 mb-6">
                All approved messages have been sent to the recipients.
              </p>
              <button
                onClick={() => {
                  setCurrentStep(1);
                  setSelectedUserIds(new Set());
                  fetchMessages();
                }}
                className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                Start New Campaign
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
