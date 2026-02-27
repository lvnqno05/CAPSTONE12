const API_BASE = '/api';

function getHeaders(includeAuth = false) {
  const headers = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
  if (includeAuth) {
    const token = localStorage.getItem('token');
    if (token) headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

// ─── Auth ────────────────────────────────────────────
export async function login(username, password) {
  const res = await fetch(`${API_BASE}/login`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ username, password }),
  });
  return res.json();
}

export async function logout() {
  const res = await fetch(`${API_BASE}/logout`, {
    method: 'POST',
    headers: getHeaders(true),
  });
  return res.json();
}

export async function getMe() {
  const res = await fetch(`${API_BASE}/me`, {
    headers: getHeaders(true),
  });
  return res.json();
}

// ─── Queue (Public) ──────────────────────────────────
export async function generateTicket(serviceType, priorityType, securityCode = null, window = null) {
  const body = { service_type: serviceType };
  if (priorityType !== null) body.priority_type = priorityType;
  if (securityCode) body.security_code = securityCode;
  if (window) body.window = window;

  const res = await fetch(`${API_BASE}/queue/generate`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(body),
  });
  return res.json();
}

export async function verifySecurityCode(securityCode) {
  const res = await fetch(`${API_BASE}/queue/verify-security`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify({ security_code: securityCode }),
  });
  return res.json();
}

export async function getWaitingTickets(serviceType = null) {
  const url = serviceType
    ? `${API_BASE}/queue/waiting?service_type=${serviceType}`
    : `${API_BASE}/queue/waiting`;
  const res = await fetch(url, { headers: getHeaders() });
  return res.json();
}

// ─── Queue (Auth Required) ───────────────────────────
export async function getAllTickets() {
  const res = await fetch(`${API_BASE}/queue`, {
    headers: getHeaders(true),
  });
  return res.json();
}

export async function callNextTicket(serviceType, staffId) {
  const res = await fetch(`${API_BASE}/queue/call`, {
    method: 'POST',
    headers: getHeaders(true),
    body: JSON.stringify({ service_type: serviceType, staff_id: staffId }),
  });
  return res.json();
}

export async function completeTicket(ticketId, performanceRating = null, remarks = null) {
  const body = {};
  if (performanceRating) body.performance_rating = performanceRating;
  if (remarks) body.remarks = remarks;

  const res = await fetch(`${API_BASE}/queue/${ticketId}/complete`, {
    method: 'PUT',
    headers: getHeaders(true),
    body: JSON.stringify(body),
  });
  return res.json();
}

export async function cancelTicket(ticketId) {
  const res = await fetch(`${API_BASE}/queue/${ticketId}/cancel`, {
    method: 'PUT',
    headers: getHeaders(true),
  });
  return res.json();
}

// ─── Staff Management ────────────────────────────────
export async function getStaffList() {
  const res = await fetch(`${API_BASE}/staff`, {
    headers: getHeaders(true),
  });
  return res.json();
}

export async function getStaff(id) {
  const res = await fetch(`${API_BASE}/staff/${id}`, {
    headers: getHeaders(true),
  });
  return res.json();
}

export async function updateStaff(id, data) {
  const res = await fetch(`${API_BASE}/staff/${id}`, {
    method: 'PUT',
    headers: getHeaders(true),
    body: JSON.stringify(data),
  });
  return res.json();
}

export async function deleteStaff(id) {
  const res = await fetch(`${API_BASE}/staff/${id}`, {
    method: 'DELETE',
    headers: getHeaders(true),
  });
  return res.json();
}

export async function registerUser(data) {
  const res = await fetch(`${API_BASE}/register`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(data),
  });
  return res.json();
}
