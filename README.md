# PDF Rule Checker

A full-stack web application that allows users to upload PDF documents and check them against custom natural-language rules using Ollama LLM running locally.

## 🎯 Features

- **PDF Upload**: Upload PDF files through a clean web interface
- **Custom Rules**: Define up to 3 natural-language rules to check
- **AI-Powered Analysis**: Uses Ollama (llama2:latest/llama3.1/mistral) running locally to analyze documents
- **Smart Processing**: Automatically truncates large documents (8000 chars) to optimize performance
- **Extended Timeout**: 2-minute timeout for processing large documents
- **Detailed Results**: Get comprehensive results including:
  - Rule status (pass/fail)
  - Evidence from the document
  - Reasoning for the decision
  - Confidence score (0-100)

## 📁 Project Structure

```
pdf-rule-checker/
├── frontend/          # React + Vite frontend
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
├── backend/           # Node.js + Express backend
│   ├── routes/
│   │   └── check.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── python/            # Optional PDF extraction script
│   ├── extract.py
│   └── requirements.txt
└── README.md
```

## 🛠 Tech Stack

- **Frontend**: React 18 + Vite
- **Backend**: Node.js + Express
- **PDF Processing**: pdf-parse (Node.js)
- **LLM**: Ollama (local)
- **Styling**: CSS3 with modern gradients

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
2. **Python 3** (optional, for Python PDF extraction) - [Download](https://www.python.org/)
3. **Ollama** - [Download](https://ollama.ai/)

## 🚀 Installation & Setup

### Step 1: Install Ollama

1. Download and install Ollama from [https://ollama.ai/](https://ollama.ai/)
2. Start Ollama service (it should start automatically after installation)

### Step 2: Install Ollama Model

Open a terminal and run one of the following commands to download a model:

```bash
# Using llama2:latest (default, recommended for stability)
ollama pull llama2:latest

# OR using llama3.1 (newer, requires more resources)
ollama pull llama3.1

# OR using mistral (fast and efficient)
ollama pull mistral

# OR using tinyllama (fastest, less accurate)
ollama pull tinyllama:latest
```

Verify the installation:
```bash
ollama list
```

**Note**: The default model is `llama2:latest`. If you use a different model, update the `OLLAMA_MODEL` in `backend/.env`.

### Step 3: Setup Backend

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

4. Edit `.env` file if needed (defaults should work):
```env
PORT=5000
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=llama2:latest
```

**Important**: After creating or modifying the `.env` file, restart the backend server for changes to take effect.

### Step 4: Setup Frontend

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

### Step 5: (Optional) Setup Python Script

If you want to use the Python PDF extraction script:

1. Navigate to the python directory:
```bash
cd python
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

## 🏃 Running the Application

### Terminal 1: Start Backend Server

```bash
cd backend
npm start
```

The backend will start on `http://localhost:5000`

### Terminal 2: Start Frontend Development Server

```bash
cd frontend
npm run dev
```

The frontend will start on `http://localhost:3000`

### Terminal 3: Ensure Ollama is Running

```bash
# Check if Ollama is running
ollama list

# If not running, start it (usually runs automatically)
# On Windows: Check Services or start from Start Menu
# On Mac/Linux: ollama serve
```

## 📖 Usage

1. **Open the application**: Navigate to `http://localhost:3000` in your browser

2. **Upload a PDF**: Click "Choose PDF File" and select a PDF document

3. **Enter Rules**: Fill in up to 3 natural-language rules, for example:
   - "Document must contain a signature"
   - "Total amount must be greater than $1000"
   - "Document must include a date"

4. **Check Document**: Click "Check Document" button

5. **View Results**: The results table will display:
   - **Rule**: The rule that was checked
   - **Status**: PASS or FAIL
   - **Evidence**: Relevant sentence from the document
   - **Reasoning**: Explanation for the decision
   - **Confidence**: Confidence score (0-100%)

## 🔧 Configuration

### Backend Configuration (.env)

```env
PORT=5000                    # Backend server port
OLLAMA_URL=http://localhost:11434  # Ollama API endpoint
OLLAMA_MODEL=llama2:latest   # Model to use (default: llama2:latest)
```

### Available Ollama Models

- `llama2:latest` - **Default**, stable and reliable (3.8 GB)
- `llama2:7b-chat-q2_K` - Smaller, faster version (2.8 GB)
- `tinyllama:latest` - Fastest, less accurate (637 MB) - good for testing
- `llama3.1` - Newer model, requires more resources
- `mistral` - Fast and efficient alternative
- `llama3.2` - Latest version with improved performance

### Performance Notes

- **Document Processing**: Large documents are automatically truncated to 8000 characters to optimize performance
- **Timeout**: Requests have a 2-minute (120 seconds) timeout to handle large documents
- **Model Selection**: Smaller models (tinyllama) are faster but less accurate. Larger models (llama2:latest) are more accurate but slower

## 🧪 API Endpoints

### GET `/`

Root endpoint that returns API information.

**Response:**
```json
{
  "name": "PDF Rule Checker API",
  "version": "1.0.0",
  "status": "running",
  "endpoints": {
    "GET /api/health": "Health check endpoint",
    "POST /api/check": "Check PDF against rules"
  },
  "ollama": {
    "url": "http://localhost:11434",
    "model": "llama2:latest"
  }
}
```

### POST `/api/check`

Check a PDF against rules.

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body:
  - `pdf`: PDF file (max 10MB)
  - `rules`: JSON array of rules (max 3)

**Response:**
```json
{
  "success": true,
  "results": [
    {
      "rule": "Document must contain a signature",
      "status": "pass",
      "evidence": "The document includes a signature at the bottom.",
      "reasoning": "The signature is clearly visible in the document.",
      "confidence": 95
    }
  ],
  "documentLength": 1234
}
```

**Note**: Large documents (>8000 characters) are automatically truncated for optimal performance.

### GET `/api/health`

Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "message": "PDF Rule Checker API is running"
}
```

## 🐛 Troubleshooting

### Ollama Connection Issues

1. **Check if Ollama is running:**
   ```bash
   ollama list
   ```

2. **Verify Ollama URL in `.env`:**
   ```env
   OLLAMA_URL=http://localhost:11434
   ```

3. **Test Ollama API directly:**
   ```bash
   curl http://localhost:11434/api/tags
   ```

### PDF Upload Issues

- Ensure the file is a valid PDF
- Check file size (max 10MB)
- Verify PDF is not password-protected or corrupted

### Model Not Found

If you get a model not found error (404):
```bash
# Pull the default model
ollama pull llama2:latest

# Or pull the model specified in your .env file
ollama pull <model-name>
```

**Important**: After updating the `.env` file with a new model, restart the backend server.

### Timeout Issues

If you encounter timeout errors:
1. **Large Documents**: Documents are automatically truncated to 8000 characters. Very large PDFs may still timeout.
2. **Use Faster Model**: Try `tinyllama:latest` for faster processing (less accurate):
   ```env
   OLLAMA_MODEL=tinyllama:latest
   ```
3. **Increase Timeout**: The timeout is set to 120 seconds (2 minutes). For very large documents, you may need to reduce document size.
4. **Restart Server**: After changing `.env`, always restart the backend server.

### Port Already in Use

If port 5000 or 3000 is already in use:
- Backend: Change `PORT` in `backend/.env` and restart the server
- Frontend: Change port in `frontend/vite.config.js`

### Server Not Picking Up Changes

If changes to `.env` or code aren't taking effect:
1. **Stop the backend server** (Ctrl+C)
2. **Restart it**: `cd backend && npm start`
3. Changes to `.env` require a server restart to take effect

## 📝 Development

### Running in Development Mode

**Backend with auto-reload:**
```bash
cd backend
npm run dev
```

**Frontend:**
```bash
cd frontend
npm run dev
```

### Building for Production

**Frontend:**
```bash
cd frontend
npm run build
```

The built files will be in `frontend/dist/`

## 🎨 Screenshot

![PDF Rule Checker Application](image.png)

*Screenshot attached as `@image.png` inside the repo*


## 📄 License

This project is open source and available for personal and commercial use.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on the repository.

---

**Built with ❤️ using React, Node.js, and Ollama**

