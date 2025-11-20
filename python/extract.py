#!/usr/bin/env python3
"""
Optional PDF text extraction script using PyPDF2
This can be used as an alternative to pdf-parse in Node.js
"""

import sys
import json
from PyPDF2 import PdfReader

def extract_text_from_pdf(pdf_path):
    """
    Extract text from a PDF file
    
    Args:
        pdf_path: Path to the PDF file
        
    Returns:
        str: Extracted text from the PDF
    """
    try:
        reader = PdfReader(pdf_path)
        text = ""
        
        for page in reader.pages:
            text += page.extract_text() + "\n"
        
        return text.strip()
    except Exception as e:
        raise Exception(f"Failed to extract text from PDF: {str(e)}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(json.dumps({"error": "Please provide PDF file path"}))
        sys.exit(1)
    
    pdf_path = sys.argv[1]
    
    try:
        text = extract_text_from_pdf(pdf_path)
        result = {
            "success": True,
            "text": text,
            "length": len(text)
        }
        print(json.dumps(result))
    except Exception as e:
        result = {
            "success": False,
            "error": str(e)
        }
        print(json.dumps(result))
        sys.exit(1)

