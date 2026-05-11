// ============================================================
//  LDK AL UMM — APP.JS  (Router + UI + All Pages)
// ============================================================

const App = {
  page: 'dashboard',
  params: {},

  init() {
    DB.init();
    Auth.init();
    this.render();
  },

  go(page, params = {}) {
    this.page = page;
    this.params = params;
    this.render();
    window.scrollTo(0, 0);
  },

  render() {
    const root = document.getElementById('app');
    if (!Auth.u) { root.innerHTML = Pages.auth(); Pages.bindAuth(); return; }
    root.innerHTML = `
      <div class="layout">
        ${UI.sidebar()}
        <div class="main${window.innerWidth<=768?' full':''}" id="mainWrap">
          ${UI.topbar()}
          <div class="page" id="pageWrap">${this.renderPage()}</div>
        </div>
      </div>
      ${UI.modalTpl()}
    `;
    UI.bindGlobal();
  },

  renderPage() {
    const pg = this.page;
    if (pg === 'dashboard')       return Pages.dashboard();
    if (pg === 'divisions')       return Pages.divisions();
    if (pg === 'div-detail')      return Pages.divDetail(this.params.id);
    if (pg === 'programs')        return Pages.programs(this.params);
    if (pg === 'prog-detail')     return Pages.progDetail(this.params.id);
    if (pg === 'calendar')        return Pages.calendar(this.params);
    if (pg === 'announcements')   return Pages.announcements();
    if (pg === 'documentation')   return Pages.documentation();
    if (pg === 'finance')         return Pages.finance();
    if (pg === 'users')           return Pages.users();
    if (pg === 'profile')         return Pages.profile();
    return Pages.dashboard();
  }
};

// ============================================================
//  UI HELPERS
// ============================================================
const UI = {
  sidebar() {
    const u = Auth.u;
    const navMain = [
      { pg:'dashboard', ico:'🏠', lbl:'Beranda' },
      { pg:'divisions', ico:'🏛️', lbl:'Divisi & Bidang' },
      { pg:'programs',  ico:'📋', lbl:'Program Kerja' },
      { pg:'calendar',  ico:'📅', lbl:'Kalender Kegiatan' },
      { pg:'documentation', ico:'📁', lbl:'Dokumentasi' },
      { pg:'announcements', ico:'📢', lbl:'Pengumuman' },
    ];
    const navAdmin = [
      { pg:'finance', ico:'💰', lbl:'Keuangan' },
      { pg:'users',   ico:'👥', lbl:'Manajemen User' },
    ];
    const pending = DB.get('users').filter(u=>u.status_verifikasi==='pending').length;
    return `
    <aside class="sidebar" id="sidebar">
      <div class="sb-brand">
        <div class="sb-logo"><img src="${LOGO_SRC}" alt="LDK Al Umm"></div>
        <div class="sb-brand-text"><h2>LDK Al Umm</h2><span>UMMI Sukabumi</span></div>
      </div>
      <nav class="sb-nav">
        <div class="sb-section">Menu Utama</div>
        ${navMain.map(n=>`
          <button class="sb-item${App.page===n.pg?' active':''}" data-page="${n.pg}">
            <span class="ico">${n.ico}</span>${n.lbl}
          </button>`).join('')}
        ${(u.role==='admin'||u.role==='ketua')?`
          <div class="sb-section" style="margin-top:8px">Admin</div>
          ${navAdmin.map(n=>`
            <button class="sb-item${App.page===n.pg?' active':''}" data-page="${n.pg}">
              <span class="ico">${n.ico}</span>${n.lbl}
              ${n.pg==='users'&&pending>0?`<span class="sb-badge">${pending}</span>`:''}
            </button>`).join('')}
        `:''}
      </nav>
      <div class="sb-foot">
        <div class="sb-user">
          <div class="sb-avatar">${initials(u.name)}</div>
          <div class="sb-user-info">
            <div class="sb-user-name">${u.name}</div>
            <div class="sb-user-role">${roleLabel(u.role)}</div>
          </div>
        </div>
      </div>
    </aside>`;
  },

  topbar() {
    const titles = {dashboard:'Dashboard',divisions:'Divisi & Bidang',programs:'Program Kerja',calendar:'Kalender Kegiatan',announcements:'Pengumuman',finance:'Keuangan',documentation:'Dokumentasi',users:'Manajemen User',profile:'Profil Saya','div-detail':'Detail Divisi','prog-detail':'Detail Program'};
    const anns = DB.get('announcements').slice(0,4);
    return `
    <header class="topbar">
      <div class="topbar-l">
        <button class="tb-toggle" id="sbToggle">☰</button>
        <span class="tb-title">${titles[App.page]||'LDK Al Umm'}</span>
      </div>
      <div class="topbar-r" style="position:relative">
        <button class="tb-btn" id="notifBtn">🔔<span class="tb-dot"></span></button>
        <div class="notif-drop" id="notifDrop">
          <div class="nd-head"><span>Pengumuman</span><span class="t-xs t-muted">${anns.length} terbaru</span></div>
          ${anns.map(a=>`
            <div class="nd-item" onclick="App.go('announcements')">
              <span class="nd-ico">${a.penting?'🔴':'📢'}</span>
              <div><div class="nd-text">${a.title}</div><div class="nd-time">${a.created_at} · ${a.user_name}</div></div>
            </div>`).join('')}
        </div>
        <button class="tb-btn" onclick="App.go('profile')">👤</button>
        <button class="tb-btn" id="logoutBtn" title="Keluar">🚪</button>
      </div>
    </header>`;
  },

  modalTpl() {
    return `<div class="overlay" id="modalOverlay">
      <div class="modal" id="modal">
        <div class="modal-head">
          <h3 id="modalTitle"></h3>
          <button class="modal-close" onclick="UI.closeModal()">✕</button>
        </div>
        <div class="modal-body" id="modalBody"></div>
        <div class="modal-foot" id="modalFoot"></div>
      </div>
    </div>`;
  },

  openModal(title, body, foot='', lg=false) {
    document.getElementById('modalTitle').textContent = title;
    document.getElementById('modalBody').innerHTML = body;
    document.getElementById('modalFoot').innerHTML = foot;
    const m = document.getElementById('modal');
    m.className = 'modal' + (lg?' modal-lg':'');
    document.getElementById('modalOverlay').classList.add('open');
  },

  closeModal() { document.getElementById('modalOverlay').classList.remove('open'); },

  toast(msg, type='ok') {
    const t = document.createElement('div');
    t.className = `toast t-${type}`;
    t.innerHTML = (type==='ok'?'✅':'❌')+' '+msg;
    document.body.appendChild(t);
    setTimeout(()=>t.remove(), 3000);
  },

  confirm(msg, cb) {
    this.openModal('Konfirmasi',
      `<div class="alert al-warn">⚠️ ${msg}</div><p class="t-sm t-muted">Tindakan ini tidak dapat dibatalkan.</p>`,
      `<button class="btn btn-ghost" onclick="UI.closeModal()">Batal</button>
       <button class="btn btn-danger" onclick="(${cb.toString()})();UI.closeModal()">Hapus</button>`
    );
  },

  bindGlobal() {
    // sidebar toggle
    document.getElementById('sbToggle')?.addEventListener('click', ()=>{
      const sb = document.getElementById('sidebar');
      if(window.innerWidth <= 768) sb.classList.toggle('mob-open');
      else {
        sb.classList.toggle('hidden');
        document.getElementById('mainWrap')?.classList.toggle('full');
      }
    });
    // nav items
    document.querySelectorAll('.sb-item[data-page]').forEach(el=>{
      el.addEventListener('click', ()=>{
        App.go(el.dataset.page);
        if(window.innerWidth<=768) document.getElementById('sidebar')?.classList.remove('mob-open');
      });
    });
    // notif
    document.getElementById('notifBtn')?.addEventListener('click', e=>{
      e.stopPropagation();
      document.getElementById('notifDrop')?.classList.toggle('open');
    });
    document.addEventListener('click', ()=>document.getElementById('notifDrop')?.classList.remove('open'));
    // logout
    document.getElementById('logoutBtn')?.addEventListener('click', ()=>{ Auth.logout(); App.render(); });
    // modal close on overlay click
    document.getElementById('modalOverlay')?.addEventListener('click', e=>{
      if(e.target.id==='modalOverlay') UI.closeModal();
    });
  },
};

// ============================================================
//  PAGES
// ============================================================
const Pages = {

  // ── AUTH ──────────────────────────────────────────────────
  auth() {
    return `
    <div class="auth-wrap">
      <div class="auth-pattern"></div>
      <div class="auth-card" id="authCard">
        <div class="auth-logo">
          <div class="auth-logo-img"><img src="${LOGO_SRC}" alt="Logo LDK Al Umm"></div>
          <h1>LDK Al Umm</h1>
          <p>Universitas Muhammadiyah Sukabumi</p>
        </div>
        <div id="authFrm">${this._loginFrm()}</div>
      </div>
    </div>`;
  },

  _loginFrm() {
    return `
      <div class="fg"><label>Email</label><input class="fc" id="lEmail" type="email" placeholder="email@example.com" value="admin@ldkalumm.com"></div>
      <div class="fg"><label>Password</label><input class="fc" id="lPass" type="password" placeholder="••••••••" value="password"></div>
      <div class="al-err alert" id="lErr" style="display:none"></div>
      <button class="btn btn-primary btn-w" onclick="Pages.doLogin()">Masuk →</button>
      <div class="auth-or">atau</div>
      <div class="auth-switch">Belum punya akun? <a onclick="document.getElementById('authFrm').innerHTML=Pages._regFrm()">Daftar sekarang</a></div>
      <div class="auth-hint">
        <strong>Akun Demo:</strong><br>
        admin@ldkalumm.com / password (Admin)<br>
        taufiq@ldkalumm.com / password (Ketua DKM)<br>
        mugni@ldkalumm.com / password (Anggota)<br>
        umum@example.com / password (Umum)
      </div>`;
  },

  _regFrm() {
    const divs = DB.get('divisions');
    return `
      <div class="fw8 mb-3">📝 Buat Akun Baru</div>
      <div class="fg"><label>Nama Lengkap</label><input class="fc" id="rName" placeholder="Nama lengkap Anda"></div>
      <div class="fr2">
        <div class="fg"><label>Email</label><input class="fc" id="rEmail" type="email" placeholder="email@example.com"></div>
        <div class="fg"><label>No. HP</label><input class="fc" id="rHp" placeholder="08xxxxxxxxxx"></div>
      </div>
      <div class="fg"><label>Password</label><input class="fc" id="rPass" type="password" placeholder="Min. 6 karakter"></div>
      <div class="fr2">
        <div class="fg"><label>Daftar sebagai</label>
          <select class="fc" id="rRole">
            <option value="umum">Umum (langsung aktif)</option>
            <option value="anggota">Anggota/Kader</option>
            <option value="pengurus">Pengurus</option>
          </select>
        </div>
        <div class="fg"><label>Minat Divisi</label>
          <select class="fc" id="rDiv">
            <option value="">-- Pilih --</option>
            ${divs.map(d=>`<option value="${d.id}">${d.name}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="al-err alert" id="rErr" style="display:none"></div>
      <button class="btn btn-primary btn-w" onclick="Pages.doRegister()">Daftar Sekarang</button>
      <div class="auth-switch mt-3">Sudah punya akun? <a onclick="document.getElementById('authFrm').innerHTML=Pages._loginFrm()">Masuk</a></div>`;
  },

  bindAuth() {},

  doLogin() {
    const email = document.getElementById('lEmail').value.trim();
    const pw = document.getElementById('lPass').value;
    const res = Auth.login(email, pw);
    if (res.ok) { App.render(); }
    else { const e=document.getElementById('lErr'); e.style.display='flex'; e.textContent=res.msg; }
  },

  doRegister() {
    const name = document.getElementById('rName').value.trim();
    const email = document.getElementById('rEmail').value.trim();
    const no_hp = document.getElementById('rHp').value.trim();
    const password = document.getElementById('rPass').value;
    const role = document.getElementById('rRole').value;
    const divisi_id = parseInt(document.getElementById('rDiv').value)||null;
    if (!name||!email||!password) { const e=document.getElementById('rErr'); e.style.display='flex'; e.textContent='Nama, email, dan password wajib diisi.'; return; }
    const res = Auth.register({name,email,no_hp,password,role,divisi_id});
    if (res.ok) {
      const msg = res.sv==='terverifikasi'
        ? '✅ Registrasi berhasil! Silakan login.'
        : '✅ Registrasi berhasil! Akun Anda menunggu verifikasi admin.';
      document.getElementById('authFrm').innerHTML = `
        <div class="al-success alert">${msg}</div>
        <button class="btn btn-primary btn-w mt-3" onclick="document.getElementById('authFrm').innerHTML=Pages._loginFrm()">Kembali ke Login</button>`;
    } else {
      const e=document.getElementById('rErr'); e.style.display='flex'; e.textContent=res.msg;
    }
  },

  // ── DASHBOARD ─────────────────────────────────────────────
  dashboard() {
    const u = Auth.u;
    const divs = DB.get('divisions');
    const progs = DB.get('work_programs');
    const users = DB.get('users');
    const anns = DB.get('announcements').sort((a,b)=>b.created_at.localeCompare(a.created_at));
    const events = DB.get('events').sort((a,b)=>a.start_date.localeCompare(b.start_date));
    const today = todayStr();
    const upcoming = events.filter(e=>e.start_date>=today).slice(0,4);
    const budgets = DB.get('budget_reports');
    const totalReal = budgets.reduce((s,b)=>s+b.realisasi_anggaran,0);
    const totalAnggar = progs.reduce((s,p)=>s+(p.anggaran_realistis||0),0);
    const aktif = progs.filter(p=>p.status==='berjalan').length;

    return `
      <div class="hero">
        <div class="hero-ar">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</div>
        <h2>Selamat Datang, ${u.name.split(' ')[0]}! 👋</h2>
        <p>Lembaga Dakwah Kampus Al Umm — Universitas Muhammadiyah Sukabumi</p>
        <div class="hero-meta">
          <div class="hero-meta-item">🏛️ ${divs.length} Divisi</div>
          <div class="hero-meta-item">📋 ${progs.length} Program Kerja</div>
          <div class="hero-meta-item">✅ ${aktif} Sedang Berjalan</div>
        </div>
      </div>

      <div class="stats-row">
        <div class="stat-card" onclick="App.go('divisions')" style="cursor:pointer">
          <div class="stat-ico ic-green">🏛️</div>
          <div><div class="stat-val">${divs.length}</div><div class="stat-lbl">Divisi & Bidang</div></div>
        </div>
        <div class="stat-card" onclick="App.go('programs')" style="cursor:pointer">
          <div class="stat-ico ic-gold">📋</div>
          <div><div class="stat-val">${progs.length}</div><div class="stat-lbl">Program Kerja</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-ico ic-blue">👥</div>
          <div><div class="stat-val">${users.filter(u=>u.status_verifikasi==='terverifikasi').length}</div><div class="stat-lbl">Anggota Aktif</div></div>
        </div>
        <div class="stat-card" onclick="App.go('finance')" style="cursor:pointer">
          <div class="stat-ico ic-red">💰</div>
          <div><div class="stat-val">${Math.round(totalReal/1e6)}JT</div><div class="stat-lbl">Realisasi Anggaran</div></div>
        </div>
      </div>

      <div class="g2c" style="gap:18px;margin-bottom:18px">
        <div>
          <div class="sec-title">📅 Kegiatan Mendatang</div>
          ${upcoming.length ? upcoming.map(ev=>{
            const p=DB.one('work_programs',ev.work_program_id);
            const d=p?DB.one('divisions',p.division_id):null;
            const dd=ev.start_date.split('-');
            return `<div class="card mb-3" style="padding:14px">
              <div class="flex items-c g3">
                <div style="width:40px;height:40px;background:var(--g-pale2);border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;flex-shrink:0">
                  <span style="font-size:.65rem;font-weight:900;color:var(--g2)">${dd[2]}</span>
                  <span style="font-size:.6rem;color:var(--g3);font-weight:700">${monthName(parseInt(dd[1])-1)}</span>
                </div>
                <div>
                  <div class="fw7" style="font-size:.85rem">${ev.title}</div>
                  <div class="t-xs t-muted">📍 ${ev.location}${d?' · '+d.name:''}</div>
                </div>
              </div>
            </div>`;
          }).join('') : '<div class="empty"><div class="empty-ico">📅</div><p>Belum ada kegiatan mendatang</p></div>'}
          <button class="btn btn-secondary btn-sm w-full mt-2" onclick="App.go('calendar')">Lihat Semua Kegiatan →</button>
        </div>
        <div>
          <div class="sec-title">📢 Pengumuman Terbaru</div>
          ${anns.slice(0,3).map(a=>`
            <div class="ann-card mb-3">
              <div class="ann-ico" style="background:${a.penting?'#fff1f2':'var(--g-pale)'}">${a.penting?'🔴':'📢'}</div>
              <div>
                <div class="ann-date">${a.created_at} · ${a.user_name}</div>
                <div class="ann-title">${a.title}</div>
                <div class="ann-text">${a.content.substring(0,90)}...</div>
              </div>
            </div>`).join('')}
          <button class="btn btn-secondary btn-sm w-full mt-2" onclick="App.go('announcements')">Semua Pengumuman →</button>
        </div>
      </div>

      <div class="sec-title">🏛️ Semua Divisi & Bidang</div>
      <div class="div-grid">
        ${divs.map(d=>{
          const ketua=DB.where('division_boards','division_id',d.id).find(b=>b.position==='Ketua');
          const prs=DB.where('work_programs','division_id',d.id);
          const boards=DB.where('division_boards','division_id',d.id);
          return `<div class="div-card" onclick="App.go('div-detail',{id:${d.id}})">
            <div class="div-card-top">
              <div class="div-ico">${d.icon}</div>
              <h3>${d.name}</h3>
              <p>${d.description.substring(0,60)}...</p>
            </div>
            <div class="div-card-body">
              ${ketua?`<div class="div-leader">
                <div class="div-leader-av">${initials(ketua.name)}</div>
                <div><div class="div-leader-n">${ketua.name}</div><div class="div-leader-r">Ketua Bidang</div></div>
              </div>`:''}
              <div class="div-stats">
                <div class="ds-item"><div class="ds-val">${prs.length}</div><div class="ds-lbl">Program</div></div>
                <div class="ds-item"><div class="ds-val">${boards.length}</div><div class="ds-lbl">Pengurus</div></div>
                <div class="ds-item"><div class="ds-val">${prs.filter(p=>p.status==='berjalan').length}</div><div class="ds-lbl">Aktif</div></div>
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>`;
  },

  // ── DIVISIONS ─────────────────────────────────────────────
  divisions() {
    const divs = DB.get('divisions');
    return `
      <div class="page-hd">
        <div><h1>Divisi & Bidang</h1><p>Struktur organisasi LDK Al Umm UMMI Sukabumi</p></div>
        ${Auth.isAdmin()?`<button class="btn btn-primary" onclick="Pages.frmDiv()">➕ Tambah Divisi</button>`:''}
      </div>
      <div class="div-grid">
        ${divs.map(d=>{
          const boards=DB.where('division_boards','division_id',d.id);
          const ketua=boards.find(b=>b.position==='Ketua');
          const prs=DB.where('work_programs','division_id',d.id);
          return `<div class="div-card">
            <div class="div-card-top" onclick="App.go('div-detail',{id:${d.id}})" style="cursor:pointer">
              <div class="div-ico">${d.icon}</div>
              <h3>${d.name}</h3>
              <p>${d.description.substring(0,65)}...</p>
            </div>
            <div class="div-card-body">
              ${ketua?`<div class="div-leader">
                <div class="div-leader-av">${initials(ketua.name)}</div>
                <div><div class="div-leader-n">${ketua.name}</div><div class="div-leader-r">Ketua</div></div>
              </div>`:''}
              <div class="div-stats">
                <div class="ds-item"><div class="ds-val">${prs.length}</div><div class="ds-lbl">Program</div></div>
                <div class="ds-item"><div class="ds-val">${boards.length}</div><div class="ds-lbl">Anggota</div></div>
              </div>
              <div class="prog-actions mt-3">
                <button class="btn btn-secondary btn-sm" onclick="App.go('div-detail',{id:${d.id}})">👁️ Detail</button>
                <button class="btn btn-secondary btn-sm" onclick="App.go('programs',{division_id:${d.id}})">📋 Program</button>
                ${Auth.canManageDiv(d.id)?`<button class="btn btn-ghost btn-sm" onclick="Pages.frmDiv(${d.id})">✏️</button>`:''}
              </div>
            </div>
          </div>`;
        }).join('')}
      </div>`;
  },

  frmDiv(id=null) {
    const d=id?DB.one('divisions',id):null;
    UI.openModal(id?'Edit Divisi':'Tambah Divisi',`
      <div class="fr2">
        <div class="fg"><label>Nama Divisi</label><input class="fc" id="fDN" value="${d?.name||''}"></div>
        <div class="fg"><label>Icon (Emoji)</label><input class="fc" id="fDI" value="${d?.icon||'🏛️'}" style="text-align:center;font-size:1.3rem"></div>
      </div>
      <div class="fg"><label>Deskripsi</label><textarea class="fc" id="fDD">${d?.description||''}</textarea></div>
      <div class="fg"><label>Tugas & Wewenang</label><textarea class="fc" id="fDT" style="min-height:110px">${d?.tugas_wewenang||''}</textarea></div>`,
      `<button class="btn btn-ghost" onclick="UI.closeModal()">Batal</button>
       <button class="btn btn-primary" onclick="Pages.saveDiv(${id})">💾 Simpan</button>`);
  },

  saveDiv(id) {
    const data={name:document.getElementById('fDN').value,icon:document.getElementById('fDI').value,description:document.getElementById('fDD').value,tugas_wewenang:document.getElementById('fDT').value};
    if(!data.name){UI.toast('Nama divisi wajib diisi','err');return;}
    id?DB.update('divisions',id,data):DB.insert('divisions',data);
    UI.closeModal(); UI.toast('Divisi berhasil disimpan');
    App.go('divisions');
  },

  // ── DIV DETAIL ────────────────────────────────────────────
  divDetail(id) {
    const d=DB.one('divisions',id);
    if(!d) return '<div class="empty"><div class="empty-ico">❌</div><p>Divisi tidak ditemukan</p></div>';
    const boards=DB.where('division_boards','division_id',id);
    const prs=DB.where('work_programs','division_id',id);
    const canEdit=Auth.canManageDiv(id);
    return `
      <div class="bc"><span onclick="App.go('divisions')">Divisi</span> › <span>${d.name}</span></div>
      <div class="page-hd">
        <div class="flex items-c g4">
          <div style="font-size:3rem">${d.icon}</div>
          <div><h1>${d.name}</h1><p>LDK Al Umm — UMMI Sukabumi</p></div>
        </div>
        ${canEdit?`<div class="flex g2">
          <button class="btn btn-secondary" onclick="Pages.frmDiv(${id})">✏️ Edit</button>
          <button class="btn btn-primary" onclick="Pages.frmBoard(${id})">➕ Pengurus</button>
        </div>`:''}
      </div>

      <div class="g2c mb-4">
        <div class="card"><div class="card-body">
          <div class="fw8 mb-2">📝 Deskripsi</div>
          <p class="t-sm" style="line-height:1.7;color:var(--gray-600)">${d.description}</p>
        </div></div>
        <div class="card"><div class="card-body">
          <div class="fw8 mb-2">⚖️ Tugas & Wewenang</div>
          <p class="t-sm" style="line-height:1.7;color:var(--gray-600)">${d.tugas_wewenang}</p>
        </div></div>
      </div>

      <div class="sec-title">👥 Susunan Pengurus Harian</div>
      <div class="card mb-4"><div class="card-body">
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px">
          ${boards.map(b=>`
            <div style="text-align:center;padding:14px 10px;background:var(--g-pale);border-radius:8px">
              <div style="width:44px;height:44px;border-radius:50%;background:var(--g3);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:1rem;margin:0 auto 8px">${initials(b.name)}</div>
              <div class="fw7 t-sm">${b.name}</div>
              <span class="badge ${b.position==='Ketua'?'bg-gold':b.position==='Sekretaris'?'bg-blue':'bg-green'} mt-2">${b.position}</span>
              ${canEdit?`<br><button class="btn btn-danger btn-xs mt-2" onclick="DB.del('division_boards',${b.id});UI.toast('Pengurus dihapus');App.go('div-detail',{id:${id}})">🗑️</button>`:''}
            </div>`).join('')}
        </div>
      </div></div>

      <div class="sec-title flex jb items-c" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <span>📋 Program Kerja <span style="font-size:.75rem;font-weight:400;color:var(--gray-500)">${prs.length} program</span></span>
        ${canEdit?`<button class="btn btn-primary btn-sm" onclick="Pages.frmProg(null,${id})">➕ Tambah</button>`:''}
      </div>
      ${prs.map(p=>this._progCard(p,canEdit)).join('') || '<div class="empty"><div class="empty-ico">📋</div><p>Belum ada program kerja</p></div>'}`;
  },

  frmBoard(divId) {
    UI.openModal('Tambah Pengurus',`
      <div class="fg"><label>Nama</label><input class="fc" id="fBN" placeholder="Nama pengurus"></div>
      <div class="fg"><label>Jabatan</label>
        <select class="fc" id="fBP">
          <option>Ketua</option><option>Sekretaris</option><option>Bendahara</option><option>Anggota</option>
        </select>
      </div>`,
      `<button class="btn btn-ghost" onclick="UI.closeModal()">Batal</button>
       <button class="btn btn-primary" onclick="Pages.saveBoard(${divId})">Simpan</button>`);
  },

  saveBoard(divId) {
    const name=document.getElementById('fBN').value.trim();
    const position=document.getElementById('fBP').value;
    if(!name){UI.toast('Nama wajib diisi','err');return;}
    DB.insert('division_boards',{division_id:divId,name,position});
    UI.closeModal(); UI.toast('Pengurus berhasil ditambahkan');
    App.go('div-detail',{id:divId});
  },

  // ── PROGRAMS ──────────────────────────────────────────────
  programs(params={}) {
    const {division_id} = params;
    const divs = DB.get('divisions');
    let prs = DB.get('work_programs');
    if (division_id) prs = prs.filter(p=>p.division_id==division_id);
    const activeDiv = division_id ? DB.one('divisions',division_id) : null;
    const canAdd = Auth.isAdmin() || Auth.isKetua();

    const statCounts = {perencanaan:0,berjalan:0,selesai:0};
    prs.forEach(p=>{ if(statCounts[p.status]!==undefined) statCounts[p.status]++; });

    return `
      <div class="page-hd">
        <div>
          <h1>Program Kerja</h1>
          <p>${activeDiv?activeDiv.name:'Semua Divisi'} · ${prs.length} program</p>
        </div>
        ${canAdd?`<button class="btn btn-primary" onclick="Pages.frmProg(null,${division_id||Auth.u?.divisi_id||1})">➕ Tambah Program</button>`:''}
      </div>

      <div class="flex g3 mb-4" style="flex-wrap:wrap;align-items:center">
        <div class="search-box">🔍 <input placeholder="Cari program..." id="pSearch" oninput="Pages.filterProgs()"></div>
        <select class="fc" style="width:auto;padding:7px 12px" onchange="App.go('programs',{division_id:this.value||undefined})">
          <option value="">Semua Divisi</option>
          ${divs.map(d=>`<option value="${d.id}" ${division_id==d.id?'selected':''}>${d.name}</option>`).join('')}
        </select>
        <div class="flex g2">
          <span class="badge bg-blue">📐 ${statCounts.perencanaan} Perencanaan</span>
          <span class="badge bg-green">▶️ ${statCounts.berjalan} Berjalan</span>
          <span class="badge bg-gold">✅ ${statCounts.selesai} Selesai</span>
        </div>
      </div>

      <div id="progList">
        ${prs.map(p=>this._progCard(p, Auth.canEditProg(p))).join('') || '<div class="empty"><div class="empty-ico">📋</div><p>Tidak ada program kerja</p></div>'}
      </div>`;
  },

  filterProgs() {
    const q = document.getElementById('pSearch')?.value.toLowerCase()||'';
    document.querySelectorAll('.prog-card[data-id]').forEach(c=>{
      c.style.display = c.textContent.toLowerCase().includes(q)?'':'none';
    });
  },

  _progCard(p, canEdit=false) {
    const div=DB.one('divisions',p.division_id);
    return `<div class="prog-card mb-3" data-id="${p.id}">
      <div class="prog-top">
        <div>
          <div class="prog-name">${p.name}</div>
          ${div?`<span class="badge bg-blue t-xs mb-2">${div.icon} ${div.name}</span>`:''}
          <div class="prog-desc">${p.description}</div>
        </div>
        <span class="badge ${stBadge(p.status)}">${p.status}</span>
      </div>
      <div class="prog-meta">
        <div class="pm-item">📅 ${p.waktu}</div>
        <div class="pm-item">📍 ${p.tempat}</div>
        <div class="pm-item">👤 ${p.penanggung_jawab}</div>
        <div class="pm-item">💰 ${fRp(p.anggaran_realistis)}</div>
      </div>
      <div class="prog-actions">
        <button class="btn btn-secondary btn-sm" onclick="App.go('prog-detail',{id:${p.id}})">👁️ Detail</button>
        ${canEdit?`
          <button class="btn btn-ghost btn-sm" onclick="Pages.frmProg(${p.id})">✏️ Edit</button>
          <button class="btn btn-danger btn-sm" onclick="Pages.delProg(${p.id})">🗑️</button>
        `:''}
        <button class="btn btn-gold btn-sm" onclick="Pages.exportProgPDF(${p.id})">📄 PDF</button>
      </div>
    </div>`;
  },

  frmProg(id=null, divId=null) {
    const p=id?DB.one('work_programs',id):null;
    const divs=DB.get('divisions');
    UI.openModal(id?'Edit Program Kerja':'Tambah Program Kerja',`
      <div class="fr2">
        <div class="fg"><label>Nama Program</label><input class="fc" id="fpN" value="${p?.name||''}"></div>
        <div class="fg"><label>Divisi</label>
          <select class="fc" id="fpD">${divs.map(d=>`<option value="${d.id}" ${(p?.division_id||divId)==d.id?'selected':''}>${d.name}</option>`).join('')}</select>
        </div>
      </div>
      <div class="fg"><label>Deskripsi</label><textarea class="fc" id="fpDesc">${p?.description||''}</textarea></div>
      <div class="fr2">
        <div class="fg"><label>Dasar</label><input class="fc" id="fpDasar" value="${p?.dasar||''}"></div>
        <div class="fg"><label>Penanggung Jawab</label><input class="fc" id="fpPJ" value="${p?.penanggung_jawab||''}"></div>
      </div>
      <div class="fg"><label>Tujuan</label><textarea class="fc" id="fpTuj" style="min-height:60px">${p?.tujuan||''}</textarea></div>
      <div class="fr2">
        <div class="fg"><label>Sasaran</label><input class="fc" id="fpSas" value="${p?.sasaran||''}"></div>
        <div class="fg"><label>Waktu Pelaksanaan</label><input class="fc" id="fpWkt" value="${p?.waktu||''}"></div>
      </div>
      <div class="fr2">
        <div class="fg"><label>Tempat</label><input class="fc" id="fpTmp" value="${p?.tempat||''}"></div>
        <div class="fg"><label>Status</label>
          <select class="fc" id="fpSt">
            <option ${p?.status==='perencanaan'?'selected':''}>perencanaan</option>
            <option ${p?.status==='berjalan'?'selected':''}>berjalan</option>
            <option ${p?.status==='selesai'?'selected':''}>selesai</option>
          </select>
        </div>
      </div>
      <div class="fr2">
        <div class="fg"><label>Anggaran Optimis (Rp)</label><input class="fc" id="fpAO" type="number" value="${p?.anggaran_optimis||0}"></div>
        <div class="fg"><label>Anggaran Realistis (Rp)</label><input class="fc" id="fpAR" type="number" value="${p?.anggaran_realistis||0}"></div>
      </div>
      <div class="fr2">
        <div class="fg"><label>Indikator Kualitatif</label><textarea class="fc" id="fpIKual" style="min-height:60px">${p?.indikator_kualitatif||''}</textarea></div>
        <div class="fg"><label>Indikator Kuantitatif</label><textarea class="fc" id="fpIKuan" style="min-height:60px">${p?.indikator_kuantitatif||''}</textarea></div>
      </div>`,
      `<button class="btn btn-ghost" onclick="UI.closeModal()">Batal</button>
       <button class="btn btn-primary" onclick="Pages.saveProg(${id})">💾 Simpan</button>`, true);
  },

  saveProg(id) {
    const data={
      division_id:parseInt(document.getElementById('fpD').value),
      name:document.getElementById('fpN').value,
      description:document.getElementById('fpDesc').value,
      dasar:document.getElementById('fpDasar').value,
      tujuan:document.getElementById('fpTuj').value,
      sasaran:document.getElementById('fpSas').value,
      waktu:document.getElementById('fpWkt').value,
      tempat:document.getElementById('fpTmp').value,
      anggaran_optimis:parseInt(document.getElementById('fpAO').value)||0,
      anggaran_realistis:parseInt(document.getElementById('fpAR').value)||0,
      penanggung_jawab:document.getElementById('fpPJ').value,
      indikator_kualitatif:document.getElementById('fpIKual').value,
      indikator_kuantitatif:document.getElementById('fpIKuan').value,
      status:document.getElementById('fpSt').value,
    };
    if(!data.name){UI.toast('Nama program wajib diisi','err');return;}
    if(id) DB.update('work_programs',id,data); else DB.insert('work_programs',data);
    // Sesuai activity: program baru → tambah ke kalender otomatis
    if(!id) DB.insert('events',{work_program_id:DB.nid('work_programs')-1,title:data.name,start_date:todayStr(),end_date:todayStr(),location:data.tempat||'TBD'});
    UI.closeModal(); UI.toast('Program berhasil disimpan');
    App.go('programs',{division_id:data.division_id});
  },

  delProg(id) {
    UI.confirm('Hapus program kerja ini?', ()=>{ DB.del('work_programs',id); UI.toast('Program dihapus'); App.go('programs'); });
  },

  // ── PROG DETAIL ───────────────────────────────────────────
  progDetail(id) {
    const p=DB.one('work_programs',id);
    if(!p) return '<div class="empty"><div class="empty-ico">❌</div><p>Program tidak ditemukan</p></div>';
    const div=DB.one('divisions',p.division_id);
    const acts=DB.where('program_activities','work_program_id',id);
    const budgets=DB.where('budget_reports','work_program_id',id);
    const achvs=DB.where('achievement_indicators','work_program_id',id);
    const canEdit=Auth.canEditProg(p);
    const totalReal=budgets.reduce((s,b)=>s+b.realisasi_anggaran,0);
    const pct=p.anggaran_realistis?Math.min(100,Math.round(totalReal/p.anggaran_realistis*100)):0;

    return `
      <div class="bc"><span onclick="App.go('divisions')">Divisi</span> › <span onclick="App.go('div-detail',{id:${div?.id}})">${div?.name||'-'}</span> › <span>${p.name}</span></div>
      <div class="page-hd">
        <div>
          <h1>${p.name}</h1>
          <div class="flex g2 mt-2"><span class="badge ${stBadge(p.status)}">${p.status}</span>${div?`<span class="badge bg-blue">${div.icon} ${div.name}</span>`:''}</div>
        </div>
        ${canEdit?`<div class="flex g2">
          <button class="btn btn-secondary" onclick="Pages.frmProg(${id})">✏️ Edit</button>
          <button class="btn btn-gold" onclick="Pages.exportProgPDF(${id})">📄 Export PDF</button>
          <button class="btn btn-primary" onclick="Pages.updateStatus(${id})">🔄 Status</button>
        </div>`:`<button class="btn btn-gold" onclick="Pages.exportProgPDF(${id})">📄 Export PDF</button>`}
      </div>

      <div class="tabs" id="pdTabs">
        <button class="tab active" onclick="switchTab(event,'pd-info')">📋 Informasi</button>
        <button class="tab" onclick="switchTab(event,'pd-finance')">💰 Keuangan</button>
        <button class="tab" onclick="switchTab(event,'pd-docs')">📁 Dokumentasi</button>
        <button class="tab" onclick="switchTab(event,'pd-achv')">📊 Indikator</button>
      </div>

      <div class="tab-pane active" id="pd-info">
        <div class="g2c">
          <div class="card"><div class="card-body">
            <table style="width:100%">
              ${[['Dasar',p.dasar],['Tujuan',p.tujuan],['Sasaran',p.sasaran],['Waktu',p.waktu],['Tempat',p.tempat],['Penanggung Jawab',p.penanggung_jawab]].map(([k,v])=>`
              <tr><td style="padding:7px 0;font-weight:700;font-size:.75rem;color:var(--gray-500);width:38%;vertical-align:top">${k}</td><td style="padding:7px 0;font-size:.82rem">${v||'-'}</td></tr>`).join('')}
            </table>
          </div></div>
          <div>
            <div class="card mb-3"><div class="card-body">
              <div class="fw8 mb-2">📝 Deskripsi Program</div>
              <p class="t-sm" style="line-height:1.7;color:var(--gray-600)">${p.description}</p>
            </div></div>
            <div class="card"><div class="card-body">
              <div class="fw8 mb-2">🎯 Indikator Keberhasilan</div>
              <p class="t-sm mb-2"><strong>Kualitatif:</strong> ${p.indikator_kualitatif||'-'}</p>
              <p class="t-sm"><strong>Kuantitatif:</strong> ${p.indikator_kuantitatif||'-'}</p>
            </div></div>
          </div>
        </div>
      </div>

      <div class="tab-pane" id="pd-finance">
        <div class="card mb-4"><div class="card-body">
          <div class="fw8 mb-3">💰 Rekapitulasi Anggaran</div>
          <div class="g2c mb-4">
            <div style="background:var(--g-pale);padding:14px;border-radius:8px;text-align:center">
              <div class="stat-val" style="font-size:1.2rem">${fRp(p.anggaran_optimis)}</div>
              <div class="t-xs t-muted mt-1">Anggaran Optimis</div>
            </div>
            <div style="background:var(--gold-pale);padding:14px;border-radius:8px;text-align:center">
              <div class="stat-val" style="font-size:1.2rem">${fRp(p.anggaran_realistis)}</div>
              <div class="t-xs t-muted mt-1">Anggaran Realistis</div>
            </div>
          </div>
          <div class="bbar-wrap">
            <div class="bbar-top"><span>Realisasi: ${fRp(totalReal)}</span><span>${pct}% terserap</span></div>
            <div class="bbar-bg"><div class="bbar-fill ${pct>100?'over':''}" style="width:${pct}%"></div></div>
          </div>
        </div></div>
        <div class="flex jb items-c mb-3">
          <div class="fw8">Riwayat Pengeluaran</div>
          ${canEdit?`<button class="btn btn-primary btn-sm" onclick="Pages.frmBudget(${id})">➕ Input Pengeluaran</button>`:''}
        </div>
        <div class="card"><div class="tbl-wrap"><table>
          <thead><tr><th>Tanggal</th><th>Jumlah</th><th>Keterangan</th>${canEdit?'<th>Aksi</th>':''}</tr></thead>
          <tbody>
            ${budgets.length?budgets.map(b=>`<tr>
              <td>${b.created_at}</td>
              <td class="fw7 t-green">${fRp(b.realisasi_anggaran)}</td>
              <td>${b.keterangan}</td>
              ${canEdit?`<td><button class="btn btn-danger btn-xs" onclick="DB.del('budget_reports',${b.id});UI.toast('Dihapus');App.go('prog-detail',{id:${id}})">🗑️</button></td>`:''}
            </tr>`).join(''):'<tr><td colspan="4" style="text-align:center;padding:24px;color:var(--gray-400)">Belum ada data pengeluaran</td></tr>'}
          </tbody>
        </table></div></div>
      </div>

      <div class="tab-pane" id="pd-docs">
        <div class="flex jb items-c mb-3">
          <div class="fw8">Laporan Kegiatan</div>
          ${canEdit?`<button class="btn btn-primary btn-sm" onclick="Pages.frmActivity(${id})">➕ Tambah Laporan</button>`:''}
        </div>
        ${acts.length?acts.map(a=>`
          <div class="card mb-3"><div class="card-body">
            <div class="flex jb items-c mb-2">
              <span class="chip">📅 ${a.tgl_pelaksanaan}</span>
              ${canEdit?`<button class="btn btn-danger btn-xs" onclick="DB.del('program_activities',${a.id});UI.toast('Laporan dihapus');App.go('prog-detail',{id:${id}})">🗑️</button>`:''}
            </div>
            <p class="t-sm" style="line-height:1.7">${a.laporan}</p>
          </div></div>`).join(''):
          '<div class="empty"><div class="empty-ico">📁</div><p>Belum ada laporan kegiatan</p></div>'}
      </div>

      <div class="tab-pane" id="pd-achv">
        <div class="flex jb items-c mb-3">
          <div class="fw8">Data Indikator Keberhasilan</div>
          ${canEdit?`<button class="btn btn-primary btn-sm" onclick="Pages.frmAchv(${id})">➕ Input Data</button>`:''}
        </div>
        ${achvs.length?achvs.map(a=>`
          <div class="card mb-3"><div class="card-body">
            <div class="chip mb-3">📅 ${a.bulan_tahun}</div>
            <div class="g2c">
              <div style="background:var(--g-pale);padding:12px;border-radius:8px">
                <div class="t-xs t-muted mb-1">Target Kuantitatif</div>
                <div class="fw7 t-sm">${a.target_kuantitatif}</div>
                <div class="t-xs t-muted mt-2 mb-1">Realisasi Kuantitatif</div>
                <div class="fw8 t-green">${a.realisasi_kuantitatif}</div>
              </div>
              <div style="background:var(--gold-pale);padding:12px;border-radius:8px">
                <div class="t-xs t-muted mb-1">Target Kualitatif</div>
                <div class="fw7 t-sm">${a.target_kualitatif}</div>
                <div class="t-xs t-muted mt-2 mb-1">Realisasi Kualitatif</div>
                <div class="fw8" style="color:#7a4f00">${a.realisasi_kualitatif}</div>
              </div>
            </div>
            ${canEdit?`<div class="mt-3"><button class="btn btn-danger btn-xs" onclick="DB.del('achievement_indicators',${a.id});UI.toast('Data dihapus');App.go('prog-detail',{id:${id}})">🗑️ Hapus</button></div>`:''}
          </div></div>`).join(''):
          '<div class="empty"><div class="empty-ico">📊</div><p>Belum ada data indikator</p></div>'}
      </div>`;
  },

  updateStatus(id) {
    const p=DB.one('work_programs',id);
    UI.openModal('Update Status Program',`
      <p class="t-sm t-muted mb-3">Program: <strong>${p.name}</strong></p>
      <div class="fg"><label>Status Baru</label>
        <select class="fc" id="fStNew">
          <option ${p.status==='perencanaan'?'selected':''}>perencanaan</option>
          <option ${p.status==='berjalan'?'selected':''}>berjalan</option>
          <option ${p.status==='selesai'?'selected':''}>selesai</option>
        </select>
      </div>`,
      `<button class="btn btn-ghost" onclick="UI.closeModal()">Batal</button>
       <button class="btn btn-primary" onclick="DB.update('work_programs',${id},{status:document.getElementById('fStNew').value});UI.closeModal();UI.toast('Status diperbarui');App.go('prog-detail',{id:${id}})">Simpan</button>`);
  },

  frmBudget(progId) {
    UI.openModal('Input Pengeluaran',`
      <div class="fg"><label>Jumlah Realisasi (Rp)</label><input class="fc" id="fBuAmt" type="number" placeholder="0"></div>
      <div class="fg"><label>Keterangan</label><textarea class="fc" id="fBuKet" placeholder="Keterangan pengeluaran..."></textarea></div>`,
      `<button class="btn btn-ghost" onclick="UI.closeModal()">Batal</button>
       <button class="btn btn-primary" onclick="Pages.saveBudget(${progId})">Simpan</button>`);
  },

  saveBudget(progId) {
    const amt=parseInt(document.getElementById('fBuAmt').value)||0;
    const ket=document.getElementById('fBuKet').value;
    DB.insert('budget_reports',{work_program_id:progId,realisasi_anggaran:amt,keterangan:ket});
    UI.closeModal(); UI.toast('Pengeluaran dicatat');
    App.go('prog-detail',{id:progId});
  },

  frmActivity(progId) {
    UI.openModal('Tambah Laporan Kegiatan',`
      <div class="fg"><label>Tanggal Pelaksanaan</label><input class="fc" id="fActD" type="date"></div>
      <div class="fg"><label>Laporan Kegiatan</label><textarea class="fc" id="fActL" style="min-height:130px" placeholder="Tuliskan laporan kegiatan secara lengkap..."></textarea></div>`,
      `<button class="btn btn-ghost" onclick="UI.closeModal()">Batal</button>
       <button class="btn btn-primary" onclick="Pages.saveActivity(${progId})">Simpan</button>`);
  },

  saveActivity(progId) {
    const date=document.getElementById('fActD').value;
    const laporan=document.getElementById('fActL').value;
    if(!date||!laporan){UI.toast('Semua field wajib diisi','err');return;}
    DB.insert('program_activities',{work_program_id:progId,tgl_pelaksanaan:date,laporan,foto:null});
    UI.closeModal(); UI.toast('Laporan berhasil disimpan');
    App.go('prog-detail',{id:progId});
  },

  frmAchv(progId) {
    UI.openModal('Input Indikator Keberhasilan',`
      <div class="fg"><label>Periode</label><input class="fc" id="fAcBul" placeholder="April 2024"></div>
      <div class="fr2">
        <div class="fg"><label>Target Kuantitatif</label><input class="fc" id="fAcTQ" placeholder="50 peserta"></div>
        <div class="fg"><label>Realisasi Kuantitatif</label><input class="fc" id="fAcRQ" placeholder="67 peserta"></div>
      </div>
      <div class="fr2">
        <div class="fg"><label>Target Kualitatif</label><textarea class="fc" id="fAcTKual" placeholder="Kajian berlangsung kondusif..."></textarea></div>
        <div class="fg"><label>Realisasi Kualitatif</label><textarea class="fc" id="fAcRKual" placeholder="Tercapai..."></textarea></div>
      </div>`,
      `<button class="btn btn-ghost" onclick="UI.closeModal()">Batal</button>
       <button class="btn btn-primary" onclick="Pages.saveAchv(${progId})">Simpan</button>`);
  },

  saveAchv(progId) {
    const data={work_program_id:progId,bulan_tahun:document.getElementById('fAcBul').value,target_kuantitatif:document.getElementById('fAcTQ').value,realisasi_kuantitatif:document.getElementById('fAcRQ').value,target_kualitatif:document.getElementById('fAcTKual').value,realisasi_kualitatif:document.getElementById('fAcRKual').value};
    DB.insert('achievement_indicators',data);
    UI.closeModal(); UI.toast('Data indikator disimpan');
    App.go('prog-detail',{id:progId});
  },

  exportProgPDF(id) {
    const p=DB.one('work_programs',id);
    const div=DB.one('divisions',p.division_id);
    const budgets=DB.where('budget_reports','work_program_id',id);
    const acts=DB.where('program_activities','work_program_id',id);
    const totalReal=budgets.reduce((s,b)=>s+b.realisasi_anggaran,0);
    const w=window.open('','_blank');
    w.document.write(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Laporan - ${p.name}</title>
    <style>body{font-family:Arial,sans-serif;padding:36px;max-width:800px;margin:0 auto;color:#1a1a1a}h1{color:#155d38;font-size:1.4rem}h2{color:#155d38;font-size:1rem;border-bottom:2px solid #1e8a52;padding-bottom:6px;margin-top:24px}table{width:100%;border-collapse:collapse;margin:12px 0}td,th{border:1px solid #ddd;padding:9px 12px;text-align:left;font-size:.85rem}th{background:#edfaf3;color:#0a3320;font-weight:bold}.header{text-align:center;padding-bottom:20px;margin-bottom:20px;border-bottom:2px solid #1e8a52}.badge{display:inline-block;padding:3px 10px;border-radius:99px;font-size:.75rem;font-weight:bold;background:#edfaf3;color:#0a3320}</style>
    </head><body>
    <div class="header"><h1>🕌 LDK Al Umm — Universitas Muhammadiyah Sukabumi</h1><p>Laporan Program Kerja</p></div>
    <h1>${p.name} <span class="badge">${p.status}</span></h1>
    <p><strong>Bidang:</strong> ${div?.name||'-'}</p>
    <h2>Detail Program</h2>
    <table>
      <tr><th width="30%">Dasar</th><td>${p.dasar}</td></tr>
      <tr><th>Tujuan</th><td>${p.tujuan}</td></tr>
      <tr><th>Sasaran</th><td>${p.sasaran}</td></tr>
      <tr><th>Waktu Pelaksanaan</th><td>${p.waktu}</td></tr>
      <tr><th>Tempat</th><td>${p.tempat}</td></tr>
      <tr><th>Penanggung Jawab</th><td>${p.penanggung_jawab}</td></tr>
      <tr><th>Anggaran Optimis</th><td>${fRp(p.anggaran_optimis)}</td></tr>
      <tr><th>Anggaran Realistis</th><td>${fRp(p.anggaran_realistis)}</td></tr>
      <tr><th>Realisasi Anggaran</th><td>${fRp(totalReal)}</td></tr>
      <tr><th>Indikator Kualitatif</th><td>${p.indikator_kualitatif}</td></tr>
      <tr><th>Indikator Kuantitatif</th><td>${p.indikator_kuantitatif}</td></tr>
    </table>
    ${acts.length?`<h2>Laporan Kegiatan</h2><table><thead><tr><th>Tanggal</th><th>Laporan</th></tr></thead><tbody>${acts.map(a=>`<tr><td>${a.tgl_pelaksanaan}</td><td>${a.laporan}</td></tr>`).join('')}</tbody></table>`:''}
    ${budgets.length?`<h2>Realisasi Anggaran</h2><table><thead><tr><th>Tanggal</th><th>Jumlah</th><th>Keterangan</th></tr></thead><tbody>${budgets.map(b=>`<tr><td>${b.created_at}</td><td>${fRp(b.realisasi_anggaran)}</td><td>${b.keterangan}</td></tr>`).join('')}</tbody></table>`:''}
    <p style="margin-top:40px;font-size:.75rem;color:#666">Dicetak pada: ${new Date().toLocaleDateString('id-ID',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</p>
    <script>window.print();setTimeout(()=>window.close(),1500);<\/script>
    </body></html>`);
  },

  // ── CALENDAR ──────────────────────────────────────────────
  calendar(params={}) {
    const now=new Date();
    const year=params.year||now.getFullYear();
    const month=params.month!==undefined?params.month:now.getMonth();
    const events=DB.get('events');
    const progs=DB.get('work_programs');
    const mNames=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
    const firstDay=new Date(year,month,1).getDay();
    const daysInMonth=new Date(year,month+1,0).getDate();
    const todayS=now.toISOString().split('T')[0];
    const canAdd=Auth.isAdmin()||Auth.isKetua();

    const cells=[];
    for(let i=0;i<firstDay;i++) cells.push(null);
    for(let d=1;d<=daysInMonth;d++) cells.push(d);
    while(cells.length%7!==0) cells.push(null);

    return `
      <div class="page-hd">
        <div><h1>Kalender Kegiatan</h1><p>Jadwal program kerja LDK Al Umm ${year}</p></div>
        ${canAdd?`<button class="btn btn-primary" onclick="Pages.frmEvent()">➕ Tambah Kegiatan</button>`:''}
      </div>

      <div class="card mb-4"><div class="card-body">
        <div class="flex items-c jb mb-4">
          <button class="btn btn-ghost btn-sm" onclick="App.go('calendar',{month:${month===0?11:month-1},year:${month===0?year-1:year}})">‹ Sebelumnya</button>
          <h2 class="fw9" style="font-size:1.2rem">${mNames[month]} ${year}</h2>
          <button class="btn btn-ghost btn-sm" onclick="App.go('calendar',{month:${month===11?0:month+1},year:${month===11?year+1:year}})">Berikutnya ›</button>
        </div>
        <div class="cal-grid">
          ${['Min','Sen','Sel','Rab','Kam','Jum','Sab'].map(d=>`<div class="cal-dh">${d}</div>`).join('')}
          ${cells.map(day=>{
            if(!day) return '<div class="cal-cell other"></div>';
            const ds=`${year}-${String(month+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
            const dayEvs=events.filter(e=>e.start_date<=ds&&e.end_date>=ds);
            return `<div class="cal-cell${ds===todayS?' today':''}">
              <div class="cal-dn">${day}</div>
              ${dayEvs.slice(0,2).map((e,i)=>`<div class="cal-ev${i%2?' ev-gold':''}" title="${e.title}">${e.title}</div>`).join('')}
              ${dayEvs.length>2?`<div class="cal-ev" style="background:var(--gray-200);color:var(--gray-500)">+${dayEvs.length-2} lagi</div>`:''}
            </div>`;
          }).join('')}
        </div>
      </div></div>

      <div class="sec-title">📋 Daftar Semua Kegiatan</div>
      <div class="card"><div class="tbl-wrap"><table>
        <thead><tr><th>Kegiatan</th><th>Program</th><th>Tanggal</th><th>Lokasi</th>${canAdd?'<th>Aksi</th>':''}</tr></thead>
        <tbody>
          ${events.sort((a,b)=>a.start_date.localeCompare(b.start_date)).map(ev=>{
            const prog=progs.find(p=>p.id==ev.work_program_id);
            return `<tr>
              <td class="fw7">${ev.title}</td>
              <td>${prog?`<span class="badge bg-blue">${prog.name}</span>`:'-'}</td>
              <td>${ev.start_date}${ev.end_date!==ev.start_date?' s/d '+ev.end_date:''}</td>
              <td>${ev.location}</td>
              ${canAdd?`<td class="flex g2">
                <button class="btn btn-ghost btn-xs" onclick="Pages.frmEvent(${ev.id})">✏️</button>
                <button class="btn btn-danger btn-xs" onclick="DB.del('events',${ev.id});UI.toast('Kegiatan dihapus');App.go('calendar',{month:${month},year:${year}})">🗑️</button>
              </td>`:''}
            </tr>`;
          }).join('')}
        </tbody>
      </table></div></div>`;
  },

  frmEvent(id=null) {
    const ev=id?DB.one('events',id):null;
    const progs=DB.get('work_programs');
    UI.openModal(id?'Edit Kegiatan':'Tambah Kegiatan',`
      <div class="fg"><label>Judul Kegiatan</label><input class="fc" id="fEvT" value="${ev?.title||''}"></div>
      <div class="fg"><label>Program Kerja</label>
        <select class="fc" id="fEvP">${progs.map(p=>`<option value="${p.id}" ${ev?.work_program_id==p.id?'selected':''}>${p.name}</option>`).join('')}</select>
      </div>
      <div class="fr2">
        <div class="fg"><label>Tanggal Mulai</label><input class="fc" id="fEvS" type="date" value="${ev?.start_date||''}"></div>
        <div class="fg"><label>Tanggal Selesai</label><input class="fc" id="fEvE" type="date" value="${ev?.end_date||''}"></div>
      </div>
      <div class="fg"><label>Lokasi</label><input class="fc" id="fEvL" value="${ev?.location||''}"></div>`,
      `<button class="btn btn-ghost" onclick="UI.closeModal()">Batal</button>
       <button class="btn btn-primary" onclick="Pages.saveEvent(${id})">Simpan</button>`);
  },

  saveEvent(id) {
    const data={title:document.getElementById('fEvT').value,work_program_id:parseInt(document.getElementById('fEvP').value),start_date:document.getElementById('fEvS').value,end_date:document.getElementById('fEvE').value||document.getElementById('fEvS').value,location:document.getElementById('fEvL').value};
    if(!data.title||!data.start_date){UI.toast('Judul dan tanggal wajib diisi','err');return;}
    id?DB.update('events',id,data):DB.insert('events',data);
    UI.closeModal(); UI.toast('Kegiatan disimpan');
    App.go('calendar');
  },

  // ── ANNOUNCEMENTS ─────────────────────────────────────────
  announcements() {
    const anns=DB.get('announcements').sort((a,b)=>b.created_at.localeCompare(a.created_at));
    const canPost=Auth.canPost();
    return `
      <div class="page-hd">
        <div><h1>Pengumuman</h1><p>${anns.length} pengumuman</p></div>
        ${canPost?`<button class="btn btn-primary" onclick="Pages.frmAnn()">📢 Buat Pengumuman</button>`:''}
      </div>
      ${anns.map(a=>`
        <div class="ann-card mb-3">
          <div class="ann-ico" style="background:${a.penting?'#fff1f2':'var(--g-pale)'}">${a.penting?'🔴':'📢'}</div>
          <div style="flex:1">
            <div class="flex jb items-c" style="flex-wrap:wrap;gap:8px">
              <div>
                <div class="ann-date">${a.created_at} · ${a.user_name}</div>
                <div class="ann-title">${a.title}</div>
                ${a.penting?'<span class="badge bg-red t-xs">Penting</span>':''}
              </div>
              ${canPost?`<button class="btn btn-danger btn-xs" onclick="Pages.delAnn(${a.id})">🗑️</button>`:''}
            </div>
            <div class="ann-text mt-2">${a.content}</div>
          </div>
        </div>`).join('')}
      ${!anns.length?'<div class="empty"><div class="empty-ico">📢</div><p>Belum ada pengumuman</p></div>':''}`;
  },

  frmAnn() {
    UI.openModal('Buat Pengumuman',`
      <div class="fg"><label>Judul Pengumuman</label><input class="fc" id="fAnT" placeholder="Judul pengumuman..."></div>
      <div class="fg"><label>Isi Pengumuman</label><textarea class="fc" id="fAnC" style="min-height:130px" placeholder="Tulis isi pengumuman..."></textarea></div>
      <label class="form-check"><input type="checkbox" id="fAnP"> Tandai sebagai Penting</label>`,
      `<button class="btn btn-ghost" onclick="UI.closeModal()">Batal</button>
       <button class="btn btn-primary" onclick="Pages.saveAnn()">📢 Kirim</button>`);
  },

  saveAnn() {
    const title=document.getElementById('fAnT').value.trim();
    const content=document.getElementById('fAnC').value.trim();
    const penting=document.getElementById('fAnP').checked;
    if(!title||!content){UI.toast('Judul dan isi wajib diisi','err');return;}
    DB.insert('announcements',{title,content,penting,user_id:Auth.u.id,user_name:Auth.u.name});
    UI.closeModal(); UI.toast('Pengumuman berhasil dikirim');
    App.go('announcements');
  },

  delAnn(id) {
    UI.confirm('Hapus pengumuman ini?',()=>{ DB.del('announcements',id); UI.toast('Pengumuman dihapus'); App.go('announcements'); });
  },

  // ── DOCUMENTATION ─────────────────────────────────────────
  documentation() {
    const acts=DB.get('program_activities').sort((a,b)=>b.tgl_pelaksanaan.localeCompare(a.tgl_pelaksanaan));
    const progs=DB.get('work_programs');
    return `
      <div class="page-hd"><div><h1>Dokumentasi Kegiatan</h1><p>${acts.length} laporan kegiatan tersimpan</p></div></div>
      ${acts.length?acts.map(a=>{
        const prog=progs.find(p=>p.id==a.work_program_id);
        const div=prog?DB.one('divisions',prog.division_id):null;
        return `<div class="card mb-3"><div class="card-body">
          <div class="flex items-c g3 mb-3">
            <div style="width:40px;height:40px;background:var(--g-pale);border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:1.1rem;flex-shrink:0">📁</div>
            <div>
              <div class="fw7">${prog?.name||'—'}</div>
              <div class="t-xs t-muted">${div?.name||''} · ${a.tgl_pelaksanaan}</div>
            </div>
          </div>
          <p class="t-sm" style="line-height:1.7">${a.laporan}</p>
          ${prog?`<button class="btn btn-secondary btn-sm mt-3" onclick="App.go('prog-detail',{id:${prog.id}})">Lihat Program →</button>`:''}
        </div></div>`;
      }).join(''):'<div class="empty"><div class="empty-ico">📁</div><p>Belum ada dokumentasi kegiatan</p></div>'}`;
  },

  // ── FINANCE ───────────────────────────────────────────────
  finance() {
    if(!Auth.isAdmin()&&!Auth.isKetua()) return '<div class="alert al-warn">⚠️ Anda tidak memiliki akses ke halaman ini.</div>';
    const divs=DB.get('divisions');
    const progs=DB.get('work_programs');
    const budgets=DB.get('budget_reports');
    const totalAR=progs.reduce((s,p)=>s+(p.anggaran_realistis||0),0);
    const totalReal=budgets.reduce((s,b)=>s+b.realisasi_anggaran,0);
    return `
      <div class="page-hd"><div><h1>Keuangan</h1><p>Rekapitulasi anggaran seluruh program kerja</p></div></div>
      <div class="stats-row mb-6">
        <div class="stat-card"><div class="stat-ico ic-green">💰</div><div><div class="stat-val" style="font-size:1rem">${fRp(totalAR)}</div><div class="stat-lbl">Total Anggaran Realistis</div></div></div>
        <div class="stat-card"><div class="stat-ico ic-gold">✅</div><div><div class="stat-val" style="font-size:1rem">${fRp(totalReal)}</div><div class="stat-lbl">Total Realisasi</div></div></div>
        <div class="stat-card"><div class="stat-ico ic-blue">📊</div><div><div class="stat-val">${totalAR?Math.round(totalReal/totalAR*100):0}%</div><div class="stat-lbl">Serapan Anggaran</div></div></div>
        <div class="stat-card"><div class="stat-ico ic-red">📉</div><div><div class="stat-val" style="font-size:1rem">${fRp(totalAR-totalReal)}</div><div class="stat-lbl">Sisa Anggaran</div></div></div>
      </div>
      <div class="sec-title">Rekapitulasi per Divisi</div>
      ${divs.map(div=>{
        const dps=progs.filter(p=>p.division_id==div.id);
        const dAR=dps.reduce((s,p)=>s+(p.anggaran_realistis||0),0);
        const dReal=dps.reduce((s,p)=>{
          return s+budgets.filter(b=>b.work_program_id==p.id).reduce((ss,b)=>ss+b.realisasi_anggaran,0);
        },0);
        const pct=dAR?Math.min(100,Math.round(dReal/dAR*100)):0;
        return `<div class="card mb-3">
          <div class="card-hd"><span class="card-title">${div.icon} ${div.name}</span><span class="badge bg-blue">${dps.length} program</span></div>
          <div class="card-body">
            <div class="g2c mb-3" style="gap:10px">
              <div class="t-sm"><span class="t-muted">Anggaran Realistis: </span><strong>${fRp(dAR)}</strong></div>
              <div class="t-sm"><span class="t-muted">Realisasi: </span><strong class="t-green">${fRp(dReal)}</strong></div>
            </div>
            <div class="bbar-wrap"><div class="bbar-top"><span>Serapan ${pct}%</span><span>Sisa ${fRp(dAR-dReal)}</span></div>
              <div class="bbar-bg"><div class="bbar-fill" style="width:${pct}%"></div></div>
            </div>
            <div class="tbl-wrap mt-3"><table>
              <thead><tr><th>Program</th><th>Status</th><th>Anggaran</th><th>Realisasi</th><th>Serapan</th></tr></thead>
              <tbody>${dps.map(p=>{
                const r=budgets.filter(b=>b.work_program_id==p.id).reduce((s,b)=>s+b.realisasi_anggaran,0);
                const pp=p.anggaran_realistis?Math.round(r/p.anggaran_realistis*100):0;
                return `<tr>
                  <td><span class="fw7 t-sm" style="cursor:pointer;color:var(--g3)" onclick="App.go('prog-detail',{id:${p.id}})">${p.name}</span></td>
                  <td><span class="badge ${stBadge(p.status)}">${p.status}</span></td>
                  <td>${fRp(p.anggaran_realistis)}</td>
                  <td>${fRp(r)}</td>
                  <td><span class="badge ${pp>80?'bg-red':pp>50?'bg-gold':'bg-green'}">${pp}%</span></td>
                </tr>`;
              }).join('')}</tbody>
            </table></div>
          </div>
        </div>`;
      }).join('')}`;
  },

  // ── USERS ─────────────────────────────────────────────────
  users() {
    if(!Auth.isAdmin()) return '<div class="alert al-warn">⚠️ Halaman ini hanya untuk Administrator.</div>';
    const users=DB.get('users');
    const divs=DB.get('divisions');
    const pending=users.filter(u=>u.status_verifikasi==='pending');
    return `
      <div class="page-hd"><div><h1>Manajemen User</h1><p>${users.length} pengguna terdaftar</p></div></div>
      ${pending.length?`<div class="alert al-warn mb-4">⚠️ <strong>${pending.length} akun</strong> menunggu verifikasi Admin.</div>`:''}

      <div class="tabs mb-4">
        <button class="tab active" onclick="switchTab(event,'u-all')">Semua (${users.length})</button>
        <button class="tab" onclick="switchTab(event,'u-pending')">Pending (${pending.length})</button>
        <button class="tab" onclick="switchTab(event,'u-aktif')">Aktif (${users.filter(u=>u.status_verifikasi==='terverifikasi').length})</button>
      </div>

      <div class="tab-pane active" id="u-all">
        <div class="card"><div class="tbl-wrap"><table>
          <thead><tr><th>Nama</th><th>Email</th><th>Divisi</th><th>Role</th><th>Status</th><th>Aksi</th></tr></thead>
          <tbody>${users.map(u=>this._userRow(u,divs)).join('')}</tbody>
        </table></div></div>
      </div>

      <div class="tab-pane" id="u-pending">
        <div class="card"><div class="tbl-wrap"><table>
          <thead><tr><th>Nama</th><th>Email</th><th>Divisi</th><th>Role</th><th>Terdaftar</th><th>Aksi</th></tr></thead>
          <tbody>${pending.length?pending.map(u=>`<tr>
            <td class="fw7">${u.name}</td>
            <td class="t-sm">${u.email}</td>
            <td class="t-sm">${divs.find(d=>d.id==u.divisi_id)?.name||'-'}</td>
            <td><span class="badge bg-gray">${roleLabel(u.role)}</span></td>
            <td class="t-sm">${u.created_at}</td>
            <td class="flex g2">
              <button class="btn btn-primary btn-xs" onclick="Pages.verifyUser(${u.id},true)">✅ Setujui</button>
              <button class="btn btn-danger btn-xs" onclick="Pages.verifyUser(${u.id},false)">✕ Tolak</button>
            </td>
          </tr>`).join(''):'<tr><td colspan="6" style="text-align:center;padding:24px;color:var(--gray-400)">Tidak ada akun pending</td></tr>'}</tbody>
        </table></div></div>
      </div>

      <div class="tab-pane" id="u-aktif">
        <div class="card"><div class="tbl-wrap"><table>
          <thead><tr><th>Nama</th><th>Email</th><th>Divisi</th><th>Role</th><th>Aksi</th></tr></thead>
          <tbody>${users.filter(u=>u.status_verifikasi==='terverifikasi').map(u=>this._userRow(u,divs)).join('')}</tbody>
        </table></div></div>
      </div>`;
  },

  _userRow(u,divs) {
    const div=divs.find(d=>d.id==u.divisi_id);
    return `<tr>
      <td><div class="flex items-c g2">
        <div style="width:26px;height:26px;border-radius:50%;background:var(--g3);color:#fff;display:flex;align-items:center;justify-content:center;font-size:.6rem;font-weight:800;flex-shrink:0">${initials(u.name)}</div>
        <span class="fw7 t-sm">${u.name}</span>
      </div></td>
      <td class="t-sm">${u.email}</td>
      <td class="t-sm">${div?.name||'-'}</td>
      <td><span class="badge bg-blue">${roleLabel(u.role)}</span></td>
      <td><span class="badge ${stBadge(u.status_verifikasi)}">${u.status_verifikasi}</span></td>
      <td class="flex g2">
        ${u.status_verifikasi==='pending'?`<button class="btn btn-primary btn-xs" onclick="Pages.verifyUser(${u.id},true)">✅</button><button class="btn btn-danger btn-xs" onclick="Pages.verifyUser(${u.id},false)">✕</button>`:''}
        <button class="btn btn-ghost btn-xs" onclick="Pages.frmRole(${u.id})">✏️ Role</button>
        ${u.id!==Auth.u.id?`<button class="btn btn-danger btn-xs" onclick="Pages.delUser(${u.id})">🗑️</button>`:''}
      </td>
    </tr>`;
  },

  verifyUser(id, approved) {
    DB.update('users',id,{status_verifikasi:approved?'terverifikasi':'ditolak'});
    UI.toast(approved?'Akun berhasil diverifikasi':'Akun ditolak');
    App.go('users');
  },

  delUser(id) {
    UI.confirm('Hapus pengguna ini?',()=>{ DB.del('users',id); UI.toast('User dihapus'); App.go('users'); });
  },

  frmRole(id) {
    const u=DB.one('users',id);
    UI.openModal(`Edit Role: ${u.name}`,`
      <div class="fg"><label>Role</label>
        <select class="fc" id="fRoleV">
          <option value="umum" ${u.role==='umum'?'selected':''}>Umum</option>
          <option value="anggota" ${u.role==='anggota'?'selected':''}>Anggota/Kader</option>
          <option value="pengurus" ${u.role==='pengurus'?'selected':''}>Pengurus</option>
          <option value="ketua" ${u.role==='ketua'?'selected':''}>Ketua Bidang</option>
          <option value="admin" ${u.role==='admin'?'selected':''}>Administrator</option>
        </select>
      </div>
      <div class="fg"><label>Divisi</label>
        <select class="fc" id="fRoleD">
          <option value="">— Tidak ada —</option>
          ${DB.get('divisions').map(d=>`<option value="${d.id}" ${u.divisi_id==d.id?'selected':''}>${d.name}</option>`).join('')}
        </select>
      </div>`,
      `<button class="btn btn-ghost" onclick="UI.closeModal()">Batal</button>
       <button class="btn btn-primary" onclick="DB.update('users',${id},{role:document.getElementById('fRoleV').value,divisi_id:parseInt(document.getElementById('fRoleD').value)||null});UI.closeModal();UI.toast('Role diperbarui');App.go('users')">Simpan</button>`);
  },

  // ── PROFILE ───────────────────────────────────────────────
  profile() {
    const u=Auth.u;
    const div=u.divisi_id?DB.one('divisions',u.divisi_id):null;
    const myProgs=u.divisi_id?DB.where('work_programs','division_id',u.divisi_id):[];
    return `
      <div class="page-hd"><h1>Profil Saya</h1></div>
      <div class="g2c" style="gap:18px">
        <div>
          <div class="card mb-3">
            <div class="card-body" style="text-align:center;padding:28px">
              <div style="width:72px;height:72px;border-radius:50%;background:linear-gradient(135deg,var(--g3),var(--g1));color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.7rem;font-weight:900;margin:0 auto 14px">${initials(u.name)}</div>
              <div class="fw9" style="font-size:1.1rem">${u.name}</div>
              <span class="badge bg-blue mt-2">${roleLabel(u.role)}</span>
              ${div?`<div class="t-sm t-muted mt-2">${div.name}</div>`:''}
              <div class="t-sm t-muted">${u.email}</div>
              <div class="t-sm t-muted">${u.no_hp||'-'}</div>
              <div class="mt-3"><span class="badge ${stBadge(u.status_verifikasi)}">${u.status_verifikasi}</span></div>
            </div>
          </div>
          ${Auth.isAdmin()?`<div class="card"><div class="card-body">
            <div class="fw8 mb-3">⚙️ Admin Tools</div>
            <button class="btn btn-danger btn-sm w-full mb-2" onclick="if(confirm('Reset semua data ke kondisi awal?')){DB.reset();location.reload()}">🔄 Reset Data ke Default</button>
            <button class="btn btn-ghost btn-sm w-full" onclick="Auth.logout();App.render()">🚪 Keluar</button>
          </div></div>`:`<button class="btn btn-danger btn-sm w-full" onclick="Auth.logout();App.render()">🚪 Keluar dari Akun</button>`}
        </div>
        <div>
          <div class="card mb-3">
            <div class="card-hd"><span class="card-title">✏️ Edit Profil</span></div>
            <div class="card-body">
              <div class="fg"><label>Nama Lengkap</label><input class="fc" id="pN" value="${u.name}"></div>
              <div class="fg"><label>Email</label><input class="fc" value="${u.email}" disabled></div>
              <div class="fg"><label>Nomor HP</label><input class="fc" id="pH" value="${u.no_hp||''}"></div>
              <div class="fg"><label>Password Baru (kosongkan jika tidak ingin ubah)</label><input class="fc" id="pP" type="password" placeholder="Password baru..."></div>
              <button class="btn btn-primary" onclick="Pages.saveProfile()">💾 Simpan Perubahan</button>
            </div>
          </div>
          ${div&&myProgs.length?`<div class="card">
            <div class="card-hd"><span class="card-title">📋 Program Kerjaku</span></div>
            <div class="card-body">
              ${myProgs.slice(0,4).map(p=>`<div class="flex jb items-c mb-2 pb-2" style="border-bottom:1px solid var(--gray-100)">
                <div>
                  <div class="fw7 t-sm">${p.name}</div>
                  <div class="t-xs t-muted">${p.waktu}</div>
                </div>
                <span class="badge ${stBadge(p.status)}">${p.status}</span>
              </div>`).join('')}
              <button class="btn btn-secondary btn-sm w-full mt-2" onclick="App.go('programs',{division_id:${u.divisi_id}})">Lihat Semua →</button>
            </div>
          </div>`:''}
        </div>
      </div>`;
  },

  saveProfile() {
    const name=document.getElementById('pN').value.trim();
    const no_hp=document.getElementById('pH').value.trim();
    const pw=document.getElementById('pP').value;
    const update={name,no_hp};
    if(pw) update.password=pw;
    DB.update('users',Auth.u.id,update);
    Auth.u={...Auth.u,...update};
    localStorage.setItem('ldk_session',JSON.stringify(Auth.u));
    UI.toast('Profil berhasil diperbarui');
    App.go('profile');
  },
};

// ── GLOBAL HELPERS ────────────────────────────────────────────
function roleLabel(r){ const m={admin:'Administrator',ketua:'Ketua Bidang',pengurus:'Pengurus',anggota:'Anggota/Kader',umum:'Umum'}; return m[r]||r; }

function switchTab(e, paneId) {
  const tabs=e.target.closest('.tabs');
  tabs?.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  e.target.classList.add('active');
  const container=e.target.closest('.page')||document.getElementById('pageWrap');
  container?.querySelectorAll('.tab-pane').forEach(p=>p.classList.remove('active'));
  document.getElementById(paneId)?.classList.add('active');
}

// DB.nid helper
DB.nid = function(k){ const d=this.get(k); return d.length?Math.max(...d.map(r=>r.id))+1:1; };
