'use client';

import { useState } from 'react';
import { Message } from '@/types/message';
import MessageDetail from './MessageDetail';

interface MessagesTableProps {
  messages: Message[];
  onApprove: (messageId: string) => void;
}

export default function MessagesTable({ messages, onApprove }: MessagesTableProps) {
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  if (messages.length === 0) {
    return (
      <div className="p-8 text-center text-gray-500">
        No messages found. Trigger the n8n workflow to generate messages.
      </div>
    );
  }

  const getStatusBadge = (status: Message['status']) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-blue-100 text-blue-800',
      sent: 'bg-green-100 text-green-800',
    };

    return (
      <span
        className={`px-2 py-1 text-xs font-medium rounded-full ${styles[status]}`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              User
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Email
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Message
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Created
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {messages.map((message) => (
            <tr key={message.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">
                  {message.userName}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm text-gray-500">{message.userEmail}</div>
              </td>
              <td className="px-6 py-4">
                <button
                  onClick={() => setSelectedMessage(message)}
                  className="text-sm text-gray-900 max-w-md truncate hover:text-blue-600 hover:underline text-left"
                >
                  {message.message}
                </button>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                {getStatusBadge(message.status)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {new Date(message.createdAt).toLocaleString()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                {message.status === 'pending' && (
                  <button
                    onClick={() => onApprove(message.id)}
                    className="text-blue-600 hover:text-blue-900 font-medium"
                  >
                    Approve & Send
                  </button>
                )}
                {message.status === 'approved' || message.status === 'sent' ? (
                  <span className="text-gray-400">Sent</span>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {selectedMessage && (
        <MessageDetail
          message={selectedMessage}
          onClose={() => setSelectedMessage(null)}
          onApprove={onApprove}
        />
      )}
    </div>
  );
}

