interface WelcomeScreenProps {
  onExampleClick: (query: string) => void;
}

export default function WelcomeScreen({ onExampleClick }: WelcomeScreenProps) {
  const examples = [
    {
      icon: 'ri-file-text-line',
      text: 'Summarize the main points from the uploaded document',
    },
    {
      icon: 'ri-search-line',
      text: 'Find information about specific topics in the documents',
    },
    {
      icon: 'ri-question-line',
      text: 'Ask questions about the content of your uploaded files',
    },
    {
      icon: 'ri-lightbulb-line',
      text: 'Get insights and analysis from your document collection',
    },
  ];

  return (
    <div className="flex flex-col items-center justify-center h-full px-4 py-12">
      <div className="max-w-3xl w-full">
        {/* Logo and Title */}
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center">
            <i className="ri-file-search-line text-white text-2xl"></i>
          </div>
        </div>

        {/* Welcome Text */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-semibold text-gray-900 mb-4">
            Document Intelligence Assistant
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Upload your documents and ask anything. Get intelligent answers powered by AI that understands your content.
          </p>
        </div>

        {/* Example Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
          {examples.map((example, index) => (
            <button
              key={index}
              onClick={() => onExampleClick(example.text)}
              className="group text-left p-4 rounded-2xl border border-gray-200 hover:bg-gray-50 transition-all duration-200 whitespace-nowrap"
            >
              <div className="flex items-start gap-3">
                <i className={`${example.icon} text-xl text-gray-600 mt-0.5`}></i>
                <span className="text-sm text-gray-700 leading-relaxed whitespace-normal">
                  {example.text}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
