import pdfParse from 'pdf-parse';
import axios from 'axios';

// Ollama API configuration
const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama2:latest';

/**
 * Extract text from PDF buffer
 */
async function extractPdfText(pdfBuffer) {
  try {
    const data = await pdfParse(pdfBuffer);
    return data.text;
  } catch (error) {
    throw new Error(`Failed to extract text from PDF: ${error.message}`);
  }
}

/**
 * Call Ollama API to check a single rule
 */
async function checkRuleWithOllama(documentText, rule) {
  // Truncate document if too long (keep first 8000 chars to avoid timeout)
  const maxDocLength = 8000;
  const truncatedDoc = documentText.length > maxDocLength 
    ? documentText.substring(0, maxDocLength) + '...[truncated]'
    : documentText;
  
  const prompt = `You are an expert document auditor. Analyze the document and check if it meets the rule. Respond ONLY with valid JSON, no other text.

Document:
${truncatedDoc}

Rule: "${rule}"

Return JSON:
{
  "rule": "${rule}",
  "status": "pass" or "fail",
  "evidence": "1 sentence from document",
  "reasoning": "short explanation",
  "confidence": number between 0 and 100
}`;

  try {
    const response = await axios.post(
      `${OLLAMA_URL}/api/generate`,
      {
        model: OLLAMA_MODEL,
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.3,
          top_p: 0.9
        }
      },
      {
        timeout: 120000 // 120 seconds timeout (2 minutes) for large documents
      }
    );

    // Extract JSON from response
    let responseText = response.data.response || '';
    
    // Try to extract JSON from the response
    // Ollama might return text with JSON embedded
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      responseText = jsonMatch[0];
    }

    // Parse JSON response
    let result;
    try {
      result = JSON.parse(responseText);
    } catch (parseError) {
      // If parsing fails, try to construct a valid response
      console.warn('Failed to parse JSON, constructing fallback response');
      result = {
        rule: rule,
        status: 'fail',
        evidence: 'Unable to parse response',
        reasoning: 'LLM response was not in valid JSON format',
        confidence: 0
      };
    }

    // Validate and normalize result
    return {
      rule: result.rule || rule,
      status: (result.status || 'fail').toLowerCase(),
      evidence: result.evidence || 'No evidence found',
      reasoning: result.reasoning || 'No reasoning provided',
      confidence: Math.max(0, Math.min(100, parseInt(result.confidence) || 0))
    };
  } catch (error) {
    console.error('Ollama API error:', error);
    
    // Provide more detailed error messages
    let errorMessage = 'Unknown error';
    if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
      errorMessage = 'Cannot connect to Ollama. Please ensure Ollama is running on http://localhost:11434';
    } else if (error.code === 'ECONNABORTED' || error.message.includes('timeout')) {
      errorMessage = 'Request timed out. The document may be too large or the model is taking too long. Try using a smaller model or reducing document size.';
    } else if (error.response) {
      // HTTP error response
      errorMessage = `Ollama API returned ${error.response.status}: ${error.response.statusText}`;
      if (error.response.data && error.response.data.error) {
        errorMessage += ` - ${error.response.data.error}`;
      }
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    throw new Error(`Failed to check rule with Ollama: ${errorMessage}`);
  }
}

/**
 * Main check document handler
 */
export async function checkDocument(req, res, next) {
  try {
    // Validate request
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file uploaded' });
    }

    if (!req.body.rules) {
      return res.status(400).json({ error: 'No rules provided' });
    }

    // Parse rules
    let rules;
    try {
      rules = JSON.parse(req.body.rules);
    } catch (error) {
      return res.status(400).json({ error: 'Invalid rules format. Expected JSON array' });
    }

    if (!Array.isArray(rules) || rules.length === 0) {
      return res.status(400).json({ error: 'Rules must be a non-empty array' });
    }

    if (rules.length > 3) {
      return res.status(400).json({ error: 'Maximum 3 rules allowed' });
    }

    console.log(`📄 Processing PDF with ${rules.length} rule(s)...`);

    // Extract text from PDF
    const documentText = await extractPdfText(req.file.buffer);
    
    if (!documentText || documentText.trim().length === 0) {
      return res.status(400).json({ error: 'PDF appears to be empty or text extraction failed' });
    }

    console.log(`✅ Extracted ${documentText.length} characters from PDF`);

    // Check each rule with Ollama
    const results = [];
    for (let i = 0; i < rules.length; i++) {
      const rule = rules[i].trim();
      if (rule === '') continue;

      console.log(`🔍 Checking rule ${i + 1}: "${rule}"`);
      
      try {
        const result = await checkRuleWithOllama(documentText, rule);
        results.push(result);
        console.log(`✅ Rule ${i + 1} checked: ${result.status}`);
      } catch (error) {
        console.error(`❌ Error checking rule ${i + 1}:`, error.message);
        results.push({
          rule: rule,
          status: 'fail',
          evidence: 'Error occurred during check',
          reasoning: error.message,
          confidence: 0
        });
      }
    }

    // Return results
    res.json({
      success: true,
      results: results,
      documentLength: documentText.length
    });

  } catch (error) {
    console.error('Error in checkDocument:', error);
    next(error);
  }
}

