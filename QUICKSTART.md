# Quick Start Guide

Get the PDF Rule Checker up and running in 5 minutes!

## Prerequisites Check

✅ Node.js installed (v18+)
✅ Ollama installed and running
✅ Ollama model downloaded (llama3.1 or mistral)

## Step-by-Step Setup

### 1. Install Ollama Model (if not done)

```bash
ollama pull llama3.1
```

### 2. Setup Backend

```bash
cd backend
npm install
cp .env.example .env  # On Windows: copy .env.example .env
```

### 3. Setup Frontend

```bash
cd ../frontend
npm install
```

### 4. Start Everything

**Terminal 1 - Backend:**
```bash
cd backend
npm start
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### 5. Open Browser

Navigate to: `http://localhost:3000`

## Test It Out

1. Upload a PDF file
2. Enter a rule like: "Document must contain a date"
3. Click "Check Document"
4. View results!

## Troubleshooting

**Ollama not responding?**
```bash
ollama list  # Check if model is installed
```

**Port already in use?**
- Backend: Change `PORT` in `backend/.env`
- Frontend: Change port in `frontend/vite.config.js`

**Module not found?**
```bash
# In backend folder
npm install

# In frontend folder  
npm install
```

---

That's it! You're ready to check PDFs against rules! 🚀

