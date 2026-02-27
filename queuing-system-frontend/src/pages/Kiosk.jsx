import { useState, useEffect, useRef } from 'react'
import { generateTicket, verifySecurityCode } from '../api'

const IDLE_TIMEOUT = 30000 // 30 seconds of inactivity returns to welcome screen

function Kiosk() {
  const [step, setStep] = useState('welcome') // welcome | select-service | select-priority | select-window | security-code | ticket-result
  const [serviceType, setServiceType] = useState(null)
  const [priorityType, setPriorityType] = useState(null)
  const [selectedWindow, setSelectedWindow] = useState(null)
  const [ticket, setTicket] = useState(null)
  const [securityCode, setSecurityCode] = useState('')
  const [securityName, setSecurityName] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const idleTimer = useRef(null)

  // Auto-return to welcome screen after inactivity
  useEffect(() => {
    const resetTimer = () => {
      if (idleTimer.current) clearTimeout(idleTimer.current)
      if (step !== 'welcome') {
        idleTimer.current = setTimeout(() => {
          handleReset()
          setStep('welcome')
        }, IDLE_TIMEOUT)
      }
    }

    window.addEventListener('pointerdown', resetTimer)
    window.addEventListener('pointermove', resetTimer)
    resetTimer()

    return () => {
      window.removeEventListener('pointerdown', resetTimer)
      window.removeEventListener('pointermove', resetTimer)
      if (idleTimer.current) clearTimeout(idleTimer.current)
    }
  }, [step])

  const handleServiceSelect = (type) => {
    setServiceType(type)
    setStep('select-priority')
    setError('')
  }

  const handlePrioritySelect = (priority) => {
    setPriorityType(priority)
    setError('')
    if (serviceType === 'RT') {
      // Registrar service - show window selection
      setStep('select-window')
      return
    }
    
    if (priority === 'P') {
      // Priority requires security code — go to security code step
      setStep('security-code')
      return
    }

    // Normal ticket for cashier — generate immediately (pass null for priority_type)
    generateTicketImmediate(null)
  }

  const generateTicketImmediate = async (priorityTypeParam = null, securityCodeOverride = null) => {
    setLoading(true)
    try {
      const data = await generateTicket(serviceType, priorityTypeParam, securityCodeOverride, selectedWindow)
      if (data.ticket) {
        setTicket(data.ticket)
        setStep('ticket-result')
      } else {
        setError(data.message || 'Error generating ticket')
      }
    } catch (err) {
      setError('Error generating ticket. Is the backend running?')
    }
    setLoading(false)
  }

  const handleWindowSelect = async (window) => {
    setSelectedWindow(window)
    setError('')
    
    if (priorityType === 'P') {
      // Priority requires security code
      setStep('security-code')
    } else {
      // Normal priority - generate ticket immediately (pass null for priority_type)
      generateTicketImmediate(null)
    }
  }

  const handleSecuritySubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      // First verify the security code
      const verifyData = await verifySecurityCode(securityCode)
      if (!verifyData.valid) {
        setError(verifyData.message || 'Invalid security code')
        setLoading(false)
        return
      }

      setSecurityName(verifyData.security_user)

      // Code is valid — generate priority ticket (pass 'P' for priority_type)
      generateTicketImmediate('P', securityCode)
    } catch (err) {
      setError('Error generating ticket. Is the backend running?')
      setLoading(false)
    }
  }

  const handleReset = () => {
    setStep('select-service')
    setServiceType(null)
    setPriorityType(null)
    setSelectedWindow(null)
    setTicket(null)
    setSecurityCode('')
    setSecurityName('')
    setError('')
  }

  const handleTapToBegin = () => {
    setStep('select-service')
  }

  return (
    <div className={`kiosk-page ${step === 'welcome' ? 'kiosk-welcome-active' : ''}`}>
      {step === 'welcome' && (
        <div className="kiosk-splash" onClick={handleTapToBegin}>
          <div className="splash-bg">
            <img src="/loa-logo.png" alt="Lyceum of Alabang" />
          </div>
          <div className="splash-content">
            <h1 className="splash-title">Lyceum of Alabang</h1>
            <p className="splash-subtitle">Queue Management System</p>
            <div className="splash-tap">
              <span className="tap-icon">👆</span>
              <span className="tap-text">Tap to Begin</span>
            </div>
          </div>
        </div>
      )}

      {step === 'select-service' && (
        <div className="kiosk-selection">
          <h1>Welcome!</h1>
          <p>Please select a service</p>
          <div className="kiosk-buttons">
            <button className="kiosk-btn cashier" onClick={() => handleServiceSelect('CS')}>
              <span className="kiosk-icon">💰</span>
              <span className="kiosk-label">CASHIER</span>
            </button>
            <button className="kiosk-btn registrar" onClick={() => handleServiceSelect('RT')}>
              <span className="kiosk-icon">📋</span>
              <span className="kiosk-label">REGISTRAR</span>
            </button>
          </div>
        </div>
      )}

      {step === 'select-priority' && (
        <div className="kiosk-selection">
          <h1>{serviceType === 'CS' ? 'Cashier' : 'Registrar'}</h1>
          <p>Select priority type</p>
          <div className="kiosk-buttons">
            <button className="kiosk-btn normal" onClick={() => handlePrioritySelect('N')} disabled={loading}>
              <span className="kiosk-icon">🔵</span>
              <span className="kiosk-label">NORMAL</span>
            </button>
            <button className="kiosk-btn priority" onClick={() => handlePrioritySelect('P')} disabled={loading}>
              <span className="kiosk-icon">🔴</span>
              <span className="kiosk-label">PRIORITY</span>
            </button>
          </div>
          {error && <div className="error-msg">{error}</div>}
          <button className="btn btn-secondary" onClick={handleReset}>Back</button>
        </div>
      )}

      {step === 'select-window' && (
        <div className="kiosk-selection">
          <h1>Registrar</h1>
          <p>Select your window</p>
          <div className="kiosk-buttons window-selection">
            {[1, 2, 3, 4, 5, 6].map(window => (
              <button key={window} className="kiosk-btn normal" onClick={() => handleWindowSelect(window)} disabled={loading}>
                <span className="kiosk-icon">🪟</span>
                <span className="kiosk-label">WINDOW {window}</span>
              </button>
            ))}
          </div>
          {error && <div className="error-msg">{error}</div>}
          <button className="btn btn-secondary" onClick={() => setStep('select-priority')}>Back</button>
        </div>
      )}

      {step === 'security-code' && (
        <div className="kiosk-selection">
          <h1>Security Authorization</h1>
          <p>Priority tickets require a security guard's code</p>
          <form className="security-form" onSubmit={handleSecuritySubmit}>
            <div className="form-group">
              <label>Security Code</label>
              <input
                type="password"
                value={securityCode}
                onChange={(e) => setSecurityCode(e.target.value)}
                placeholder="Enter security PIN"
                required
                autoFocus
                className="security-input"
              />
            </div>
            {error && <div className="error-msg">{error}</div>}
            <div className="security-actions">
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Verifying...' : 'Submit'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => { 
                setStep(serviceType === 'RT' ? 'select-window' : 'select-priority'); 
                setSecurityCode(''); 
                setError(''); 
              }}>
                Back
              </button>
            </div>
          </form>
        </div>
      )}

      {step === 'ticket-result' && ticket && (
        <div className="ticket-result">
          <h1>Your Ticket</h1>
          <div className="ticket-card">
            <div className="ticket-number">{ticket.ticket_number}</div>
            <div className="ticket-info">
              <span className={`badge ${ticket.service_type === 'CS' ? 'badge-cashier' : 'badge-registrar'}`}>
                {ticket.service_type === 'CS' ? 'CASHIER' : 'REGISTRAR'}
              </span>
              <span className={`badge ${ticket.priority_type === 'P' ? 'badge-priority' : 'badge-normal'}`}>
                {ticket.priority_type === 'P' ? 'PRIORITY' : 'NORMAL'}
              </span>
              {ticket.service_type === 'RT' && ticket.window && (
                <span className="badge badge-window">
                  WINDOW {ticket.window}
                </span>
              )}
            </div>
            {securityName && (
              <p className="ticket-authorized">Authorized by: {securityName}</p>
            )}
            <p className="ticket-hint">Please wait for your number to be called.</p>
          </div>
          <button className="btn btn-primary" onClick={handleReset}>Get Another Ticket</button>
        </div>
      )}
    </div>
  )
}

export default Kiosk
