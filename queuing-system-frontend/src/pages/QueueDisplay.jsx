import { useState, useEffect } from 'react'
import { getWaitingTickets } from '../api'

function QueueDisplay() {
  const [cashierTickets, setCashierTickets] = useState([])
  const [registrarTickets, setRegistrarTickets] = useState([])

  const fetchTickets = async () => {
    try {
      const [csData, rtData] = await Promise.all([
        getWaitingTickets('CS'),
        getWaitingTickets('RT'),
      ])
      setCashierTickets(Array.isArray(csData) ? csData : [])
      setRegistrarTickets(Array.isArray(rtData) ? rtData : [])
    } catch (err) {
      console.error('Failed to fetch tickets')
    }
  }

  useEffect(() => {
    fetchTickets()
    const interval = setInterval(fetchTickets, 5000) // refresh every 5s
    return () => clearInterval(interval)
  }, [])

  const renderQueue = (title, icon, tickets, colorClass) => (
    <div className={`display-column ${colorClass}`}>
      <div className="display-header">
        <span className="display-icon">{icon}</span>
        <h2>{title}</h2>
      </div>
      <div className="display-count">
        {tickets.length} waiting
      </div>
      <div className="display-list">
        {tickets.length === 0 ? (
          <div className="display-empty">No one in queue</div>
        ) : (
          tickets.map((ticket, index) => (
            <div key={ticket.ticket_id} className={`display-ticket ${index === 0 ? 'next-up' : ''}`}>
              <span className="display-ticket-number">{ticket.ticket_number}</span>
              <span className={`badge-sm ${ticket.priority_type === 'P' ? 'badge-priority' : 'badge-normal'}`}>
                {ticket.priority_type === 'P' ? 'PRI' : 'NOR'}
              </span>
              {ticket.service_type === 'RT' && ticket.window && (
                <span className="badge-sm badge-window">
                  W{ticket.window}
                </span>
              )}
              {index === 0 && <span className="next-label">NEXT</span>}
            </div>
          ))
        )}
      </div>
    </div>
  )

  return (
    <div className="display-page">
      <div className="display-title">
        <h1>Queue Display Board</h1>
        <p className="auto-refresh">Auto-refreshes every 5 seconds</p>
      </div>
      <div className="display-grid">
        {renderQueue('CASHIER', '💰', cashierTickets, 'cashier-col')}
        {renderQueue('REGISTRAR', '📋', registrarTickets, 'registrar-col')}
      </div>
    </div>
  )
}

export default QueueDisplay
