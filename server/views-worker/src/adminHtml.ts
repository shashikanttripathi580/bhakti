export function renderAdminHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Nirakaar Bhaktimay • Admin Studio</title>
  <style>
    :root {
      --bg: #0b0704;
      --bg-glow: rgba(249, 115, 22, 0.12);
      --surface: rgba(24, 17, 12, 0.92);
      --surface-solid: #17100b;
      --surface-alt: #21160f;
      --surface-hover: #2a1c13;
      --border: rgba(251, 191, 36, 0.14);
      --border-strong: rgba(251, 191, 36, 0.34);
      --text: #fff9f2;
      --muted: #b79c84;
      --subtle: #7e6653;
      --primary: #f97316;
      --primary-hover: #ea580c;
      --gold: #fbbf24;
      --green: #22c55e;
      --blue: #38bdf8;
      --danger: #ef4444;
      --radius: 18px;
      --shadow: 0 18px 45px rgba(0, 0, 0, 0.45);
    }

    * { box-sizing: border-box; }

    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
      background:
        radial-gradient(900px 420px at 50% -80px, var(--bg-glow), transparent 70%),
        var(--bg);
      color: var(--text);
      min-height: 100vh;
      -webkit-font-smoothing: antialiased;
    }

    .hidden { display: none !important; }

    .app-shell {
      max-width: 1080px;
      margin: 0 auto;
      padding: 18px 16px 72px;
    }

    /* Header */
    .topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 18px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 20px;
      backdrop-filter: blur(14px);
      box-shadow: var(--shadow);
      margin-bottom: 18px;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .brand-mark {
      width: 42px;
      height: 42px;
      border-radius: 14px;
      background: linear-gradient(135deg, rgba(249, 115, 22, 0.25), rgba(251, 191, 36, 0.15));
      border: 1px solid var(--border-strong);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      color: var(--gold);
      flex-shrink: 0;
    }

    .brand h1 {
      margin: 0;
      font-size: 17px;
      font-weight: 800;
      letter-spacing: -0.2px;
      color: var(--text);
    }

    .brand-sub {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 2px;
      font-size: 12px;
      color: var(--muted);
    }

    .live-dot {
      width: 7px;
      height: 7px;
      border-radius: 999px;
      background: var(--green);
      box-shadow: 0 0 8px var(--green);
    }

    .row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }

    /* Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      border-radius: 12px;
      border: 1px solid transparent;
      padding: 9px 15px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.16s ease;
      text-decoration: none;
      white-space: nowrap;
    }

    .btn-primary {
      background: linear-gradient(135deg, #f97316, #ea580c);
      color: #fff;
      box-shadow: 0 8px 20px rgba(249, 115, 22, 0.28);
    }
    .btn-primary:hover:not(:disabled) { transform: translateY(-1px); filter: brightness(1.06); }
    .btn-primary:disabled { opacity: 0.55; cursor: not-allowed; }

    .btn-ghost {
      background: var(--surface-alt);
      border-color: var(--border);
      color: var(--text);
    }
    .btn-ghost:hover { background: var(--surface-hover); border-color: var(--border-strong); }

    .btn-danger {
      background: rgba(239, 68, 68, 0.12);
      border-color: rgba(239, 68, 68, 0.35);
      color: #fca5a5;
    }
    .btn-danger:hover { background: rgba(239, 68, 68, 0.2); }

    .btn-sm { padding: 7px 12px; font-size: 12px; border-radius: 10px; }

    /* Primary Studio Navigation Tabs */
    .studio-tabs {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding: 6px;
      background: var(--surface-solid);
      border: 1px solid var(--border);
      border-radius: 16px;
      margin-bottom: 18px;
    }

    .studio-tab {
      flex: 1;
      min-width: 115px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 7px;
      padding: 10px 14px;
      border-radius: 12px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--muted);
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.16s ease;
      white-space: nowrap;
    }
    .studio-tab:hover { color: var(--text); background: rgba(255, 255, 255, 0.03); }
    .studio-tab.active {
      background: linear-gradient(135deg, rgba(249, 115, 22, 0.2), rgba(251, 191, 36, 0.12));
      border-color: var(--border-strong);
      color: var(--gold);
    }

    .tab-badge {
      padding: 2px 7px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 800;
      background: rgba(255, 255, 255, 0.08);
      color: var(--text);
    }

    /* Cards & Grids */
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 20px;
      margin-bottom: 16px;
      box-shadow: var(--shadow);
    }

    .card-title {
      margin: 0 0 4px;
      font-size: 17px;
      font-weight: 800;
      color: var(--text);
    }

    .card-sub {
      margin: 0 0 16px;
      font-size: 13px;
      color: var(--muted);
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(175px, 1fr));
      gap: 12px;
      margin-bottom: 16px;
    }

    .kpi {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 15px 16px;
    }

    .kpi-label {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.7px;
      color: var(--muted);
    }

    .kpi-val {
      margin-top: 6px;
      font-size: 25px;
      font-weight: 800;
      color: var(--gold);
      line-height: 1.15;
    }

    .kpi-note {
      margin-top: 4px;
      font-size: 11px;
      color: var(--subtle);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    /* Upload Workspace */
    .upload-layout {
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      gap: 16px;
      align-items: start;
    }
    @media (max-width: 820px) {
      .upload-layout { grid-template-columns: 1fr; }
    }

    .section-pills {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }

    .section-pill {
      padding: 11px 8px;
      border-radius: 12px;
      border: 1px solid var(--border);
      background: var(--surface-alt);
      color: var(--muted);
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      text-align: center;
      transition: all 0.15s ease;
    }
    .section-pill.active {
      background: rgba(249, 115, 22, 0.18);
      border-color: var(--primary);
      color: var(--text);
    }

    .field { margin-bottom: 14px; }
    label {
      display: block;
      font-size: 12px;
      font-weight: 700;
      color: var(--muted);
      margin-bottom: 6px;
    }

    input, select, textarea {
      width: 100%;
      background: var(--surface-alt);
      border: 1px solid var(--border);
      color: var(--text);
      border-radius: 12px;
      padding: 11px 13px;
      font-size: 14px;
      font-family: inherit;
      outline: none;
      transition: border-color 0.15s ease;
    }
    input:focus, select:focus, textarea:focus { border-color: var(--primary); }
    textarea { min-height: 115px; resize: vertical; line-height: 1.55; }

    .drop-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 14px;
    }
    @media (max-width: 540px) {
      .drop-grid { grid-template-columns: 1fr; }
    }

    .dropzone {
      position: relative;
      border: 1.5px dashed var(--border-strong);
      background: rgba(255, 255, 255, 0.02);
      border-radius: 14px;
      padding: 16px 14px;
      text-align: center;
      cursor: pointer;
      transition: all 0.16s ease;
    }
    .dropzone:hover { background: rgba(249, 115, 22, 0.06); border-color: var(--primary); }
    .dropzone input[type="file"] {
      position: absolute;
      inset: 0;
      opacity: 0;
      cursor: pointer;
      width: 100%;
      height: 100%;
    }
    .drop-icon { font-size: 24px; margin-bottom: 6px; }
    .drop-title { font-size: 13px; font-weight: 700; color: var(--text); }
    .drop-sub { font-size: 11px; color: var(--muted); margin-top: 3px; }

    details.advanced {
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 12px 14px;
      margin-bottom: 16px;
    }
    details.advanced summary {
      cursor: pointer;
      font-size: 13px;
      font-weight: 700;
      color: var(--gold);
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    details.advanced[open] summary { margin-bottom: 14px; }

    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 12px;
    }

    /* Live App Card Preview */
    .preview-phone {
      background: #100b07;
      border: 1px solid var(--border-strong);
      border-radius: 20px;
      padding: 16px;
    }
    .preview-badge {
      display: inline-block;
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.8px;
      text-transform: uppercase;
      color: var(--gold);
      margin-bottom: 10px;
    }
    .app-card-mock {
      background: #1a120c;
      border: 1px solid rgba(251, 191, 36, 0.22);
      border-radius: 16px;
      overflow: hidden;
    }
    .app-card-mock img {
      width: 100%;
      height: 165px;
      object-fit: cover;
      display: block;
      background: #120b06;
    }
    .app-card-body { padding: 12px; }
    .pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      background: rgba(249, 115, 22, 0.16);
      color: var(--gold);
      border: 1px solid rgba(251, 191, 36, 0.25);
    }
    .pill-green { background: rgba(34, 197, 94, 0.14); color: #86efac; border-color: rgba(34, 197, 94, 0.3); }
    .pill-blue { background: rgba(56, 189, 248, 0.14); color: #7dd3fc; border-color: rgba(56, 189, 248, 0.3); }

    /* Lists (Library, Views, Users) */
    .filter-bar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 14px;
    }
    .chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .chip {
      padding: 6px 13px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      border: 1px solid var(--border);
      background: var(--surface-alt);
      color: var(--muted);
      cursor: pointer;
    }
    .chip.active { background: var(--primary); border-color: var(--primary); color: #fff; }
    .search-input { max-width: 280px; padding: 8px 12px; font-size: 13px; }

    .item-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 14px;
      background: var(--surface-alt);
      border: 1px solid var(--border);
      border-radius: 15px;
      padding: 13px 14px;
      margin-bottom: 10px;
    }

    .thumb {
      width: 58px;
      height: 58px;
      border-radius: 12px;
      object-fit: cover;
      border: 1px solid var(--border);
      background: #120a05;
      flex-shrink: 0;
    }

    .avatar {
      width: 44px;
      height: 44px;
      border-radius: 999px;
      object-fit: cover;
      border: 1.5px solid var(--border-strong);
      flex-shrink: 0;
    }

    .avatar-fallback {
      width: 44px;
      height: 44px;
      border-radius: 999px;
      background: linear-gradient(135deg, rgba(249, 115, 22, 0.25), rgba(251, 191, 36, 0.16));
      border: 1.5px solid var(--border-strong);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 16px;
      color: var(--gold);
      flex-shrink: 0;
    }

    .item-main { flex: 1; min-width: 200px; }
    .item-title { font-weight: 700; font-size: 15px; color: var(--text); }
    .item-meta { font-size: 12px; color: var(--muted); margin-top: 3px; }

    audio { width: 100%; max-width: 320px; height: 32px; margin-top: 8px; }

    /* Views Leaderboard */
    .rank-badge {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 13px;
      background: var(--surface-solid);
      border: 1px solid var(--border);
      color: var(--muted);
      flex-shrink: 0;
    }
    .rank-1 { background: rgba(251, 191, 36, 0.2); border-color: rgba(251, 191, 36, 0.55); color: #fde047; }
    .rank-2 { background: rgba(226, 232, 240, 0.16); border-color: rgba(226, 232, 240, 0.4); color: #e2e8f0; }
    .rank-3 { background: rgba(249, 115, 22, 0.18); border-color: rgba(249, 115, 22, 0.45); color: #fdba74; }

    .bar-track {
      width: 100%;
      height: 7px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.06);
      overflow: hidden;
      margin-top: 8px;
    }
    .bar-fill {
      height: 100%;
      border-radius: 999px;
      background: linear-gradient(90deg, #f97316, #fbbf24);
    }

    .toast {
      padding: 12px 16px;
      border-radius: 14px;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 16px;
      border: 1px solid var(--border);
      background: var(--surface-alt);
    }
    .toast.error { border-color: rgba(239, 68, 68, 0.5); background: rgba(239, 68, 68, 0.14); color: #fecaca; }
    .toast.ok { border-color: rgba(34, 197, 94, 0.5); background: rgba(34, 197, 94, 0.14); color: #bbf7d0; }

    .login-box {
      max-width: 440px;
      margin: 48px auto;
    }
    code {
      background: #100905;
      padding: 2px 6px;
      border-radius: 6px;
      color: var(--gold);
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div class="app-shell">
    <!-- Top Header -->
    <div class="topbar">
      <div class="brand">
        <div class="brand-mark">ॐ</div>
        <div>
          <h1>Nirakaar Bhaktimay Studio</h1>
          <div class="brand-sub">
            <span class="live-dot"></span>
            <span>Live Cloud CMS &amp; Analytics</span>
          </div>
        </div>
      </div>

      <div id="topActions" class="row hidden">
        <a href="/api/catalog" target="_blank" class="btn btn-ghost btn-sm">Catalog JSON</a>
        <button id="togglePwdBtn" type="button" class="btn btn-ghost btn-sm">Password</button>
        <button id="logoutBtn" type="button" class="btn btn-danger btn-sm">Logout</button>
      </div>
    </div>

    <div id="globalBanner" class="toast hidden"></div>

    <!-- Sign In View -->
    <div id="loginView" class="card login-box">
      <h2 class="card-title">Welcome Back, Admin</h2>
      <p class="card-sub">Sign in to upload songs, inspect play views, and see app users.</p>

      <div id="setupHint" class="toast hidden">
        <strong>One-Time Password Setup Needed</strong><br /><br />
        In Cloudflare Dashboard &rarr; <strong>Workers &amp; Pages</strong> &rarr; <code>bhakti-views-api</code> &rarr; <strong>Settings</strong> &rarr; <strong>Variables and Secrets</strong> &rarr; <strong>+ Add</strong>:<br />
        &bull; Type: <code>Secret</code><br />
        &bull; Name: <code>ADMIN_PASSWORD</code><br /><br />
        Save &amp; reload this page to sign in.
      </div>

      <form id="loginForm">
        <div class="field">
          <label for="loginPassword">Admin Password</label>
          <input id="loginPassword" type="password" placeholder="Enter your admin password" required />
        </div>
        <button id="loginBtn" type="submit" class="btn btn-primary" style="width:100%;">
          Enter Admin Studio
        </button>
      </form>
    </div>

    <!-- Authenticated Workspace -->
    <div id="dashboardView" class="hidden">
      <!-- Password Change Drawer -->
      <div id="passwordPanel" class="card hidden">
        <div class="row" style="justify-content:space-between; margin-bottom:10px;">
          <h3 class="card-title" style="font-size:15px;">Change Studio Password</h3>
          <button id="cancelPwdBtn" type="button" class="btn btn-ghost btn-sm">Close</button>
        </div>
        <form id="changePwdForm" class="row">
          <input
            id="newAdminPassword"
            type="password"
            minlength="6"
            placeholder="New password (min 6 chars)"
            style="flex:1; min-width:200px;"
            required
          />
          <button type="submit" class="btn btn-primary btn-sm">Save Password</button>
        </form>
      </div>

      <!-- 4-Tab Studio Bar -->
      <div class="studio-tabs">
        <button type="button" class="studio-tab active" data-tab="upload">
          <span>➕</span><span id="uploadTabLabel">Upload Song</span>
        </button>
        <button type="button" class="studio-tab" data-tab="library">
          <span>🎵</span><span>Library</span><span id="badgeLibrary" class="tab-badge">0</span>
        </button>
        <button type="button" class="studio-tab" data-tab="views">
          <span>📊</span><span>Views</span><span id="badgeViews" class="tab-badge">0</span>
        </button>
        <button type="button" class="studio-tab" data-tab="users">
          <span>👥</span><span>Users</span><span id="badgeUsers" class="tab-badge">0</span>
        </button>
      </div>

      <!-- TAB 1: UPLOAD / EDIT (Minimal & Clean) -->
      <div id="panel-upload">
        <div class="upload-layout">
          <div class="card">
            <div class="row" style="justify-content:space-between; margin-bottom:12px;">
              <div>
                <h2 id="formHeading" class="card-title">Upload New Song / Aarti</h2>
                <p class="card-sub" style="margin-bottom:0;">Just choose category, title, audio &amp; photo — it goes live instantly.</p>
              </div>
              <button id="resetFormBtn" type="button" class="btn btn-ghost btn-sm hidden">Cancel Edit</button>
            </div>

            <form id="trackForm">
              <input id="editingId" type="hidden" />
              <input id="section" type="hidden" value="aartis" />
              <input id="audioKvKey" type="hidden" />
              <input id="imageKvKey" type="hidden" />

              <div class="field">
                <label>1. Choose Category *</label>
                <div class="section-pills">
                  <button type="button" class="section-pill active" data-section="aartis">🛕 Aarti</button>
                  <button type="button" class="section-pill" data-section="stutis">🪷 Stuti</button>
                  <button type="button" class="section-pill" data-section="mantras">🎵 Mantra</button>
                </div>
              </div>

              <div class="field">
                <label for="title">2. Song / Aarti Title *</label>
                <input id="title" type="text" placeholder="e.g. श्री गणेश आरती या श्री हनुमान चालीसा" required />
              </div>

              <div class="field">
                <label>3. Audio &amp; Cover Photo</label>
                <div class="drop-grid">
                  <div class="dropzone">
                    <input id="audioFile" type="file" accept="audio/*,.mp3,.m4a,.wav,.aac,.ogg" />
                    <div class="drop-icon">🎧</div>
                    <div class="drop-title">Upload Audio File</div>
                    <div id="audioStatus" class="drop-sub">MP3 / M4A / WAV (max 24 MB)</div>
                  </div>
                  <div class="dropzone">
                    <input id="imageFile" type="file" accept="image/*,.jpg,.jpeg,.png,.webp" />
                    <div class="drop-icon">🖼️</div>
                    <div class="drop-title">Upload Cover Photo</div>
                    <div id="imageStatus" class="drop-sub">JPG / PNG / WEBP (max 8 MB)</div>
                  </div>
                </div>
                <audio id="audioPreview" controls class="hidden" style="max-width:100%;"></audio>
              </div>

              <div class="field">
                <label for="lyrics">4. Lyrics (Optional — 1 line per row)</label>
                <textarea id="lyrics" placeholder="आरती या मंत्र की पंक्तियाँ यहाँ लिखें या पेस्ट करें..."></textarea>
              </div>

              <!-- Optional Advanced Accordion -->
              <details class="advanced">
                <summary>
                  <span>⚙️ Optional Details (Deity, Tagline, Sort Order, Direct URLs)</span>
                  <span style="font-size:11px; color:var(--muted);">Expand</span>
                </summary>
                <div class="grid-2">
                  <div class="field">
                    <label for="audioUrl">Direct Audio URL</label>
                    <input id="audioUrl" type="url" placeholder="Auto-filled after audio upload" />
                  </div>
                  <div class="field">
                    <label for="thumbnailUrl">Direct Cover Photo URL</label>
                    <input id="thumbnailUrl" type="url" placeholder="Auto-filled after photo upload" />
                  </div>
                </div>
                <div class="grid-2">
                  <div class="field">
                    <label for="type">Category Badge</label>
                    <input id="type" type="text" placeholder="e.g. गणेश आरती" />
                  </div>
                  <div class="field">
                    <label for="sortOrder">Sort Order</label>
                    <input id="sortOrder" type="number" value="10" />
                  </div>
                </div>
                <div id="deityFieldsGroup">
                  <div class="grid-2">
                    <div class="field">
                      <label for="deityName">Deity Name</label>
                      <input id="deityName" type="text" placeholder="Auto-uses Title if blank" />
                    </div>
                    <div class="field">
                      <label for="aartiTitle">Reader Heading</label>
                      <input id="aartiTitle" type="text" placeholder="Auto-uses Title if blank" />
                    </div>
                  </div>
                  <div class="grid-2">
                    <div class="field">
                      <label for="tagline">Short Tagline</label>
                      <input id="tagline" type="text" placeholder="e.g. विघ्नहर्ता एवं प्रथम पूज्य" />
                    </div>
                    <div class="field">
                      <label for="blessing">Blessing / Phal</label>
                      <input id="blessing" type="text" placeholder="e.g. सुख, समृद्धि एवं शांति" />
                    </div>
                  </div>
                  <div class="field" style="margin-bottom:0;">
                    <label for="mantraPreview">Mantra Preview</label>
                    <input id="mantraPreview" type="text" placeholder="Optional opening shlok" />
                  </div>
                </div>
              </details>

              <button id="saveTrackBtn" type="submit" class="btn btn-primary" style="width:100%; padding:12px 18px;">
                Publish Live to App
              </button>
            </form>
          </div>

          <!-- Live App Card Preview -->
          <div class="preview-phone">
            <div class="preview-badge">📱 Live App Card Preview</div>
            <div class="app-card-mock">
              <img
                id="previewCover"
                src="https://bhakti-media-ekq.pages.dev/images/deities/ganesha.jpg"
                alt="Preview"
              />
              <div class="app-card-body">
                <div style="margin-bottom:8px;">
                  <span id="previewPill" class="pill">आरती</span>
                </div>
                <div id="previewTitle" style="font-size:16px; font-weight:800; color:var(--text);">
                  श्री गणेश आरती
                </div>
                <div id="previewSub" style="font-size:12px; color:var(--muted); margin-top:4px;">
                  Published tracks appear on the Home screen instantly.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- TAB 2: LIBRARY -->
      <div id="panel-library" class="hidden">
        <div class="card">
          <div class="filter-bar">
            <div class="chips" id="libraryChips">
              <button type="button" class="chip active" data-filter="all">All</button>
              <button type="button" class="chip" data-filter="aartis">Aartis</button>
              <button type="button" class="chip" data-filter="stutis">Stutis</button>
              <button type="button" class="chip" data-filter="mantras">Mantras</button>
            </div>
            <div class="row">
              <input id="searchTracks" type="search" class="search-input" placeholder="Search tracks..." />
              <button id="refreshAllBtn" type="button" class="btn btn-ghost btn-sm">Refresh</button>
            </div>
          </div>
          <div id="tracksList"></div>
        </div>
      </div>

      <!-- TAB 3: PLAY VIEWS & ANALYTICS -->
      <div id="panel-views" class="hidden">
        <div class="kpi-grid">
          <div class="kpi">
            <div class="kpi-label">Total Global Plays</div>
            <div id="kpiTotalPlays" class="kpi-val">0</div>
            <div class="kpi-note">Across all app users</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Top Track</div>
            <div id="kpiTopTrack" class="kpi-val" style="font-size:18px;">—</div>
            <div id="kpiTopTrackCount" class="kpi-note">0 plays</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Published Tracks</div>
            <div id="kpiTrackCount" class="kpi-val">0</div>
            <div id="kpiAvgPlays" class="kpi-note">Avg 0 plays / track</div>
          </div>
        </div>

        <div class="card">
          <div class="row" style="justify-content:space-between; margin-bottom:14px;">
            <div>
              <h2 class="card-title">Play Views Leaderboard</h2>
              <p class="card-sub" style="margin-bottom:0;">Ranked by global plays recorded from Nirakaar Bhaktimay app.</p>
            </div>
            <button id="refreshViewsBtn" type="button" class="btn btn-ghost btn-sm">Refresh</button>
          </div>
          <div id="viewsList"></div>
        </div>
      </div>

      <!-- TAB 4: APP USERS -->
      <div id="panel-users" class="hidden">
        <div class="kpi-grid">
          <div class="kpi">
            <div class="kpi-label">Total App Users</div>
            <div id="kpiTotalUsers" class="kpi-val">0</div>
            <div class="kpi-note">Unique devices &amp; accounts</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Google Signed-In</div>
            <div id="kpiGoogleUsers" class="kpi-val" style="color:var(--blue);">0</div>
            <div class="kpi-note">Verified email profiles</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Name / Guest Users</div>
            <div id="kpiNameUsers" class="kpi-val">0</div>
            <div class="kpi-note">Signed in with display name</div>
          </div>
          <div class="kpi">
            <div class="kpi-label">Active Last 24h</div>
            <div id="kpiActive24h" class="kpi-val" style="color:var(--green);">0</div>
            <div id="kpiActive7d" class="kpi-note">0 active last 7 days</div>
          </div>
        </div>

        <div class="card">
          <div class="filter-bar">
            <div class="chips" id="userChips">
              <button type="button" class="chip active" data-ufilter="all">All Users</button>
              <button type="button" class="chip" data-ufilter="google">Google Sign-In</button>
              <button type="button" class="chip" data-ufilter="name">Name Only</button>
            </div>
            <div class="row">
              <input id="searchUsers" type="search" class="search-input" placeholder="Search name or email..." />
              <button id="refreshUsersBtn" type="button" class="btn btn-ghost btn-sm">Refresh</button>
            </div>
          </div>
          <div id="usersList"></div>
        </div>
      </div>
    </div>
  </div>

  <script>
    (function () {
      const DEFAULT_THUMB = 'https://bhakti-media-ekq.pages.dev/images/deities/ganesha.jpg';
      const state = {
        activeTab: 'upload',
        items: [],
        totalViews: 0,
        users: [],
        userStats: { totalUsers: 0, googleUsers: 0, nameUsers: 0, active24h: 0, active7d: 0 },
        libFilter: 'all',
        libSearch: '',
        userFilter: 'all',
        userSearch: '',
      };

      const el = (id) => document.getElementById(id);

      function showBanner(msg, type) {
        const banner = el('globalBanner');
        banner.textContent = msg;
        banner.className = 'toast ' + (type === 'error' ? 'error' : 'ok');
        banner.classList.remove('hidden');
        setTimeout(() => banner.classList.add('hidden'), 5000);
      }

      function formatTimeAgo(unixSec) {
        if (!unixSec) return 'Never';
        const diff = Math.max(0, Math.floor(Date.now() / 1000) - unixSec);
        if (diff < 60) return 'Just now';
        if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
        if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
        const days = Math.floor(diff / 86400);
        if (days < 7) return days + 'd ago';
        return new Date(unixSec * 1000).toLocaleDateString();
      }

      async function apiFetch(url, options) {
        const res = await fetch(url, Object.assign({ credentials: 'same-origin' }, options || {}));
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || ('Request failed (' + res.status + ')'));
        }
        return data;
      }

      function switchTab(tab) {
        state.activeTab = tab;
        document.querySelectorAll('.studio-tab').forEach((btn) => {
          btn.classList.toggle('active', btn.dataset.tab === tab);
        });
        ['upload', 'library', 'views', 'users'].forEach((name) => {
          el('panel-' + name).classList.toggle('hidden', name !== tab);
        });
      }

      function updatePreview() {
        const section = el('section').value;
        const title = el('title').value.trim() || 'श्री गणेश आरती';
        const badge = el('type').value.trim() || (section === 'mantras' ? 'Mantra' : section === 'stutis' ? 'स्तुति' : 'आरती');
        const tagline = el('tagline').value.trim() || el('deityName').value.trim() || 'Published tracks appear live in the app.';
        const thumb = el('thumbnailUrl').value.trim() || DEFAULT_THUMB;

        el('previewTitle').textContent = title;
        el('previewPill').textContent = badge;
        el('previewSub').textContent = tagline;
        el('previewCover').src = thumb;
      }

      async function checkStatus() {
        try {
          const status = await apiFetch('/api/admin/status');
          if (status.authenticated) {
            el('loginView').classList.add('hidden');
            el('dashboardView').classList.remove('hidden');
            el('topActions').classList.remove('hidden');
            await refreshAllData();
          } else {
            el('dashboardView').classList.add('hidden');
            el('topActions').classList.add('hidden');
            el('loginView').classList.remove('hidden');
            el('setupHint').classList.toggle('hidden', Boolean(status.passwordConfigured));
            el('loginForm').classList.toggle('hidden', !status.passwordConfigured);
          }
        } catch (err) {
          showBanner(err.message, 'error');
        }
      }

      async function loadCatalog() {
        const data = await apiFetch('/api/admin/catalog');
        state.items = Array.isArray(data.items) ? data.items : [];
        state.totalViews = Number(data.totalViews || 0);
        el('badgeLibrary').textContent = String(state.items.length);
        el('badgeViews').textContent = String(state.totalViews);
        renderLibrary();
        renderViews();
      }

      async function loadUsers() {
        const data = await apiFetch('/api/admin/users');
        state.users = Array.isArray(data.users) ? data.users : [];
        state.userStats = data.stats || state.userStats;
        el('badgeUsers').textContent = String(state.userStats.totalUsers || state.users.length);
        renderUsers();
      }

      async function refreshAllData() {
        try {
          await Promise.all([loadCatalog(), loadUsers()]);
        } catch (err) {
          showBanner(err.message, 'error');
        }
      }

      function renderLibrary() {
        const container = el('tracksList');
        container.textContent = '';

        const q = state.libSearch.trim().toLowerCase();
        const filtered = state.items.filter((item) => {
          if (state.libFilter !== 'all' && item.section !== state.libFilter) return false;
          if (!q) return true;
          return (
            (item.title || '').toLowerCase().includes(q) ||
            (item.deityName || '').toLowerCase().includes(q) ||
            (item.type || '').toLowerCase().includes(q)
          );
        });

        if (filtered.length === 0) {
          const empty = document.createElement('div');
          empty.className = 'toast';
          empty.textContent = 'No tracks found.';
          container.appendChild(empty);
          return;
        }

        for (const item of filtered) {
          const row = document.createElement('div');
          row.className = 'item-row';

          const img = document.createElement('img');
          img.className = 'thumb';
          img.src = item.thumbnailUrl || DEFAULT_THUMB;
          img.alt = item.title;
          row.appendChild(img);

          const main = document.createElement('div');
          main.className = 'item-main';

          const title = document.createElement('div');
          title.className = 'item-title';
          title.textContent = item.title;
          main.appendChild(title);

          const meta = document.createElement('div');
          meta.className = 'item-meta';
          meta.textContent =
            item.section.toUpperCase() +
            (item.type ? ' • ' + item.type : '') +
            ' • ▶ ' + (item.views || 0) + ' plays';
          main.appendChild(meta);

          const audio = document.createElement('audio');
          audio.controls = true;
          audio.preload = 'none';
          audio.src = item.url;
          main.appendChild(audio);

          row.appendChild(main);

          const actions = document.createElement('div');
          actions.className = 'row';

          const editBtn = document.createElement('button');
          editBtn.type = 'button';
          editBtn.className = 'btn btn-ghost btn-sm';
          editBtn.textContent = 'Edit';
          editBtn.addEventListener('click', () => startEdit(item));
          actions.appendChild(editBtn);

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'btn btn-danger btn-sm';
          delBtn.textContent = 'Delete';
          delBtn.addEventListener('click', () => deleteTrack(item));
          actions.appendChild(delBtn);

          row.appendChild(actions);
          container.appendChild(row);
        }
      }

      function renderViews() {
        const sorted = [...state.items].sort((a, b) => (b.views || 0) - (a.views || 0));
        const top = sorted[0];
        const maxViews = Math.max(1, top?.views || 0);
        const avg = state.items.length > 0 ? Math.round(state.totalViews / state.items.length) : 0;

        el('kpiTotalPlays').textContent = state.totalViews.toLocaleString();
        el('kpiTopTrack').textContent = top ? top.title : '—';
        el('kpiTopTrackCount').textContent = top ? ((top.views || 0).toLocaleString() + ' plays') : 'No plays yet';
        el('kpiTrackCount').textContent = String(state.items.length);
        el('kpiAvgPlays').textContent = 'Avg ' + avg + ' plays / track';

        const container = el('viewsList');
        container.textContent = '';

        if (sorted.length === 0) {
          const empty = document.createElement('div');
          empty.className = 'toast';
          empty.textContent = 'No track play analytics recorded yet.';
          container.appendChild(empty);
          return;
        }

        sorted.forEach((item, index) => {
          const row = document.createElement('div');
          row.className = 'item-row';

          const rank = document.createElement('div');
          rank.className = 'rank-badge ' + (index === 0 ? 'rank-1' : index === 1 ? 'rank-2' : index === 2 ? 'rank-3' : '');
          rank.textContent = '#' + (index + 1);
          row.appendChild(rank);

          const img = document.createElement('img');
          img.className = 'thumb';
          img.src = item.thumbnailUrl || DEFAULT_THUMB;
          img.alt = item.title;
          row.appendChild(img);

          const main = document.createElement('div');
          main.className = 'item-main';

          const topLine = document.createElement('div');
          topLine.className = 'row';
          topLine.style.justifyContent = 'space-between';

          const title = document.createElement('div');
          title.className = 'item-title';
          title.textContent = item.title;
          topLine.appendChild(title);

          const countPill = document.createElement('span');
          countPill.className = 'pill';
          countPill.textContent = (item.views || 0).toLocaleString() + ' plays';
          topLine.appendChild(countPill);

          main.appendChild(topLine);

          const meta = document.createElement('div');
          meta.className = 'item-meta';
          meta.textContent =
            item.section.toUpperCase() +
            (item.viewsUpdatedAt ? ' • Last played ' + formatTimeAgo(item.viewsUpdatedAt) : ' • No plays yet');
          main.appendChild(meta);

          const barTrack = document.createElement('div');
          barTrack.className = 'bar-track';
          const barFill = document.createElement('div');
          barFill.className = 'bar-fill';
          const pct = item.views > 0 ? Math.max(4, Math.round((item.views / maxViews) * 100)) : 0;
          barFill.style.width = pct + '%';
          barTrack.appendChild(barFill);
          main.appendChild(barTrack);

          row.appendChild(main);
          container.appendChild(row);
        });
      }

      function renderUsers() {
        el('kpiTotalUsers').textContent = String(state.userStats.totalUsers || 0);
        el('kpiGoogleUsers').textContent = String(state.userStats.googleUsers || 0);
        el('kpiNameUsers').textContent = String(state.userStats.nameUsers || 0);
        el('kpiActive24h').textContent = String(state.userStats.active24h || 0);
        el('kpiActive7d').textContent = (state.userStats.active7d || 0) + ' active last 7 days';

        const container = el('usersList');
        container.textContent = '';

        const q = state.userSearch.trim().toLowerCase();
        const filtered = state.users.filter((u) => {
          if (state.userFilter !== 'all' && u.authProvider !== state.userFilter) return false;
          if (!q) return true;
          return (
            (u.name || '').toLowerCase().includes(q) ||
            (u.email || '').toLowerCase().includes(q)
          );
        });

        if (filtered.length === 0) {
          const empty = document.createElement('div');
          empty.className = 'toast';
          empty.textContent =
            state.users.length === 0
              ? 'No active user syncs recorded yet. Once users open the updated app or sign in, they appear here automatically.'
              : 'No users match your search.';
          container.appendChild(empty);
          return;
        }

        for (const user of filtered) {
          const row = document.createElement('div');
          row.className = 'item-row';

          if (user.photoUrl) {
            const avatar = document.createElement('img');
            avatar.className = 'avatar';
            avatar.src = user.photoUrl;
            avatar.alt = user.name;
            row.appendChild(avatar);
          } else {
            const avatarFallback = document.createElement('div');
            avatarFallback.className = 'avatar-fallback';
            avatarFallback.textContent = (user.name || 'ॐ').charAt(0).toUpperCase();
            row.appendChild(avatarFallback);
          }

          const main = document.createElement('div');
          main.className = 'item-main';

          const title = document.createElement('div');
          title.className = 'item-title';
          title.textContent = user.name;
          main.appendChild(title);

          const meta = document.createElement('div');
          meta.className = 'item-meta';
          meta.textContent =
            (user.email || (user.authProvider === 'guest' ? 'Guest Device' : 'Name Sign-In')) +
            ' • ' + (user.platform || 'android').toUpperCase() +
            (user.appVersion ? ' v' + user.appVersion : '') +
            ' • Joined ' + new Date(user.createdAt * 1000).toLocaleDateString();
          main.appendChild(meta);

          row.appendChild(main);

          const right = document.createElement('div');
          right.className = 'row';

          const providerPill = document.createElement('span');
          providerPill.className =
            'pill ' +
            (user.authProvider === 'google' ? 'pill-blue' : '');
          providerPill.textContent =
            user.authProvider === 'google'
              ? 'Google'
              : user.authProvider === 'guest'
                ? 'Guest'
                : 'Name';
          right.appendChild(providerPill);

          const activePill = document.createElement('span');
          activePill.className = 'pill pill-green';
          activePill.textContent = formatTimeAgo(user.lastSeenAt);
          right.appendChild(activePill);

          row.appendChild(right);
          container.appendChild(row);
        }
      }

      function setSection(section) {
        el('section').value = section;
        document.querySelectorAll('.section-pill').forEach((btn) => {
          btn.classList.toggle('active', btn.dataset.section === section);
        });
        el('deityFieldsGroup').classList.toggle('hidden', section === 'mantras');
        updatePreview();
      }

      function resetForm() {
        el('trackForm').reset();
        el('editingId').value = '';
        el('audioKvKey').value = '';
        el('imageKvKey').value = '';
        el('sortOrder').value = '10';
        el('audioStatus').textContent = 'MP3 / M4A / WAV (max 24 MB)';
        el('imageStatus').textContent = 'JPG / PNG / WEBP (max 8 MB)';
        el('audioPreview').classList.add('hidden');
        el('audioPreview').removeAttribute('src');
        el('formHeading').textContent = 'Upload New Song / Aarti';
        el('uploadTabLabel').textContent = 'Upload Song';
        el('saveTrackBtn').textContent = 'Publish Live to App';
        el('resetFormBtn').classList.add('hidden');
        setSection('aartis');
      }

      function startEdit(item) {
        el('editingId').value = item.id;
        setSection(item.section || 'aartis');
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
          el('audioStatus').textContent = 'Current audio attached (upload new to replace)';
        }
        if (item.thumbnailUrl) {
          el('imageStatus').textContent = 'Current cover attached (upload new to replace)';
        }

        el('formHeading').textContent = 'Edit: ' + item.title;
        el('uploadTabLabel').textContent = 'Editing Track';
        el('saveTrackBtn').textContent = 'Save Changes';
        el('resetFormBtn').classList.remove('hidden');
        updatePreview();
        switchTab('upload');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      async function deleteTrack(item) {
        if (!window.confirm('Delete "' + item.title + '" from Nirakaar Bhaktimay?')) {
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

        const data = await apiFetch('/api/admin/upload', { method: 'POST', body: fd });
        statusEl.textContent = 'Ready (' + Math.round((data.size || 0) / 1024) + ' KB)';

        if (kind === 'audio') {
          el('audioUrl').value = data.url;
          el('audioKvKey').value = data.key;
          el('audioPreview').src = data.url;
          el('audioPreview').classList.remove('hidden');
        } else {
          el('thumbnailUrl').value = data.url;
          el('imageKvKey').value = data.key;
          updatePreview();
        }
      }

      // Wire events
      document.querySelectorAll('.studio-tab').forEach((btn) => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
      });

      document.querySelectorAll('.section-pill').forEach((btn) => {
        btn.addEventListener('click', () => setSection(btn.dataset.section));
      });

      ['title', 'type', 'deityName', 'tagline', 'thumbnailUrl'].forEach((id) => {
        el(id).addEventListener('input', updatePreview);
      });

      document.querySelectorAll('#libraryChips .chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#libraryChips .chip').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          state.libFilter = btn.dataset.filter || 'all';
          renderLibrary();
        });
      });

      document.querySelectorAll('#userChips .chip').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('#userChips .chip').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          state.userFilter = btn.dataset.ufilter || 'all';
          renderUsers();
        });
      });

      el('searchTracks').addEventListener('input', (e) => {
        state.libSearch = e.target.value || '';
        renderLibrary();
      });

      el('searchUsers').addEventListener('input', (e) => {
        state.userSearch = e.target.value || '';
        renderUsers();
      });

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
          showBanner('Signed in to Nirakaar Bhaktimay Studio.', 'ok');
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

      el('togglePwdBtn').addEventListener('click', () => el('passwordPanel').classList.toggle('hidden'));
      el('cancelPwdBtn').addEventListener('click', () => el('passwordPanel').classList.add('hidden'));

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
          showBanner('Password updated.', 'ok');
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
        if (!el('audioUrl').value.trim()) {
          showBanner('Please upload an audio file (or paste an Audio URL inside Optional Details).', 'error');
          return;
        }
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
            showBanner('Changes saved! Live in the app.', 'ok');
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

      el('resetFormBtn').addEventListener('click', resetForm);
      el('refreshAllBtn').addEventListener('click', refreshAllData);
      el('refreshViewsBtn').addEventListener('click', loadCatalog);
      el('refreshUsersBtn').addEventListener('click', loadUsers);

      updatePreview();
      checkStatus();
    })();
  </script>
</body>
</html>`;
}
