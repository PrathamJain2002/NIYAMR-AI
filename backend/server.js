import express from 'express';
import multer from 'multer';
import cors from 'cors';
import dotenv from 'dotenv';
import { checkDocument } from './routes/check.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  }
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    name: 'PDF Rule Checker API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      'GET /api/health': 'Health check endpoint',
      'POST /api/check': 'Check PDF against rules (requires: pdf file, rules array)'
    },
    ollama: {
      url: process.env.OLLAMA_URL || 'http://localhost:11434',
      model: process.env.OLLAMA_MODEL || 'llama2:latest'
    }
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'PDF Rule Checker API is running' });
});

// Main check endpoint
app.post('/api/check', upload.single('pdf'), checkDocument);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📄 PDF Rule Checker API ready`);
  console.log(`🔗 Ollama endpoint: ${process.env.OLLAMA_URL || 'http://localhost:11434'}`);
});

