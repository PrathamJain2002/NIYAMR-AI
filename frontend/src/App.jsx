import { useState } from 'react'
import './App.css'

function App() {
  const [pdfFile, setPdfFile] = useState(null)
  const [rules, setRules] = useState(['', '', ''])
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file && file.type === 'application/pdf') {
      setPdfFile(file)
      setError('')
    } else {
      setError('Please upload a valid PDF file')
      setPdfFile(null)
    }
  }

  const handleRuleChange = (index, value) => {
    const newRules = [...rules]
    newRules[index] = value
    setRules(newRules)
  }

  const handleCheck = async () => {
    // Validate inputs
    if (!pdfFile) {
      setError('Please upload a PDF file')
      return
    }

    const validRules = rules.filter(rule => rule.trim() !== '')
    if (validRules.length === 0) {
      setError('Please enter at least one rule')
      return
    }

    setLoading(true)
    setError('')
    setResults([])

    try {
      const formData = new FormData()
      formData.append('pdf', pdfFile)
      formData.append('rules', JSON.stringify(validRules))

      // Use relative path to leverage Vite proxy
      const response = await fetch('/api/check', {
        method: 'POST',
        body: formData
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to check document')
      }

      const data = await response.json()
      setResults(data.results || [])
    } catch (err) {
      setError(err.message || 'An error occurred while checking the document')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    return status === 'pass' ? '#10b981' : '#ef4444'
  }

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return '#10b981'
    if (confidence >= 50) return '#f59e0b'
    return '#ef4444'
  }

  return (
    <div className="app">
      <div className="container">
        <header>
          <h1>PDF Rule Checker</h1>
          <p>Upload a PDF and define rules to check compliance</p>
        </header>

        <div className="upload-section">
          <div className="upload-box">
            <label htmlFor="pdf-upload" className="upload-label">
              {pdfFile ? pdfFile.name : 'Choose PDF File'}
            </label>
            <input
              id="pdf-upload"
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              className="file-input"
            />
          </div>
        </div>

        <div className="rules-section">
          <h2>Enter Rules (up to 3)</h2>
          {rules.map((rule, index) => (
            <div key={index} className="rule-input-group">
              <label htmlFor={`rule-${index}`}>Rule {index + 1}:</label>
              <input
                id={`rule-${index}`}
                type="text"
                value={rule}
                onChange={(e) => handleRuleChange(index, e.target.value)}
                placeholder={`Enter rule ${index + 1} (e.g., "Document must contain a signature")`}
                className="rule-input"
              />
            </div>
          ))}
        </div>

        <button
          onClick={handleCheck}
          disabled={loading || !pdfFile}
          className="check-button"
        >
          {loading ? 'Checking...' : 'Check Document'}
        </button>

        {error && <div className="error-message">{error}</div>}

        {results.length > 0 && (
          <div className="results-section">
            <h2>Results</h2>
            <div className="table-container">
              <table className="results-table">
                <thead>
                  <tr>
                    <th>Rule</th>
                    <th>Status</th>
                    <th>Evidence</th>
                    <th>Reasoning</th>
                    <th>Confidence</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((result, index) => (
                    <tr key={index}>
                      <td className="rule-cell">{result.rule}</td>
                      <td>
                        <span
                          className="status-badge"
                          style={{ backgroundColor: getStatusColor(result.status) }}
                        >
                          {result.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="evidence-cell">{result.evidence}</td>
                      <td className="reasoning-cell">{result.reasoning}</td>
                      <td>
                        <span
                          className="confidence-badge"
                          style={{ backgroundColor: getConfidenceColor(result.confidence) }}
                        >
                          {result.confidence}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App

