import { useState, useEffect } from 'react'
import { getStaffList, registerUser, updateStaff, deleteStaff, getWaitingTickets } from '../api'

function AdminPanel({ user }) {
  const [staff, setStaff] = useState([])
  const [cashierWaiting, setCashierWaiting] = useState(0)
  const [registrarWaiting, setRegistrarWaiting] = useState(0)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState({ username: '', password: '', full_name: '', role: 'staff', position: 'cashier', security_code: '' })
  const [editForm, setEditForm] = useState({ full_name: '', position: '', status: '' })
  const [message, setMessage] = useState('')

  const fetchData = async () => {
    try {
      const [staffData, csData, rtData] = await Promise.all([
        getStaffList(),
        getWaitingTickets('CS'),
        getWaitingTickets('RT'),
      ])
      setStaff(Array.isArray(staffData) ? staffData : [])
      setCashierWaiting(Array.isArray(csData) ? csData.length : 0)
      setRegistrarWaiting(Array.isArray(rtData) ? rtData.length : 0)
    } catch (err) {
      console.error('Failed to fetch data')
    }
  }

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 10000)
    return () => clearInterval(interval)
  }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    setMessage('')
    try {
      const data = await registerUser(form)
      if (data.user) {
        setMessage('Staff added successfully!')
        setShowAddForm(false)
        setForm({ username: '', password: '', full_name: '', role: 'staff', position: 'cashier', security_code: '' })
        fetchData()
      } else {
        setMessage(data.errors ? Object.values(data.errors).flat().join(', ') : 'Error adding staff')
      }
    } catch (err) {
      setMessage('Error adding staff')
    }
  }

  const handleEdit = async (id) => {
    setMessage('')
    try {
      const data = await updateStaff(id, editForm)
      if (data.staff) {
        setMessage('Staff updated!')
        setEditingId(null)
        fetchData()
      }
    } catch (err) {
      setMessage('Error updating staff')
    }
  }

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete staff "${name}"?`)) return
    try {
      await deleteStaff(id)
      setMessage('Staff deleted.')
      fetchData()
    } catch (err) {
      setMessage('Error deleting staff')
    }
  }

  const startEdit = (s) => {
    setEditingId(s.user_id)
    setEditForm({ full_name: s.full_name, position: s.position, status: s.status })
  }

  return (
    <div className="admin-page">
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <p>Welcome, <strong>{user.full_name}</strong></p>
      </div>

      {/* Queue Overview */}
      <div className="admin-stats">
        <div className="stat-card cashier-stat">
          <div className="stat-number">{cashierWaiting}</div>
          <div className="stat-label">Cashier Queue</div>
        </div>
        <div className="stat-card registrar-stat">
          <div className="stat-number">{registrarWaiting}</div>
          <div className="stat-label">Registrar Queue</div>
        </div>
      </div>

      {message && <div className="staff-message">{message}</div>}

      {/* Staff Management */}
      <div className="admin-section">
        <div className="section-header">
          <h2>Staff Management</h2>
          <button className="btn btn-primary" onClick={() => setShowAddForm(!showAddForm)}>
            {showAddForm ? 'Cancel' : '+ Add Staff'}
          </button>
        </div>

        {showAddForm && (
          <form className="add-staff-form" onSubmit={handleAdd}>
            <div className="form-row">
              <input
                type="text" placeholder="Username" required
                value={form.username} onChange={e => setForm({ ...form, username: e.target.value })}
              />
              <input
                type="password" placeholder="Password" required
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
              />
              <input
                type="text" placeholder="Full Name" required
                value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })}
              />
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value, position: e.target.value === 'security' ? '' : form.position })}>
                <option value="staff">Staff</option>
                <option value="security">Security</option>
              </select>
              {form.role === 'staff' && (
                <select value={form.position} onChange={e => setForm({ ...form, position: e.target.value })}>
                  <option value="cashier">Cashier</option>
                  <option value="registrar">Registrar</option>
                </select>
              )}
              {form.role === 'security' && (
                <input
                  type="text" placeholder="Security PIN Code" required
                  value={form.security_code} onChange={e => setForm({ ...form, security_code: e.target.value })}
                />
              )}
              <button type="submit" className="btn btn-primary">Add</button>
            </div>
          </form>
        )}

        <div className="staff-list">
          {staff.map(s => (
            <div key={s.user_id} className="staff-row">
              {editingId === s.user_id ? (
                <div className="staff-edit-row">
                  <input
                    type="text" value={editForm.full_name}
                    onChange={e => setEditForm({ ...editForm, full_name: e.target.value })}
                  />
                  <select value={editForm.position} onChange={e => setEditForm({ ...editForm, position: e.target.value })}>
                    <option value="cashier">Cashier</option>
                    <option value="registrar">Registrar</option>
                  </select>
                  <select value={editForm.status} onChange={e => setEditForm({ ...editForm, status: e.target.value })}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                  <button className="btn btn-small btn-primary" onClick={() => handleEdit(s.user_id)}>Save</button>
                  <button className="btn btn-small btn-secondary" onClick={() => setEditingId(null)}>Cancel</button>
                </div>
              ) : (
                <>
                  <div className="staff-info-row">
                    <strong>{s.full_name}</strong>
                    <span className="staff-username">@{s.username}</span>
                    <span className={`badge-sm ${s.position === 'cashier' ? 'badge-cashier' : 'badge-registrar'}`}>
                      {s.position}
                    </span>
                    <span className={`badge-sm ${s.status === 'active' ? 'badge-active' : 'badge-inactive'}`}>
                      {s.status}
                    </span>
                  </div>
                  <div className="staff-actions-row">
                    <button className="btn btn-small btn-secondary" onClick={() => startEdit(s)}>Edit</button>
                    <button className="btn btn-small btn-danger" onClick={() => handleDelete(s.user_id, s.full_name)}>Delete</button>
                  </div>
                </>
              )}
            </div>
          ))}
          {staff.length === 0 && <p className="empty-text">No staff members found.</p>}
        </div>
      </div>

      {/* Placeholder KPI Section */}
      <div className="admin-section">
        <div className="section-header">
          <h2>Analytics & KPI</h2>
        </div>
        <div className="placeholder-buttons">
          <button className="btn btn-placeholder" disabled>📊 Generate KPI Report</button>
          <button className="btn btn-placeholder" disabled>📈 Dashboard Analytics</button>
          <button className="btn btn-placeholder" disabled>⭐ Performance Ratings</button>
        </div>
        <p className="placeholder-note">Coming soon — not yet connected</p>
      </div>
    </div>
  )
}

export default AdminPanel
