# RAG Storage Assistant

> **Built by Damilola Onadeinde**  
> *DevOps Engineer & AI Specialist*

A powerful Retrieval-Augmented Generation (RAG) system that allows you to upload documents and ask questions about their content using natural language. Built with React, TypeScript, Node.js, LangChain, and Azure OpenAI, featuring a modern ChatGPT-style UI with advanced citation and document viewing capabilities.

## 🎯 Project Purpose

This project enables intelligent document analysis through a conversational AI interface. Users can upload PDF documents, which are automatically processed, chunked, and embedded using LangChain. The system then provides accurate, context-aware answers to questions about the document content, complete with citations and page references.

![alt text](image.png)
![alt text](image-1.png)
![alt text](image-2.png)

## ✨ Key Features

### 🤖 Advanced RAG Pipeline
- **Document Processing**: Automatic PDF parsing, text extraction, and intelligent chunking with LangChain
- **Smart Embeddings**: Uses Azure OpenAI embeddings for semantic search and similarity matching
- **Vector Storage**: Azure Storage Account for persistent vector storage with cosine similarity search
- **Citation System**: Clickable citations with realistic page numbers and document references

### 💬 Modern Chat Interface
- **ChatGPT-Style UI**: Clean, modern interface with user messages on right, AI responses on left
- **Real-time Document Upload**: Drag-and-drop file upload with automatic processing
- **Citation Display**: Clickable citations that open the referenced document sections
- **Document Viewer**: Integrated PDF viewer with page navigation and citation highlighting
- **Markdown Rendering**: Rich text formatting for AI responses with code blocks and lists
- **Responsive Design**: Works seamlessly on desktop and mobile devices

### 🔍 Smart Document Analysis
- **Intelligent Chunking**: LangChain-based text splitting with overlap for context preservation
- **Query Complexity Analysis**: Smart citation selection based on query complexity
- **Document Deduplication**: Prevents redundant citations while maintaining relevance
- **Multi-document Support**: Process and query multiple documents simultaneously

## 🏗️ Architecture Overview

```
RAG Storage Assistant
├── Frontend (React + TypeScript + Vite)
│   ├── ChatGPT-style UI components
│   ├── Real-time chat interface with citations
│   ├── Document viewer with page navigation
│   ├── File upload and processing status
│   └── Responsive design system
├── Backend (Node.js + Express)
│   ├── LangChain document processing pipeline
│   ├── Azure OpenAI embeddings and GPT-4 integration
│   ├── Azure Storage Account integration for vector storage
│   ├── Vector similarity search with cosine distance
│   ├── Citation generation with page references
│   └── REST API endpoints
└── AI Services
    ├── Azure OpenAI (GPT-4 & Embeddings)
    ├── Azure Storage Account (Vector Storage)
    ├── LangChain for document processing
    └── Vector similarity search algorithms
```

## 🎨 UI Components Built

### Core Chat Interface Components

#### [`ChatMessages.tsx`](frontend/src/pages/rag-chat/components/ChatMessages.tsx)
- **Purpose**: Renders the main chat conversation with citations
- **Features**:
  - User messages displayed on right with gray bubbles
  - AI responses on left with clean, unbubbled layout
  - Clickable citation links with hover effects
  - Markdown rendering with syntax highlighting
  - Loading states with animated indicators

#### [`ChatInput.tsx`](frontend/src/pages/rag-chat/components/ChatInput.tsx)
- **Purpose**: Message input and file upload interface
- **Features**:
  - Clean white background with subtle borders
  - Auto-expanding text area
  - File upload integration with drag-drop
  - Send button with proper disabled states
  - Keyboard shortcuts (Enter to send, Shift+Enter for new line)

#### [`WelcomeScreen.tsx`](frontend/src/pages/rag-chat/components/WelcomeScreen.tsx)
- **Purpose**: Initial screen with example queries
- **Features**:
  - Centered ChatGPT logo
  - Example query cards with hover effects
  - 2-column responsive grid layout
  - Clean, minimal design

#### [`ChatHeader.tsx`](frontend/src/pages/rag-chat/components/ChatHeader.tsx)
- **Purpose**: Top navigation bar
- **Features**:
  - Clean white header with simple title
  - Sidebar toggle button
  - New chat button
  - Minimal, distraction-free design

#### [`DocumentViewer.tsx`](frontend/src/pages/rag-chat/components/DocumentViewer.tsx)
- **Purpose**: PDF document viewing with citation navigation
- **Features**:
  - Fixed right-side panel layout
  - PDF iframe embedding with page controls
  - Citation highlighting and navigation
  - Responsive sizing and scroll behavior
  - Document metadata display

### File Management Components

#### [`FileUpload.tsx`](frontend/src/pages/rag-chat/components/FileUpload.tsx)
- **Purpose**: File selection and drag-drop interface
- **Features**:
  - Drag and drop file upload
  - Click to select files
  - Multiple file support
  - File type validation (PDF focus)
  - Visual feedback during drag operations

#### [`UploadedFiles.tsx`](frontend/src/pages/rag-chat/components/UploadedFiles.tsx)
- **Purpose**: Display and manage uploaded files
- **Features**:
  - File cards with type-specific icons
  - Upload progress indicators
  - File removal functionality
  - Status indicators (uploading, completed, error)
  - File size and name display

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ installed
- Azure OpenAI service deployed
- PDF documents to analyze

### Required Azure Services

- Azure OpenAI service with:
  - GPT-4 deployment
  - Text embedding model (text-embedding-ada-002 or similar)
- Azure Storage Account for vector storage

### Installation & Setup

1. **Clone and Install Dependencies**

```bash
# Navigate to project directory
cd rag-storage-assistant

# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd frontend
npm install
cd ..
```

2. **Configure Environment Variables**

Create a `.env` file in the `backend` directory:

```properties
# Azure OpenAI Configuration
AZURE_OPENAI_API_KEY=your-openai-key
AZURE_OPENAI_ENDPOINT=https://your-openai-endpoint.cognitiveservices.azure.com
AZURE_OPENAI_API_VERSION=2025-01-01-preview
AZURE_OPENAI_DEPLOYMENT_NAME=gpt-4
AZURE_OPENAI_EMBEDDING_DEPLOYMENT=text-embedding-ada-002

# Application Configuration
PORT=3001
NODE_ENV=development
LOG_LEVEL=info

# Azure Storage Account Configuration
AZURE_STORAGE_CONNECTION_STRING=your-storage-connection-string
AZURE_STORAGE_CONTAINER_NAME=vector-store

# File Upload Configuration
MAX_FILE_SIZE=50MB
SUPPORTED_FILE_TYPES=pdf,doc,docx,txt
```

3. **Start the Application**

```bash
# Start both frontend and backend (recommended for development)
npm run dev

# Or start individually:
# Backend only
npm run backend

# Frontend only  
npm run frontend

# Production build and start
npm run build
npm start
```

4. **Access the Application**

Open your browser and navigate to `http://localhost:3000`

## 💬 Example Usage

### Document Upload
1. Drag and drop a PDF file into the chat interface
2. Wait for the document to be processed (chunking and embedding)
3. Start asking questions about the document content

### Sample Queries
- "What is the main topic of this document?"
- "Summarize the key findings from the research paper"
- "What are the three main recommendations mentioned?"
- "Explain the methodology used in this study"
- "What data sources were referenced?"

### Citation Features
- Click on citation numbers in AI responses to jump to relevant document sections
- Use the document viewer to navigate through pages
- Citations show realistic page numbers based on document structure

## 📁 Project Structure

```
rag-storage-assistant/
├── frontend/                    # React + TypeScript frontend
│   ├── src/
│   │   ├── pages/rag-chat/      # Main RAG chat interface
│   │   │   ├── components/      # UI components
│   │   │   │   ├── ChatMessages.tsx    # Message rendering with citations
│   │   │   │   ├── ChatInput.tsx       # Input and file upload
│   │   │   │   ├── WelcomeScreen.tsx   # Landing screen
│   │   │   │   ├── ChatHeader.tsx      # Top navigation
│   │   │   │   ├── DocumentViewer.tsx  # PDF viewer with citations
│   │   │   │   ├── FileUpload.tsx      # File upload interface
│   │   │   │   └── UploadedFiles.tsx   # File management
│   │   │   ├── page.tsx        # Main chat page
│   │   │   └── types.ts        # TypeScript definitions
│   │   └── App.tsx             # Root component
├── backend/                    # Node.js + Express backend
│   ├── server.js              # Express server with file serving
│   ├── chatService.js         # Main chat and RAG logic
│   ├── documentProcessor.js   # LangChain document processing
│   └── package.json           # Backend dependencies
├── package.json               # Root project configuration
└── README.md                  # Project documentation
```

## 🔧 Configuration Options

### Vector Storage Settings

Configure Azure Storage Account integration in backend services:

```javascript
const storageConfig = {
  connectionString: process.env.AZURE_STORAGE_CONNECTION_STRING,
  containerName: process.env.AZURE_STORAGE_CONTAINER_NAME,
  vectorIndexName: 'document-vectors'
};
```

### Document Processing Settings

Configure chunking parameters in [`documentProcessor.js`](backend/documentProcessor.js):

```javascript
const chunkingConfig = {
  chunkSize: 1000,
  chunkOverlap: 200,
  separators: ['\n\n', '\n', '.', '!', '?', ' ', '']
};
```

### Citation Settings

Adjust citation behavior in [`chatService.js`](backend/chatService.js):

```javascript
const citationConfig = {
  maxCitations: 3,
  similarityThreshold: 0.7,
  enableSmartFiltering: true
};
```

### UI Customization

The ChatGPT-style interface can be customized through:
- Tailwind CSS classes in component files
- Color schemes in the design system
- Layout adjustments in component structures
- Citation display styling in ChatMessages component

## 🛠️ Troubleshooting

### Common Issues

**"Document Upload Fails"**
- Verify backend upload endpoint is running on port 3001
- Check file size limits and supported types
- Ensure Azure OpenAI credentials are correct

**"Citations Not Displaying"**
- Check citation filtering logic in frontend components
- Verify document processing completed successfully
- Ensure similarity threshold is appropriately set

**"OpenAI Connection Failed"**
- Verify OpenAI endpoint and API key in backend `.env`
- Check deployment name matches your Azure OpenAI deployment
- Ensure API version is supported

**"UI Not Loading Properly"**
- Ensure both frontend (port 3000) and backend (port 3001) are running
- Check browser console for JavaScript errors
- Verify all dependencies are installed

## 🔒 Security Best Practices

1. **Never commit `.env` files** - Add to `.gitignore`
2. **Use Azure Key Vault** for production credential management
3. **Validate file uploads** to prevent security risks
4. **Implement proper CORS** for frontend-backend communication
5. **Use HTTPS** in production environments
6. **Sanitize user inputs** to prevent injection attacks

## 🚢 Deployment

### Local Development
```bash
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

### Docker Deployment
```bash
# Build and run with Docker
docker build -t rag-storage-assistant .
docker run -p 3000:3000 rag-storage-assistant
```

### Azure App Service
```bash
az webapp up --name rag-storage-assistant --resource-group your-rg --runtime "NODE|18-lts"
```

## 🤝 Contributing

Areas for improvement and contribution:
- Enhanced document type support (Word, Excel, PowerPoint)
- Advanced citation algorithms with better page number accuracy
- Multi-language document support
- Batch document processing
- Enhanced vector storage with persistent databases
- User authentication and document access control
- Performance optimizations for large document collections

## ☕ Support the Developer

If you find this project helpful and would like to support my work, consider buying me a coffee!

[![Buy Me A Coffee](https://img.shields.io/badge/Buy%20Me%20A%20Coffee-Support%20My%20Work-orange?style=for-the-badge&logo=buymeacoffee)](https://buymeacoffee.com/devopswithdami)

Your support helps me continue creating open-source tools and improving this project!

## 👨‍💻 About the Developer

**Damilola Onadeinde**  
*DevOps/AI Engineer | Cloud Infrastructure Specialist | Open Source Contributor*

Connect with me:
- GitHub: [@damsconas](https://github.com/damsconas)
- LinkedIn: [Damilola Onadeinde](https://linkedin.com/in/damilola-onadeinde)
- Portfolio: [devopswithdami.com](https://devopswithdami.com)
- YouTube: [devopswithdami](https://youtube.com/@devopswithdami)

## 📝 License

MIT License - feel free to use for personal or commercial projects.

## 🆘 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review Azure OpenAI service documentation
3. Verify LangChain compatibility with your document types
4. Check server logs for detailed error messages

## 🎉 What's Next?

- Add support for additional document formats (Word, Excel, PowerPoint)
- Implement persistent vector storage with databases
- Add user authentication and document sharing
- Create document collections and folders
- Implement advanced search filters and metadata
- Add export functionality for chat conversations
- Create customizable citation formats
- Implement document version control
- Add collaborative features for team usage

---

*Built with ❤️ by Damilola Onadeinde | [Support my work](https://buymeacoffee.com/devopswithdami)*