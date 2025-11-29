import { Citation } from '../types';

interface DocumentViewerProps {
  isOpen: boolean;
  onClose: () => void;
  citation: Citation | null;
}

export default function DocumentViewer({ isOpen, onClose, citation }: DocumentViewerProps) {
  if (!citation) return null;

  const isPDF = citation.blobUrl && citation.documentName?.toLowerCase().endsWith('.pdf');

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/20 z-40 lg:hidden"
          onClick={onClose}
        />
      )}
      
      {/* Document Panel */}
      <div className={`
        fixed right-0 top-0 h-screen w-full lg:w-[500px] bg-white border-l border-gray-200 shadow-2xl z-50
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : 'translate-x-full'}
      `}>
        {/* Header */}
        <div className="h-[145px] border-b border-gray-200 p-4 flex flex-col">
          <div className="flex justify-between items-start mb-3">
            <h3 className="text-lg font-semibold text-gray-900 flex-1 pr-4">
              {citation.documentName || 'Source Document'}
            </h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl font-bold flex-shrink-0"
            >
              ×
            </button>
          </div>
          
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex justify-between">
              <span className="font-medium">Page:</span>
              <span>{citation.pageNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Source:</span>
              <span className="text-right">{citation.location}</span>
            </div>
            {citation.number && (
              <div className="flex justify-between">
                <span className="font-medium">Citation:</span>
                <span className="text-blue-600 font-medium">[{citation.number}]</span>
              </div>
            )}
            {!isPDF && citation.blobUrl && (
              <div className="pt-2">
                <a
                  href={citation.blobUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                >
                  Download File
                </a>
              </div>
            )}
          </div>
        </div>

        {/* Document Content */}
        <div className="h-[calc(100vh-145px)] overflow-auto">
          {isPDF ? (
            <iframe
              src={`${citation.blobUrl}#page=${citation.pageNumber || 1}`}
              className="w-full h-full border-0"
              title={citation.documentName}
              allow="fullscreen"
            />
          ) : (
            <div className="p-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-3">Document Excerpt:</h4>
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {citation.excerpt}
                </p>
              </div>
              
              {citation.blobUrl && (
                <div className="mt-4">
                  <a
                    href={citation.blobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
                  >
                    Download Document
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}