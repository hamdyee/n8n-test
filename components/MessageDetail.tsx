'use client';

import { Message } from '@/types/message';

interface MessageDetailProps {
  message: Message;
  onClose: () => void;
  onApprove: (id: string) => void;
}

export default function MessageDetail({ message, onClose, onApprove }: MessageDetailProps) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-900">Message Details</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-500">User Name</label>
            <p className="mt-1 text-gray-900">{message.userName}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Email</label>
            <p className="mt-1 text-gray-900">{message.userEmail}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Message</label>
            <div className="mt-1 p-4 bg-gray-50 rounded-md text-gray-900 whitespace-pre-wrap">
              {message.message}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Status</label>
            <p className="mt-1">
              <span
                className={`px-2 py-1 text-xs font-medium rounded-full ${
                  message.status === 'pending'
                    ? 'bg-yellow-100 text-yellow-800'
                    : message.status === 'approved'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-green-100 text-green-800'
                }`}
              >
                {message.status.charAt(0).toUpperCase() + message.status.slice(1)}
              </span>
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-500">Created At</label>
            <p className="mt-1 text-gray-900">
              {new Date(message.createdAt).toLocaleString()}
            </p>
          </div>
          {message.sentAt && (
            <div>
              <label className="text-sm font-medium text-gray-500">Sent At</label>
              <p className="mt-1 text-gray-900">
                {new Date(message.sentAt).toLocaleString()}
              </p>
            </div>
          )}
        </div>
        <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
          >
            Close
          </button>
          {message.status === 'pending' && (
            <button
              onClick={() => {
                onApprove(message.id);
                onClose();
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Approve & Send
            </button>
          )}
        </div>
      </div>
    </div>
  );
}


