require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const ChatService = require('./chatService');

const app = express();
const PORT = process.env.PORT || 3001;

// Initialize chat service
const chatService = new ChatService();

// Configure multer for file uploads
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit
    },
    fileFilter: (req, file, cb) => {
        // Allow specific file types
        const allowedTypes = [
            'application/pdf',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'text/plain',
            'text/csv',
            'application/json'
        ];
        
        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error(`File type ${file.mimetype} not supported. Supported types: PDF, DOCX, TXT, CSV, JSON`), false);
        }
    }
});

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/health', async (req, res) => {
    try {
        const health = await chatService.healthCheck();
        res.json(health);
    } catch (error) {
        res.status(500).json({
            status: 'error',
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

// File upload endpoint
app.post('/api/upload', upload.array('files', 10), async (req, res) => {
    try {
        if (!req.files || req.files.length === 0) {
            return res.status(400).json({
                error: 'No files uploaded'
            });
        }

        const results = [];
        for (const file of req.files) {
            try {
                const result = await chatService.processUploadedFile(
                    file.buffer,
                    file.originalname
                );
                results.push({
                    originalName: file.originalname,
                    uploadStatus: 'success',
                    ...result
                });
            } catch (error) {
                results.push({
                    originalName: file.originalname,
                    uploadStatus: 'error',
                    error: error.message
                });
            }
        }

        res.json({
            message: `Processed ${req.files.length} file(s)`,
            results
        });

    } catch (error) {
        console.error('Upload endpoint error:', error);
        res.status(500).json({
            error: 'Failed to process upload',
            message: error.message
        });
    }
});

// Query endpoint
app.post('/api/query', async (req, res) => {
    const startTime = Date.now();
    
    try {
        const { question } = req.body;
        
        if (!question || !question.trim()) {
            return res.status(400).json({
                error: 'Question is required'
            });
        }

        console.log(`Processing query: "${question}"`);
        
        const result = await chatService.getAnswer(question);
        
        const queryTime = Date.now() - startTime;
        
        res.json({
            ...result,
            metadata: {
                queryTime,
                timestamp: new Date().toISOString(),
                sourcesCount: result.sources.length
            }
        });

    } catch (error) {
        console.error('Error processing query:', error);
        
        res.status(500).json({
            error: 'Failed to process query',
            message: error.message
        });
    }
});

// File serving endpoint
app.get('/api/files/:fileName', async (req, res) => {
    try {
        const fileName = req.params.fileName;
        const blockBlobClient = chatService.documentProcessor.containerClient.getBlockBlobClient(`uploads/${fileName}`);
        
        const downloadResponse = await blockBlobClient.download();
        const readableStream = downloadResponse.readableStreamBody;
        
        // Set appropriate headers for PDF display
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `inline; filename="${fileName}"`);
        
        readableStream.pipe(res);
    } catch (error) {
        console.error('Error serving file:', error);
        res.status(404).json({
            error: 'File not found'
        });
    }
});

// Clear documents endpoint
app.post('/api/clear', async (req, res) => {
    try {
        const result = await chatService.clearDocuments();
        res.json(result);
    } catch (error) {
        console.error('Error clearing documents:', error);
        res.status(500).json({
            error: 'Failed to clear documents',
            message: error.message
        });
    }
});

// List uploaded files endpoint
app.get('/api/files', async (req, res) => {
    try {
        // This would list files from Azure Storage
        // For now, return a placeholder
        res.json({
            files: [],
            message: 'File listing endpoint - to be implemented'
        });
    } catch (error) {
        console.error('Error listing files:', error);
        res.status(500).json({
            error: 'Failed to list files',
            message: error.message
        });
    }
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                error: 'File too large',
                message: 'File size must be less than 10MB'
            });
        }
    }
    
    res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Endpoint not found',
        message: `Route ${req.originalUrl} does not exist`
    });
});

// Start server
app.listen(PORT, async () => {
    console.log(`🚀 RAG Storage Assistant Server running on port ${PORT}`);
    console.log(`📊 Health check: http://localhost:${PORT}/health`);
    console.log(`🔍 Query endpoint: http://localhost:${PORT}/api/query`);
    console.log(`📁 Upload endpoint: http://localhost:${PORT}/api/upload`);
    console.log(`🗑️  Clear endpoint: http://localhost:${PORT}/api/clear`);
    console.log(`📁 Environment: ${process.env.NODE_ENV || 'development'}`);
    
    // Perform initial health check
    try {
        const health = await chatService.healthCheck();
        console.log('✅ Initial health check:', health);
    } catch (error) {
        console.warn('⚠️ Initial health check failed:', error.message);
    }
});

module.exports = app;