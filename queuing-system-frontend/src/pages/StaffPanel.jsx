import { useState, useEffect } from 'react'
import { callNextTicket, completeTicket, cancelTicket, getWaitingTickets } from '../api'

function StaffPanel({ user }) {
  const [currentTicket, setCurrentTicket] = useState(null)
  const [transaction, setTransaction] = useState(null)
  const [waitingCount, setWaitingCount] = useState(0)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const serviceType = user.position === 'cashier' ? 'CS' : 'RT'
  const positionLabel = user.position === 'cashier' ? 'Cashier' : 'Registrar'

  const fetchWaitingCount = async () => {
    try {
      const data = await getWaitingTickets(serviceType)
      setWaitingCount(Array.isArray(data) ? data.length : 0)
    } catch (err) {
      console.error('Failed to fetch waiting count')
    }
  }

  useEffect(() => {
    fetchWaitingCount()
    const interval = setInterval(fetchWaitingCount, 5000)
    return () => clearInterval(interval)
  }, [])

  const handleCallNext = async () => {
    setLoading(true)
    setMessage('')
    try {
      const data = await callNextTicket(serviceType, user.user_id)
      if (data.ticket) {
        setCurrentTicket(data.ticket)
        setTransaction(data.transaction)
        setMessage('Ticket called successfully!')
        fetchWaitingCount()
      } else {
        setMessage(data.message || 'No waiting tickets')
        setCurrentTicket(null)
        setTransaction(null)
      }
    } catch (err) {
      setMessage('Error calling next ticket')
    }
    setLoading(false)
  }

  const handleComplete = async () => {
    if (!currentTicket) return
    setLoading(true)
    try {
      const data = await completeTicket(currentTicket.ticket_id)
      if (data.ticket) {
        setMessage(`Ticket ${currentTicket.ticket_number} completed!`)
        setCurrentTicket(null)
        setTransaction(null)
        fetchWaitingCount()
      } else {
        setMessage(data.message || 'Error completing ticket')
      }
    } catch (err) {
      setMessage('Error completing ticket')
    }
    setLoading(false)
  }

  const handleCancel = async () => {
    if (!currentTicket) return
    setLoading(true)
    try {
      const data = await cancelTicket(currentTicket.ticket_id)
      if (data.ticket) {
        setMessage(`Ticket ${currentTicket.ticket_number} cancelled.`)
        setCurrentTicket(null)
        setTransaction(null)
        fetchWaitingCount()
      }
    } catch (err) {
      setMessage('Error cancelling ticket')
    }
    setLoading(false)
  }

  return (
    <div className="staff-page">
      <div className="staff-header">
        <h1>{positionLabel} Panel</h1>
        <p>Welcome, <strong>{user.full_name}</strong></p>
      </div>

      <div className="staff-stats">
        <div className="stat-card">
          <div className="stat-number">{waitingCount}</div>
          <div className="stat-label">Waiting in Queue</div>
        </div>
      </div>

      {message && <div className="staff-message">{message}</div>}

      {!currentTicket ? (
        <div className="staff-actions">
          <button
            className="btn btn-call"
            onClick={handleCallNext}
            disabled={loading || waitingCount === 0}
          >
            {loading ? 'Calling...' : 'CALL NEXT TICKET'}
          </button>
        </div>
      ) : (
        <div className="serving-section">
          <h2>Now Serving</h2>
          <div className="serving-card">
            <div className="serving-number">{currentTicket.ticket_number}</div>
            <div className="serving-info">
              <span className={`badge ${currentTicket.priority_type === 'P' ? 'badge-priority' : 'badge-normal'}`}>
                {currentTicket.priority_type === 'P' ? 'PRIORITY' : 'NORMAL'}
              </span>
              {transaction && (
                <span className="serving-time">
                  Started: {new Date(transaction.start_time).toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>
          <div className="serving-actions">
            <button className="btn btn-complete" onClick={handleComplete} disabled={loading}>
              COMPLETE
            </button>
            <button className="btn btn-cancel" onClick={handleCancel} disabled={loading}>
              CANCEL
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default StaffPanel
