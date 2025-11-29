import { useState, useRef, useEffect } from 'react';
import FileUpload from './FileUpload';
import UploadedFiles from './UploadedFiles';
import type { UploadedFile } from '../types';

interface ChatInputProps {
  onSendMessage: (message: string, files?: UploadedFile[]) => void;
  onUploadComplete: (uploadResults: any[]) => void;
  isLoading: boolean;
}

export default function ChatInput({ onSendMessage, onUploadComplete, isLoading }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [message]);

  const handleFileSelect = async (files: File[]) => {
    const newFiles: UploadedFile[] = files.map(file => ({
      id: `${Date.now()}-${Math.random()}`,
      name: file.name,
      size: file.size,
      type: file.type,
      status: 'uploading' as const,
      progress: 0
    }));

    setUploadedFiles(prev => [...prev, ...newFiles]);

    // Upload files to server via backend API
    for (const newFile of newFiles) {
      await uploadToServer(newFile, files.find(f => f.name === newFile.name)!);
    }
  };

  const uploadToServer = async (file: UploadedFile, originalFile: File) => {
    try {
      const formData = new FormData();
      formData.append('files', originalFile);

      // Update progress to show upload starting
      setUploadedFiles(prev =>
        prev.map(f =>
          f.id === file.id ? { ...f, progress: 10 } : f
        )
      );

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.statusText}`);
      }

      const result = await response.json();
      const uploadResult = result.results.find((r: any) => r.originalName === file.name);

      if (uploadResult && uploadResult.uploadStatus === 'success') {
        // Mark as completed with actual blob URL
        setUploadedFiles(prev =>
          prev.map(f =>
            f.id === file.id
              ? {
                  ...f,
                  status: 'completed' as const,
                  progress: 100,
                  blobUrl: uploadResult.blobUrl || `/api/files/${file.name}`
                }
              : f
          )
        );
        
        // Call the upload complete callback with all results
        if (onUploadComplete) {
          onUploadComplete(result.results);
        }
      } else {
        throw new Error(uploadResult?.error || 'Upload failed');
      }

    } catch (error) {
      console.error('Upload failed:', error);
      setUploadedFiles(prev =>
        prev.map(f =>
          f.id === file.id
            ? { ...f, status: 'error' as const }
            : f
        )
      );
    }
  };

  const handleRemoveFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleSubmit = async () => {
    if ((message.trim() || uploadedFiles.length > 0) && !isLoading && !isUploading) {
      // Upload pending files first
      const pendingFiles = uploadedFiles.filter(f => f.status === 'pending');
      if (pendingFiles.length > 0) {
        setIsUploading(true);
        
        try {
          // Upload all pending files
          for (const file of pendingFiles) {
            const originalFile = pendingFiles.find(f => f.name === file.name);
            if (originalFile) {
              await uploadToServer(file, originalFile as any);
            }
          }
        } catch (error) {
          console.error('File upload failed:', error);
        } finally {
          setIsUploading(false);
        }
      }

      // Only send message if there are completed files or text content
      const completedFiles = uploadedFiles.filter(f => f.status === 'completed');
      if (message.trim() || completedFiles.length > 0) {
        onSendMessage(message, completedFiles.length > 0 ? completedFiles : undefined);
        setMessage('');
        setUploadedFiles([]);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const hasUploadingFiles = uploadedFiles.some(f => f.status === 'uploading');

  return (
    <div className="border-t border-gray-200 bg-white p-4">
      <div className="max-w-3xl mx-auto">
        <div className="relative bg-white rounded-xl p-3 border border-gray-300 transition-all duration-300 shadow-sm">
          <UploadedFiles files={uploadedFiles} onRemove={handleRemoveFile} />
          
          <div className="flex items-end gap-3">
            <FileUpload onFileSelect={handleFileSelect} disabled={isLoading || isUploading || hasUploadingFiles} />
            
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Upload documents and ask anything about your content..."
              disabled={isLoading || isUploading || hasUploadingFiles}
              className="flex-1 bg-transparent text-gray-900 placeholder-gray-500 resize-none outline-none max-h-32 min-h-[24px] py-2 px-2"
              rows={1}
              style={{ maxHeight: '120px' }}
            />
            
            <button
              onClick={handleSubmit}
              disabled={isLoading || isUploading || hasUploadingFiles || (!message.trim() && uploadedFiles.length === 0)}
              className="w-10 h-10 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 rounded-xl flex items-center justify-center transition-all duration-300 cursor-pointer disabled:cursor-not-allowed flex-shrink-0 shadow-sm hover:shadow-md"
            >
              <i className={`ri-send-plane-fill text-white ${isLoading ? 'animate-pulse' : ''}`}></i>
            </button>
          </div>
        </div>
        
        <p className="text-xs text-gray-500 text-center mt-3">
          Press <kbd className="px-2 py-1 bg-gray-100 rounded border border-gray-300 text-gray-600">Enter</kbd> to send,
          <kbd className="px-2 py-1 bg-gray-100 rounded border border-gray-300 text-gray-600 ml-1">Shift + Enter</kbd> for new line
        </p>
      </div>
    </div>
  );
}