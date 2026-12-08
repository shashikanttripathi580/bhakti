export function renderAdminHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Nirakaar Bhaktimay — Admin Studio</title>
  <style>
    :root {
      --bg: #0f0a06;
      --surface: #1b120b;
      --surface-alt: #251910;
      --border: #3a2718;
      --text: #fff7ed;
      --muted: #c8ad93;
      --primary: #f97316;
      --gold: #fbbf24;
      --danger: #ef4444;
      --success: #22c55e;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: radial-gradient(circle at top, #241509 0%, var(--bg) 55%);
      color: var(--text);
      min-height: 100vh;
    }
    .wrap {
      max-width: 980px;
      margin: 0 auto;
      padding: 20px 16px 64px;
    }
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 18px;
      padding: 20px;
      margin-bottom: 18px;
    }
    .topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 18px;
    }
    .brand h1 {
      margin: 0;
      font-size: 22px;
      color: var(--gold);
      letter-spacing: 0.3px;
    }
    .brand p {
      margin: 4px 0 0;
      font-size: 13px;
      color: var(--muted);
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 12px;
      margin-bottom: 18px;
    }
    .stat {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 14px;
    }
    .stat .label { font-size: 11px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.6px; }
    .stat .value { font-size: 24px; font-weight: 800; color: var(--gold); margin-top: 4px; }
    label {
      display: block;
      font-size: 12px;
      font-weight: 600;
      color: var(--muted);
      margin-bottom: 6px;
    }
    input, select, textarea {
      width: 100%;
      background: var(--surface-alt);
      border: 1px solid var(--border);
      color: var(--text);
      border-radius: 12px;
      padding: 10px 12px;
      font-size: 14px;
      outline: none;
    }
    input:focus, select:focus, textarea:focus {
      border-color: var(--primary);
    }
    textarea { min-height: 130px; resize: vertical; line-height: 1.5; }
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 12px;
    }
    .field { margin-bottom: 12px; }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
      border-radius: 12px;
      border: 1px solid transparent;
      padding: 10px 16px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      text-decoration: none;
    }
    .btn-primary { background: var(--primary); color: #fff; }
    .btn-primary:disabled { opacity: 0.55; cursor: not-allowed; }
    .btn-ghost { background: var(--surface-alt); border-color: var(--border); color: var(--text); }
    .btn-danger { background: rgba(239, 68, 68, 0.14); border-color: rgba(239, 68, 68, 0.4); color: #fca5a5; }
    .row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
    .pill {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      background: rgba(249, 115, 22, 0.16);
      color: var(--gold);
      border: 1px solid rgba(251, 191, 36, 0.35);
    }
    .track-card {
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 14px;
      margin-bottom: 10px;
      align-items: center;
    }
    .thumb {
      width: 64px;
      height: 64px;
      border-radius: 12px;
      object-fit: cover;
      border: 1px solid var(--border);
      background: #120b06;
    }
    .track-info { flex: 1; min-width: 220px; }
    .track-title { font-weight: 700; font-size: 15px; margin-bottom: 3px; }
    .track-sub { font-size: 12px; color: var(--muted); margin-bottom: 6px; }
    audio { width: 100%; max-width: 340px; height: 34px; margin-top: 4px; }
    .notice {
      padding: 12px 14px;
      border-radius: 12px;
      font-size: 13px;
      margin-bottom: 14px;
      border: 1px solid var(--border);
      background: var(--surface-alt);
    }
    .notice.error { border-color: rgba(239, 68, 68, 0.5); background: rgba(239, 68, 68, 0.12); color: #fecaca; }
    .notice.ok { border-color: rgba(34, 197, 94, 0.5); background: rgba(34, 197, 94, 0.12); color: #bbf7d0; }
    .tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 12px; }
    .tab { padding: 7px 14px; border-radius: 999px; font-size: 12px; font-weight: 700; border: 1px solid var(--border); background: var(--surface-alt); color: var(--muted); cursor: pointer; }
    .tab.active { background: var(--primary); border-color: var(--primary); color: #fff; }
    .preview-img { width: 72px; height: 72px; border-radius: 12px; object-fit: cover; border: 1px solid var(--border); margin-top: 8px; }
    .hidden { display: none !important; }
    code { background: #110b07; padding: 2px 6px; border-radius: 6px; color: var(--gold); font-size: 12px; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="topbar">
      <div class="brand">
        <h1>🚩 Nirakaar Bhaktimay — Admin Studio</h1>
        <p>Upload MP3 audio, deity photos, lyrics &amp; publish instantly to the app</p>
      </div>
      <div id="topActions" class="row hidden">
        <a href="/api/catalog" target="_blank" class="btn btn-ghost">Live Catalog JSON</a>
        <button id="togglePwdBtn" type="button" class="btn btn-ghost">Change Password</button>
        <button id="logoutBtn" type="button" class="btn btn-danger">Logout</button>
      </div>
    </div>

    <div id="globalBanner" class="notice hidden"></div>

    <!-- Login Card -->
    <div id="loginView" class="card">
      <h2 style="margin-top:0; font-size:18px; color:var(--gold);">Admin Sign In</h2>
      <div id="setupHint" class="notice hidden">
        <strong>Admin Password Not Configured Yet</strong><br /><br />
        Set your private password on Cloudflare Worker in 10 seconds:<br />
        1. Open <strong>Cloudflare Dashboard</strong> &rarr; <strong>Workers &amp; Pages</strong> &rarr; <code>bhakti-views-api</code> &rarr; <strong>Settings</strong> &rarr; <strong>Variables and Secrets</strong> &rarr; Add Secret named <code>ADMIN_PASSWORD</code>.<br />
        OR run in terminal: <code>npx --prefix server/views-worker wrangler secret put ADMIN_PASSWORD</code><br /><br />
        Once added, reload this page and sign in.
      </div>
      <form id="loginForm">
        <div class="field">
          <label for="loginPassword">Admin Password</label>
          <input id="loginPassword" type="password" placeholder="Enter your admin password" required />
        </div>
        <button id="loginBtn" type="submit" class="btn btn-primary">Sign In to Admin Studio</button>
      </form>
    </div>

    <!-- Main Dashboard -->
    <div id="dashboardView" class="hidden">
      <!-- Password Change Panel -->
      <div id="passwordPanel" class="card hidden">
        <h3 style="margin-top:0; font-size:16px; color:var(--gold);">Update Admin Password</h3>
        <form id="changePwdForm" class="grid-2">
          <div class="field">
            <label for="newAdminPassword">New Password (min 6 characters)</label>
            <input id="newAdminPassword" type="password" minlength="6" required />
          </div>
          <div class="field" style="display:flex; align-items:flex-end; gap:8px;">
            <button type="submit" class="btn btn-primary">Save Password</button>
            <button id="cancelPwdBtn" type="button" class="btn btn-ghost">Cancel</button>
          </div>
        </form>
      </div>

      <!-- Stats -->
      <div class="stats-grid">
        <div class="stat"><div class="label">Total Tracks</div><div id="statTotal" class="value">0</div></div>
        <div class="stat"><div class="label">Aartis</div><div id="statAartis" class="value">0</div></div>
        <div class="stat"><div class="label">Stutis &amp; Mantras</div><div id="statOthers" class="value">0</div></div>
        <div class="stat"><div class="label">Global App Plays</div><div id="statViews" class="value">0</div></div>
      </div>

      <!-- Upload / Edit Form -->
      <div class="card">
        <div class="row" style="justify-content:space-between; margin-bottom:14px;">
          <h2 id="formHeading" style="margin:0; font-size:18px; color:var(--gold);">+ Upload New Bhajan / Aarti / Mantra</h2>
          <button id="resetFormBtn" type="button" class="btn btn-ghost hidden">Cancel Edit</button>
        </div>

        <form id="trackForm">
          <input id="editingId" type="hidden" />
          <input id="audioKvKey" type="hidden" />
          <input id="imageKvKey" type="hidden" />

          <div class="grid-2">
            <div class="field">
              <label for="section">Category Section *</label>
              <select id="section" required>
                <option value="aartis">आरती संग्रह (Aartis)</option>
                <option value="stutis">पावन स्तुति व श्लोक (Stutis)</option>
                <option value="mantras">Daily Mantras / Chalisa</option>
              </select>
            </div>
            <div class="field">
              <label for="sortOrder">Sort Order (smaller appears first)</label>
              <input id="sortOrder" type="number" value="10" />
            </div>
          </div>

          <div class="grid-2">
            <div class="field">
              <label for="title">Track Title *</label>
              <input id="title" type="text" placeholder="e.g. श्री विष्णु सहस्रनाम या श्री गणेश आरती" required />
            </div>
            <div class="field">
              <label for="type">Badge / Type Label</label>
              <input id="type" type="text" placeholder="e.g. गणेश आरती / Vedic Chanting" />
            </div>
          </div>

          <div id="deityFieldsGroup">
            <div class="grid-2">
              <div class="field">
                <label for="deityName">Deity Name</label>
                <input id="deityName" type="text" placeholder="e.g. भगवान श्री हरि विष्णु" />
              </div>
              <div class="field">
                <label for="aartiTitle">Subtitle / Reader Heading</label>
                <input id="aartiTitle" type="text" placeholder="e.g. श्री विष्णु आरती व ध्यान" />
              </div>
            </div>
            <div class="grid-2">
              <div class="field">
                <label for="tagline">Short Tagline</label>
                <input id="tagline" type="text" placeholder="e.g. जगत्पालक एवं सर्वेश्वर" />
              </div>
              <div class="field">
                <label for="blessing">Phal / Blessing</label>
                <input id="blessing" type="text" placeholder="e.g. सुख, समृद्धि एवं शांति" />
              </div>
            </div>
            <div class="field">
              <label for="mantraPreview">Mantra Preview (shown on Deity Reader card)</label>
              <input id="mantraPreview" type="text" placeholder="e.g. ॐ नमो भगवते वासुदेवाय" />
            </div>
          </div>

          <!-- Audio Upload + URL -->
          <div class="grid-2" style="margin-top:8px;">
            <div class="field">
              <label for="audioFile">Upload Audio File (MP3 / M4A / WAV, max 24 MB)</label>
              <input id="audioFile" type="file" accept="audio/*,.mp3,.m4a,.wav,.aac,.ogg" />
              <div id="audioStatus" class="track-sub" style="margin-top:6px;"></div>
              <audio id="audioPreview" controls class="hidden"></audio>
            </div>
            <div class="field">
              <label for="audioUrl">Audio URL * (auto-filled after upload, or paste link)</label>
              <input id="audioUrl" type="url" placeholder="https://..." required />
            </div>
          </div>

          <!-- Image Upload + URL -->
          <div class="grid-2">
            <div class="field">
              <label for="imageFile">Upload Cover Photo (JPG / PNG / WEBP, max 8 MB)</label>
              <input id="imageFile" type="file" accept="image/*,.jpg,.jpeg,.png,.webp" />
              <div id="imageStatus" class="track-sub" style="margin-top:6px;"></div>
              <img id="imagePreview" alt="Preview" class="preview-img hidden" />
            </div>
            <div class="field">
              <label for="thumbnailUrl">Cover Image URL (auto-filled after upload)</label>
              <input id="thumbnailUrl" type="url" placeholder="https://..." />
            </div>
          </div>

          <div class="field">
            <label for="lyrics">Lyrics / Shloka Lines (1 line per row — shown in Reader &amp; Player)</label>
            <textarea id="lyrics" placeholder="एक पंक्ति प्रति लाइन लिखें..."></textarea>
          </div>

          <button id="saveTrackBtn" type="submit" class="btn btn-primary">Publish to App Catalog</button>
        </form>
      </div>

      <!-- Existing Catalog List -->
      <div class="card">
        <div class="row" style="justify-content:space-between; margin-bottom:12px;">
          <h2 style="margin:0; font-size:18px; color:var(--gold);">Published Tracks</h2>
          <button id="refreshListBtn" type="button" class="btn btn-ghost">Refresh</button>
        </div>

        <div class="tabs">
          <button type="button" class="tab active" data-filter="all">All</button>
          <button type="button" class="tab" data-filter="aartis">Aartis</button>
          <button type="button" class="tab" data-filter="stutis">Stutis</button>
          <button type="button" class="tab" data-filter="mantras">Mantras</button>
        </div>

        <div class="field">
          <input id="searchBox" type="search" placeholder="Search tracks by title or deity..." />
        </div>

        <div id="tracksList"></div>
      </div>
    </div>
  </div>

  <script>
    (function () {
      const state = {
        items: [],
        filter: 'all',
        search: '',
      };

      const el = (id) => document.getElementById(id);
      const loginView = el('loginView');
      const dashboardView = el('dashboardView');
      const topActions = el('topActions');
      const setupHint = el('setupHint');
      const banner = el('globalBanner');

      function showBanner(msg, type) {
        banner.textContent = msg;
        banner.className = 'notice ' + (type === 'error' ? 'error' : 'ok');
        banner.classList.remove('hidden');
        setTimeout(() => banner.classList.add('hidden'), 5500);
      }

      async function apiFetch(url, options) {
        const res = await fetch(url, Object.assign({ credentials: 'same-origin' }, options || {}));
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || ('Request failed (' + res.status + ')'));
        }
        return data;
      }

      async function checkStatus() {
        try {
          const status = await apiFetch('/api/admin/status');
          if (status.authenticated) {
            loginView.classList.add('hidden');
            dashboardView.classList.remove('hidden');
            topActions.classList.remove('hidden');
            await loadCatalog();
          } else {
            dashboardView.classList.add('hidden');
            topActions.classList.add('hidden');
            loginView.classList.remove('hidden');
            if (!status.passwordConfigured) {
              setupHint.classList.remove('hidden');
              el('loginForm').classList.add('hidden');
            } else {
              setupHint.classList.add('hidden');
              el('loginForm').classList.remove('hidden');
            }
          }
        } catch (err) {
          showBanner(err.message, 'error');
        }
      }

      async function loadCatalog() {
        try {
          const data = await apiFetch('/api/admin/catalog');
          state.items = Array.isArray(data.items) ? data.items : [];
          el('statTotal').textContent = String(state.items.length);
          el('statAartis').textContent = String(state.items.filter((i) => i.section === 'aartis').length);
          el('statOthers').textContent = String(state.items.filter((i) => i.section !== 'aartis').length);
          el('statViews').textContent = String(data.totalViews || 0);
          renderList();
        } catch (err) {
          showBanner(err.message, 'error');
        }
      }

      function renderList() {
        const container = el('tracksList');
        container.textContent = '';

        const q = state.search.trim().toLowerCase();
        const filtered = state.items.filter((item) => {
          if (state.filter !== 'all' && item.section !== state.filter) return false;
          if (!q) return true;
          return (
            (item.title || '').toLowerCase().includes(q) ||
            (item.deityName || '').toLowerCase().includes(q) ||
            (item.type || '').toLowerCase().includes(q)
          );
        });

        if (filtered.length === 0) {
          const empty = document.createElement('div');
          empty.className = 'notice';
          empty.textContent = 'No tracks match your filter yet.';
          container.appendChild(empty);
          return;
        }

        for (const item of filtered) {
          const card = document.createElement('div');
          card.className = 'track-card';

          const img = document.createElement('img');
          img.className = 'thumb';
          img.src = item.thumbnailUrl || 'https://bhakti-media-ekq.pages.dev/images/deities/ganesha.jpg';
          img.alt = item.title;
          card.appendChild(img);

          const info = document.createElement('div');
          info.className = 'track-info';

          const titleEl = document.createElement('div');
          titleEl.className = 'track-title';
          titleEl.textContent = item.title;
          info.appendChild(titleEl);

          const subEl = document.createElement('div');
          subEl.className = 'track-sub';
          subEl.textContent =
            item.section.toUpperCase() +
            ' • ' +
            (item.type || '') +
            ' • Order ' +
            item.sortOrder +
            ' • 👁 ' +
            (item.views || 0) +
            ' plays';
          info.appendChild(subEl);

          const audioEl = document.createElement('audio');
          audioEl.controls = true;
          audioEl.preload = 'none';
          audioEl.src = item.url;
          info.appendChild(audioEl);

          card.appendChild(info);

          const actions = document.createElement('div');
          actions.className = 'row';

          const editBtn = document.createElement('button');
          editBtn.type = 'button';
          editBtn.className = 'btn btn-ghost';
          editBtn.textContent = 'Edit';
          editBtn.addEventListener('click', () => startEdit(item));
          actions.appendChild(editBtn);

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'btn btn-danger';
          delBtn.textContent = 'Delete';
          delBtn.addEventListener('click', () => deleteTrack(item));
          actions.appendChild(delBtn);

          card.appendChild(actions);
          container.appendChild(card);
        }
      }

      function toggleDeityFields() {
        const isMantra = el('section').value === 'mantras';
        el('deityFieldsGroup').classList.toggle('hidden', isMantra);
      }

      function resetForm() {
        el('trackForm').reset();
        el('editingId').value = '';
        el('audioKvKey').value = '';
        el('imageKvKey').value = '';
        el('sortOrder').value = '10';
        el('audioStatus').textContent = '';
        el('imageStatus').textContent = '';
        el('audioPreview').classList.add('hidden');
        el('audioPreview').removeAttribute('src');
        el('imagePreview').classList.add('hidden');
        el('imagePreview').removeAttribute('src');
        el('formHeading').textContent = '+ Upload New Bhajan / Aarti / Mantra';
        el('saveTrackBtn').textContent = 'Publish to App Catalog';
        el('resetFormBtn').classList.add('hidden');
        toggleDeityFields();
      }

      function startEdit(item) {
        el('editingId').value = item.id;
        el('section').value = item.section || 'aartis';
        el('sortOrder').value = String(item.sortOrder ?? 10);
        el('title').value = item.title || '';
        el('type').value = item.type || '';
        el('deityName').value = item.deityName || '';
        el('aartiTitle').value = item.aartiTitle || '';
        el('tagline').value = item.tagline || '';
        el('blessing').value = item.blessing || '';
        el('mantraPreview').value = item.mantraPreview || '';
        el('audioUrl').value = item.url || '';
        el('thumbnailUrl').value = item.thumbnailUrl || '';
        el('audioKvKey').value = item.audioKvKey || '';
        el('imageKvKey').value = item.imageKvKey || '';
        el('lyrics').value = Array.isArray(item.lyrics) ? item.lyrics.join('\\n') : '';

        if (item.url) {
          el('audioPreview').src = item.url;
          el('audioPreview').classList.remove('hidden');
        }
        if (item.thumbnailUrl) {
          el('imagePreview').src = item.thumbnailUrl;
          el('imagePreview').classList.remove('hidden');
        }

        el('formHeading').textContent = 'Edit Track: ' + item.title;
        el('saveTrackBtn').textContent = 'Save Changes';
        el('resetFormBtn').classList.remove('hidden');
        toggleDeityFields();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      async function deleteTrack(item) {
        if (!window.confirm('Delete "' + item.title + '" from the app catalog?')) {
          return;
        }
        try {
          await apiFetch('/api/admin/catalog/' + encodeURIComponent(item.id), { method: 'DELETE' });
          showBanner('Deleted "' + item.title + '".', 'ok');
          if (el('editingId').value === item.id) {
            resetForm();
          }
          await loadCatalog();
        } catch (err) {
          showBanner(err.message, 'error');
        }
      }

      async function uploadSelectedFile(file, kind) {
        const statusEl = el(kind === 'audio' ? 'audioStatus' : 'imageStatus');
        statusEl.textContent = 'Uploading ' + file.name + '...';

        const fd = new FormData();
        fd.append('kind', kind);
        fd.append('file', file);

        const data = await apiFetch('/api/admin/upload', {
          method: 'POST',
          body: fd,
        });

        statusEl.textContent = 'Uploaded (' + Math.round((data.size || 0) / 1024) + ' KB)';
        if (kind === 'audio') {
          el('audioUrl').value = data.url;
          el('audioKvKey').value = data.key;
          el('audioPreview').src = data.url;
          el('audioPreview').classList.remove('hidden');
        } else {
          el('thumbnailUrl').value = data.url;
          el('imageKvKey').value = data.key;
          el('imagePreview').src = data.url;
          el('imagePreview').classList.remove('hidden');
        }
      }

      el('loginForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        el('loginBtn').disabled = true;
        try {
          await apiFetch('/api/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: el('loginPassword').value }),
          });
          el('loginPassword').value = '';
          showBanner('Signed in to Nirakaar Bhaktimay Admin Studio!', 'ok');
          await checkStatus();
        } catch (err) {
          showBanner(err.message, 'error');
        } finally {
          el('loginBtn').disabled = false;
        }
      });

      el('logoutBtn').addEventListener('click', async () => {
        try {
          await apiFetch('/api/admin/logout', { method: 'POST' });
          await checkStatus();
        } catch (err) {
          showBanner(err.message, 'error');
        }
      });

      el('togglePwdBtn').addEventListener('click', () => {
        el('passwordPanel').classList.toggle('hidden');
      });
      el('cancelPwdBtn').addEventListener('click', () => {
        el('passwordPanel').classList.add('hidden');
      });

      el('changePwdForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await apiFetch('/api/admin/password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ newPassword: el('newAdminPassword').value }),
          });
          el('newAdminPassword').value = '';
          el('passwordPanel').classList.add('hidden');
          showBanner('Admin password updated successfully.', 'ok');
        } catch (err) {
          showBanner(err.message, 'error');
        }
      });

      el('audioFile').addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          await uploadSelectedFile(file, 'audio');
        } catch (err) {
          el('audioStatus').textContent = 'Upload failed: ' + err.message;
          showBanner(err.message, 'error');
        }
      });

      el('imageFile').addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          await uploadSelectedFile(file, 'image');
        } catch (err) {
          el('imageStatus').textContent = 'Upload failed: ' + err.message;
          showBanner(err.message, 'error');
        }
      });

      el('trackForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        el('saveTrackBtn').disabled = true;
        try {
          const editingId = el('editingId').value.trim();
          const payload = {
            section: el('section').value,
            sortOrder: Number(el('sortOrder').value || 10),
            title: el('title').value,
            type: el('type').value,
            deityName: el('deityName').value,
            aartiTitle: el('aartiTitle').value,
            tagline: el('tagline').value,
            blessing: el('blessing').value,
            mantraPreview: el('mantraPreview').value,
            url: el('audioUrl').value,
            thumbnailUrl: el('thumbnailUrl').value,
            audioKvKey: el('audioKvKey').value,
            imageKvKey: el('imageKvKey').value,
            lyrics: el('lyrics').value,
          };

          if (editingId) {
            await apiFetch('/api/admin/catalog/' + encodeURIComponent(editingId), {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });
            showBanner('Track updated! Mobile app users will see changes on next refresh.', 'ok');
          } else {
            await apiFetch('/api/admin/catalog', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });
            showBanner('Published! Track is now live in Nirakaar Bhaktimay.', 'ok');
          }

          resetForm();
          await loadCatalog();
        } catch (err) {
          showBanner(err.message, 'error');
        } finally {
          el('saveTrackBtn').disabled = false;
        }
      });

      el('section').addEventListener('change', toggleDeityFields);
      el('resetFormBtn').addEventListener('click', resetForm);
      el('refreshListBtn').addEventListener('click', loadCatalog);
      el('searchBox').addEventListener('input', (e) => {
        state.search = e.target.value || '';
        renderList();
      });

      document.querySelectorAll('.tab').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.tab').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          state.filter = btn.dataset.filter || 'all';
          renderList();
        });
      });

      checkStatus();
    })();
  </script>
</body>
</html>`;
}
