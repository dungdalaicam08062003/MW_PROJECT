/* ============================================================
   script.js — APVTS 3-Page SPA (Leaflet + OSM)
   Pages: Dashboard | Alerts | Device Data
   ============================================================ */

const API_BASE = 'http://192.168.1.27:5000';

const STATUS_CONFIG = {
  normal:          { color: '#22c55e', label: 'Normal' },
  bad_road:        { color: '#f59e0b', label: 'Bad Road' },
  sudden_braking:  { color: '#f97316', label: 'Sudden Braking' },
  accident:        { color: '#ef4444', label: 'Accident' },
};

const PLACEHOLDER_IMG = 'https://ui-avatars.com/api/?background=1e2330&color=6b7280&size=80&name=';

let db           = { devices: [], device_data: [], alerts: [] };
let mapDashboard = null;
let mapDevice    = null;
let dashMarkers  = {};
let deviceMarker = null;
let currentPage  = 'dashboard';

window.onload = initMaps;

async function initMaps() {
  const defaultCenter = [15.9758, 108.2516];

  // Dashboard map
  mapDashboard = L.map('map-dashboard').setView(defaultCenter, 14);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(mapDashboard);

  // Device detail map
  mapDevice = L.map('map-device').setView(defaultCenter, 15);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
  }).addTo(mapDevice);

  try {
    showLoading(true);
    db = await fetchAll();

    const first = db.device_data.find(d => d.gps_lat && d.gps_lon);
    if (first) mapDashboard.setView([first.gps_lat, first.gps_lon], 14);

    buildDashboard();
    buildAlerts();
    updateSidebarBadge();
  } catch (err) {
    showError(err.message);
  } finally {
    showLoading(false);
  }
}

async function fetchAll() {
  const [deviceData, devices, alerts] = await Promise.all([
    fetch(`${API_BASE}/device_data/data`).then(r => r.json()),
    fetch(`${API_BASE}/device/data`).then(r => r.json()),
    fetch(`${API_BASE}/alerts/data`).then(r => r.ok ? r.json() : []).catch(() => [])
  ]);
  return { device_data: deviceData, devices, alerts };
}

function showLoading(on) {
  document.getElementById('loading-overlay').style.display = on ? 'flex' : 'none';
}

function showError(msg) {
  const el = document.getElementById('error-toast');
  el.textContent = '⚠ ' + msg;
  el.style.display = 'block';
  setTimeout(() => el.style.display = 'none', 6000);
}

// ═══════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════
function buildDashboard() {
  const { devices, device_data } = db;
  document.getElementById('device-count-nav').textContent = `${devices.length} devices`;

  Object.values(dashMarkers).forEach(m => mapDashboard.removeLayer(m));
  dashMarkers = {};

  const listEl = document.getElementById('device-list');
  listEl.innerHTML = '';

  if (devices.length === 0) {
    listEl.innerHTML = '<div class="empty-state">No devices found.</div>';
    return;
  }

  devices.forEach(device => {
    const data = device_data.find(d => d.device_id === device.device_id);
    const cfg  = data ? (STATUS_CONFIG[data.status_device] || STATUS_CONFIG.normal) : STATUS_CONFIG.normal;

    const row = document.createElement('div');
    row.className = 'device-row';
    row.dataset.id = device.device_id;
    row.innerHTML = `
      <span class="device-row-indicator" style="background:${cfg.color}"></span>
      <div class="device-row-info">
        <div class="device-row-name">${device.name}</div>
        <div class="device-row-meta">
          <span class="device-row-id">ID-${device.device_id}</span>
          <span class="device-on-off ${device.status}">${device.status.toUpperCase()}</span>
        </div>
      </div>
    `;
    row.addEventListener('click', () => openDevicePage(device.device_id));
    listEl.appendChild(row);

    if (data && data.gps_lat && data.gps_lon) {
      placeDashMarker(device, data, cfg);
    }
  });
}

function placeDashMarker(device, data, cfg) {
  const marker = L.circleMarker([data.gps_lat, data.gps_lon], {
    radius: 8,
    fillColor: cfg.color,
    color: '#fff',
    weight: 2,
    opacity: 1,
    fillOpacity: 1
  }).addTo(mapDashboard);

  marker.bindPopup(`ID-${device.device_id}: ${device.name}`);
  marker.on('click', () => openDevicePage(device.device_id));
  dashMarkers[device.device_id] = marker;
}

// ═══════════════════════════════════════════════════════════
// ALERTS PAGE
// ═══════════════════════════════════════════════════════════
function buildAlerts() {
  const { alerts, devices } = db;
  const listEl = document.getElementById('alerts-list');
  listEl.innerHTML = '';

  if (alerts.length === 0) {
    listEl.innerHTML = '<div class="empty-state">No alerts yet.</div>';
    return;
  }

  const sorted = [...alerts].sort((a, b) => {
    if (a.status === 'unread' && b.status !== 'unread') return -1;
    if (b.status === 'unread' && a.status !== 'unread') return  1;
    return new Date(b.timestamp) - new Date(a.timestamp);
  });

  sorted.forEach(alert => {
    const device = devices.find(d => d.device_id === alert.device_id);
    const cfg    = STATUS_CONFIG[alert.alert_type] || STATUS_CONFIG.normal;

    const card = document.createElement('div');
    card.className = `alert-card ${alert.status}`;
    card.dataset.alertId = alert.alert_id;
    card.innerHTML = `
      <div class="alert-type-icon" style="background:${cfg.color}22; outline:1px solid ${cfg.color}44;">
        <svg viewBox="0 0 24 24" style="fill:${cfg.color}"><circle cx="12" cy="12" r="10"/></svg>
      </div>
      <div class="alert-body">
        <div class="alert-top">
          <span class="alert-type-badge status-badge status-${alert.alert_type}">
            <span class="badge-dot"></span>${cfg.label}
          </span>
          ${alert.status === 'unread' ? '<span class="alert-unread-dot"></span>' : ''}
        </div>
        <div class="alert-message">${alert.message}</div>
        <div class="alert-meta">
          <span>Device: ${device ? device.name : 'ID-' + alert.device_id}</span>
          <span>${formatTime(alert.timestamp)}</span>
        </div>
      </div>
    `;

    card.addEventListener('click', () => {
      markAlertRead(alert.alert_id, card);
      openDevicePage(alert.device_id);
    });

    listEl.appendChild(card);
  });
}

function markAlertRead(alertId, cardEl) {
  const alert = db.alerts.find(a => a.alert_id === alertId);
  if (alert && alert.status === 'unread') {
    alert.status = 'read';
    cardEl.classList.remove('unread');
    cardEl.querySelector('.alert-unread-dot')?.remove();
    updateSidebarBadge();
  }
}

document.getElementById('mark-all-read').addEventListener('click', () => {
  db.alerts.forEach(a => a.status = 'read');
  buildAlerts();
  updateSidebarBadge();
});

function updateSidebarBadge() {
  const unread = db.alerts.filter(a => a.status === 'unread').length;
  const badge  = document.getElementById('alert-badge');
  badge.textContent = unread;
  badge.classList.toggle('visible', unread > 0);
}

// ═══════════════════════════════════════════════════════════
// DEVICE DATA PAGE
// ═══════════════════════════════════════════════════════════
// DEVICE DATA PAGE
function openDevicePage(deviceId) {
  const device = db.devices.find(d => d.device_id === deviceId);
  const data   = db.device_data.find(d => d.device_id === deviceId);
  if (!device) return;

  const cfg = data ? (STATUS_CONFIG[data.status_device] || STATUS_CONFIG.normal) : STATUS_CONFIG.normal;

  // Image
  const imgSrc = (data && data.image_url)
    ? data.image_url
    : PLACEHOLDER_IMG + encodeURIComponent(device.name);
  document.getElementById('detail-img').src = imgSrc;
  document.getElementById('detail-img').alt = device.name;

  // Name / ID
  document.getElementById('detail-device-name').textContent = device.name;
  document.getElementById('detail-device-id').textContent   = `ID-${device.device_id}`;

  // Status ring + badge
  document.getElementById('detail-status-ring').style.borderColor = cfg.color;
  const badge = document.getElementById('detail-status-badge');
  badge.className = `status-badge status-${data ? data.status_device : 'normal'}`;
  badge.innerHTML = `<span class="badge-dot"></span>${cfg.label}`;

  // devices fields
  document.getElementById('detail-time-status').textContent = formatTime(device.last_seen);
  const onOffEl = document.getElementById('detail-on-off');
  onOffEl.textContent = device.status.toUpperCase();
  onOffEl.style.color = device.status === 'on' ? 'var(--normal)' : 'var(--muted)';

  // device_data fields
  if (data) {
    document.getElementById('detail-status-device').textContent = cfg.label;
    document.getElementById('detail-timestamp').textContent     = formatTime(data.timestamp);
    document.getElementById('detail-lat').textContent           = data.gps_lat.toFixed(6) + '°';
    document.getElementById('detail-lon').textContent           = data.gps_lon.toFixed(6) + '°';

    const pos = [data.gps_lat, data.gps_lon];
    mapDevice.setView(pos, 15);

    if (deviceMarker) mapDevice.removeLayer(deviceMarker);

    deviceMarker = L.circleMarker(pos, {
      radius: 10,
      fillColor: cfg.color,
      color: '#fff',
      weight: 2,
      opacity: 1,
      fillOpacity: 1
    }).addTo(mapDevice).bindPopup(device.name);
  } else {
    document.getElementById('detail-status-device').textContent = '—';
    document.getElementById('detail-timestamp').textContent     = '—';
    document.getElementById('detail-lat').textContent           = '—';
    document.getElementById('detail-lon').textContent           = '—';
  }

  document.querySelectorAll('.device-row').forEach(r =>
    r.classList.toggle('active', Number(r.dataset.id) === deviceId)
  );

  navigateTo('device');
}

document.getElementById('btn-back').addEventListener('click', () => navigateTo('dashboard'));

// ═══════════════════════════════════════════════════════════
// NAVIGATION
// ═══════════════════════════════════════════════════════════
function navigateTo(page) {
  currentPage = page;

  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(`page-${page}`)?.classList.add('active');

  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.toggle('active', l.dataset.page === page);
  });

  if (page === 'dashboard') {
    setTimeout(() => mapDashboard.invalidateSize(), 50);
  }
}

document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    navigateTo(link.dataset.page);
  });
});

// ═══════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════
function formatTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    + ' · ' + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
