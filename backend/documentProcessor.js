const { BlobServiceClient } = require('@azure/storage-blob');
const { OpenAIEmbeddings } = require('@langchain/openai');
const { RecursiveCharacterTextSplitter } = require('langchain/text_splitter');
const { Document } = require('langchain/document');
const pdf = require('pdf-parse');
const mammoth = require('mammoth');
const { parse } = require('csv-parse/sync');

class DocumentProcessor {
    constructor() {
        // Initialize Azure OpenAI embeddings
        this.embeddings = new OpenAIEmbeddings({
            azureOpenAIApiKey: process.env.AZURE_OPENAI_API_KEY,
            azureOpenAIApiInstanceName: process.env.AZURE_OPENAI_ENDPOINT.replace('https://', '').replace('.cognitiveservices.azure.com', ''),
            azureOpenAIApiDeploymentName: process.env.AZURE_OPENAI_EMBEDDING_MODEL,
            azureOpenAIApiVersion: process.env.AZURE_OPENAI_API_VERSION,
        });

        // Initialize Azure Storage client
        this.blobServiceClient = BlobServiceClient.fromConnectionString(
            process.env.AZURE_STORAGE_CONNECTION_STRING
        );
        this.containerClient = this.blobServiceClient.getContainerClient(
            process.env.AZURE_STORAGE_CONTAINER
        );

        // Initialize text splitter
        this.textSplitter = new RecursiveCharacterTextSplitter({
            chunkSize: 1000,
            chunkOverlap: 200,
        });
    }

    async processDocument(fileBuffer, fileName, fileType) {
        try {
            console.log(`Processing document: ${fileName}, type: ${fileType}`);

            // Store the original file in Azure Storage
            const fileBlobUrl = await this.storeOriginalFile(fileBuffer, fileName);

            // Extract text based on file type
            let text;
            switch (fileType) {
                case 'pdf':
                    text = await this.extractTextFromPDF(fileBuffer);
                    break;
                case 'docx':
                    text = await this.extractTextFromDOCX(fileBuffer);
                    break;
                case 'csv':
                    text = await this.extractTextFromCSV(fileBuffer);
                    break;
                case 'txt':
                    text = fileBuffer.toString('utf-8');
                    break;
                default:
                    text = fileBuffer.toString('utf-8');
            }

            // Split text into chunks
            const docs = await this.textSplitter.splitDocuments([
                new Document({ pageContent: text, metadata: { source: fileName } })
            ]);

            // Generate embeddings and store in Azure Storage
            const processedChunks = [];
            for (const doc of docs) {
                const embedding = await this.embeddings.embedQuery(doc.pageContent);
                
                // Store chunk in Azure Storage
                const chunkId = `${fileName}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                await this.storeChunk(chunkId, {
                    content: doc.pageContent,
                    embedding: embedding,
                    metadata: {
                        ...doc.metadata,
                        chunkId: chunkId,
                        fileName: fileName,
                        fileType: fileType,
                        timestamp: new Date().toISOString(),
                        blobUrl: fileBlobUrl
                    }
                });

                processedChunks.push({
                    chunkId,
                    content: doc.pageContent,
                    metadata: doc.metadata
                });
            }

            console.log(`Processed ${processedChunks.length} chunks from ${fileName}`);
            return processedChunks;

        } catch (error) {
            console.error(`Error processing document ${fileName}:`, error);
            throw error;
        }
    }

    async extractTextFromPDF(buffer) {
        const data = await pdf(buffer);
        return data.text;
    }

    async extractTextFromDOCX(buffer) {
        const result = await mammoth.extractRawText({ buffer });
        return result.value;
    }

    async extractTextFromCSV(buffer) {
        const text = buffer.toString('utf-8');
        const records = parse(text, {
            columns: true,
            skip_empty_lines: true
        });
        
        // Convert CSV records to readable text
        return records.map(record => 
            Object.entries(record)
                .map(([key, value]) => `${key}: ${value}`)
                .join(', ')
        ).join('\n');
    }

    async storeOriginalFile(fileBuffer, fileName) {
        try {
            const blobName = `uploads/${fileName}`;
            const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);
            
            await blockBlobClient.upload(
                fileBuffer,
                fileBuffer.length
            );

            return `/api/files/${fileName}`;
        } catch (error) {
            console.error(`Error storing original file ${fileName}:`, error);
            throw error;
        }
    }

    async storeChunk(chunkId, chunkData) {
        try {
            const blobName = `chunks/${chunkId}.json`;
            const blockBlobClient = this.containerClient.getBlockBlobClient(blobName);
            
            await blockBlobClient.upload(
                JSON.stringify(chunkData),
                Buffer.byteLength(JSON.stringify(chunkData))
            );

            return blobName;
        } catch (error) {
            console.error(`Error storing chunk ${chunkId}:`, error);
            throw error;
        }
    }

    async searchSimilarDocuments(query, maxResults = 10) {
        try {
            // Generate embedding for the query
            const queryEmbedding = await this.embeddings.embedQuery(query);
            
            // Search for similar chunks with relevance filtering
            const similarChunks = await this.searchChunks(queryEmbedding, maxResults);
            
            // Apply smart filtering based on relevance and query complexity
            const filteredChunks = this.filterRelevantChunks(similarChunks, query);
            
            return filteredChunks.map(chunk => new Document({
                pageContent: chunk.content,
                metadata: chunk.metadata
            }));
        } catch (error) {
            console.error('Error searching similar documents:', error);
            throw error;
        }
    }

    filterRelevantChunks(chunks, query) {
        if (chunks.length === 0) return [];
        
        // Calculate relevance threshold based on query complexity
        const queryComplexity = this.calculateQueryComplexity(query);
        let relevanceThreshold = 0.3; // Base threshold
        
        // Adjust threshold based on query complexity
        if (queryComplexity === 'simple') {
            relevanceThreshold = 0.5; // Higher threshold for simple queries
        } else if (queryComplexity === 'complex') {
            relevanceThreshold = 0.2; // Lower threshold for complex queries
        }
        
        // Filter chunks by relevance threshold
        const relevantChunks = chunks.filter(chunk => chunk.similarity >= relevanceThreshold);
        
        // Deduplicate by document source
        const uniqueDocs = this.deduplicateByDocument(relevantChunks);
        
        // Limit results based on query complexity
        let maxCitations;
        if (queryComplexity === 'simple') {
            maxCitations = 1; // Simple queries get 0-1 citations
        } else if (queryComplexity === 'medium') {
            maxCitations = 3; // Medium queries get 1-3 citations
        } else {
            maxCitations = 5; // Complex queries get 2-5 citations
        }
        
        return uniqueDocs.slice(0, maxCitations);
    }

    calculateQueryComplexity(query) {
        const words = query.toLowerCase().split(/\s+/);
        const wordCount = words.length;
        
        // Simple queries: short, greetings, basic questions
        if (wordCount <= 3 ||
            query.includes('hello') ||
            query.includes('hi') ||
            query.includes('hey') ||
            query.includes('how are you')) {
            return 'simple';
        }
        
        // Complex queries: long, specific, multiple concepts
        if (wordCount >= 8 ||
            query.includes('compare') ||
            query.includes('analyze') ||
            query.includes('summarize') ||
            query.includes('explain in detail') ||
            query.includes('what are the') && words.length > 5) {
            return 'complex';
        }
        
        // Medium queries: everything else
        return 'medium';
    }

    deduplicateByDocument(chunks) {
        const seenDocs = new Map();
        const uniqueChunks = [];
        
        for (const chunk of chunks) {
            const docKey = chunk.metadata.fileName + '_' + chunk.metadata.source;
            
            // Allow up to 2 chunks from the same document if they have different content
            if (!seenDocs.has(docKey)) {
                seenDocs.set(docKey, [chunk]);
                uniqueChunks.push(chunk);
            } else {
                const existingChunks = seenDocs.get(docKey);
                // Only add if content is significantly different (based on similarity threshold)
                const isDifferent = existingChunks.every(existing =>
                    this.cosineSimilarity(
                        chunk.embedding,
                        existing.embedding
                    ) < 0.9 // If similarity < 90%, consider it different content
                );
                
                if (isDifferent && existingChunks.length < 2) {
                    existingChunks.push(chunk);
                    uniqueChunks.push(chunk);
                }
            }
        }
        
        return uniqueChunks;
    }

    async searchChunks(queryEmbedding, k) {
        // This is a simplified search - in production you'd want to use
        // a proper vector index. For now, we'll load all chunks and compute similarity.
        const allChunks = await this.getAllChunks();
        
        // Compute cosine similarity
        const chunksWithSimilarity = allChunks.map(chunk => ({
            ...chunk,
            similarity: this.cosineSimilarity(queryEmbedding, chunk.embedding)
        }));

        // Sort by similarity and return top k
        return chunksWithSimilarity
            .sort((a, b) => b.similarity - a.similarity)
            .slice(0, k);
    }

    async getAllChunks() {
        const chunks = [];
        
        try {
            // List all blobs in the chunks directory
            for await (const blob of this.containerClient.listBlobsFlat({ prefix: 'chunks/' })) {
                if (blob.name.endsWith('.json')) {
                    const blockBlobClient = this.containerClient.getBlockBlobClient(blob.name);
                    const downloadResponse = await blockBlobClient.download();
                    const content = await this.streamToBuffer(downloadResponse.readableStreamBody);
                    const chunkData = JSON.parse(content.toString());
                    chunks.push(chunkData);
                }
            }
        } catch (error) {
            console.error('Error loading chunks from storage:', error);
        }

        return chunks;
    }

    cosineSimilarity(a, b) {
        if (!a || !b || a.length !== b.length) return 0;
        
        const dotProduct = a.reduce((sum, val, i) => sum + val * b[i], 0);
        const magnitudeA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
        const magnitudeB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
        
        return dotProduct / (magnitudeA * magnitudeB);
    }

    async streamToBuffer(readableStream) {
        return new Promise((resolve, reject) => {
            const chunks = [];
            readableStream.on('data', (data) => {
                chunks.push(data instanceof Buffer ? data : Buffer.from(data));
            });
            readableStream.on('end', () => {
                resolve(Buffer.concat(chunks));
            });
            readableStream.on('error', reject);
        });
    }

    async clearDocuments() {
        try {
            // Delete all chunk blobs
            for await (const blob of this.containerClient.listBlobsFlat({ prefix: 'chunks/' })) {
                await this.containerClient.deleteBlob(blob.name);
            }
            console.log('All documents cleared from storage');
        } catch (error) {
            console.error('Error clearing documents:', error);
            throw error;
        }
    }
}

module.exports = DocumentProcessor;