/* Dompetku — catatan keuangan pribadi, 100% offline, data di localStorage */
(function () {
  'use strict';
  const KEY = 'dompetku-v1';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => ymd(new Date());
  const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const fmt = n => (n < 0 ? '−' : '') + 'Rp ' + Math.round(Math.abs(n)).toLocaleString('id-ID');
  const fmtShort = n => {
    const a = Math.abs(n), s = n < 0 ? '−' : '';
    if (a >= 1e9) return s + (a / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' M';
    if (a >= 1e6) return s + (a / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
    if (a >= 1e3) return s + Math.round(a / 1e3).toLocaleString('id-ID') + ' rb';
    return s + Math.round(a);
  };
  const pct = (a, b) => b > 0 ? Math.round(a / b * 100) : 0;

  /* ---------- Data default ---------- */
  const DEFAULT_CATS = {
    in: [
      ['gaji', '💼', 'Gaji'], ['freelance', '💻', 'Freelance'], ['bonus', '🎁', 'Bonus / THR'],
      ['dividen', '📈', 'Dividen'], ['bunga', '🏦', 'Bunga / Imbal hasil'], ['jual', '🏷️', 'Penjualan'],
      ['sewa', '🏠', 'Sewa / Properti'], ['hadiah', '🎉', 'Hadiah'], ['refund', '↩️', 'Refund / Cashback'], ['lain-in', '➕', 'Lainnya']
    ],
    out: [
      ['makan', '🍛', 'Makanan'], ['minum', '🥤', 'Minuman & Kopi'], ['jajan', '🍩', 'Jajan / Camilan'], ['belanja', '🛒', 'Belanja Harian'],
      ['transport', '🚌', 'Transportasi Umum'], ['ojol', '🛵', 'Ojek Online'], ['bensin', '⛽', 'Bensin'], ['servis', '🔧', 'Servis Kendaraan'],
      ['tiket', '🎫', 'Tiket & Perjalanan'], ['tagihan', '💡', 'Listrik & Air'], ['pulsa', '📶', 'Pulsa & Internet'], ['kos', '🏘️', 'Sewa / Kos'],
      ['liburan', '🏖️', 'Liburan & Wisata'], ['sehat', '💊', 'Kesehatan'], ['didik', '📚', 'Pendidikan Formal'], ['kursus', '🎓', 'Kursus & Pengembangan Diri'], ['hiburan', '🎬', 'Hiburan & Langganan'], ['fashion', '👕', 'Pakaian & Perawatan'],
      ['rumah', '🧺', 'Rumah Tangga'], ['ortu', '🤲', 'Kiriman Orang Tua'], ['saudara', '👫', 'Kiriman Adik / Kakak'], ['sosial', '🤝', 'Sosial & Donasi'], ['cicilan', '💳', 'Cicilan / Utang'],
      ['tabungan', '🐰', 'Tabungan', 1], ['investasi', '📊', 'Investasi', 1], ['darurat', '🛟', 'Dana Darurat', 1], ['danalibur', '🧳', 'Dana Liburan & Belanja', 1], ['lain-out', '📦', 'Lainnya']
    ]
  };
  /* ---------- Tema ---------- */
  const UI_DEFAULT = { theme: 'hutan', custom: '#0f5c4e', mode: 'auto', hero: 'gradient', name: '', saveIcon: '🐰', seasonal: true, anim: true, bg: false, bgDim: 'mid', splash: true };
  const THEMES = {
    hutan: { name: 'Hutan', l: ['#0f5c4e', '#1d7a5f'], d: ['#4fb49c', '#6cc6a0'] },
    samudra: { name: 'Samudra', l: ['#1f4e8c', '#2b6cb0'], d: ['#6fa8ef', '#5fc1e6'] },
    senja: { name: 'Senja', l: ['#b4462a', '#c46a1c'], d: ['#f08a62', '#f2a85b'] },
    lavender: { name: 'Lavender', l: ['#5b46a8', '#8048b0'], d: ['#a99af0', '#c39af0'] },
    sakura: { name: 'Sakura', l: ['#b03a6b', '#c24a5c'], d: ['#f08cb4', '#f4a3a8'] },
    kopi: { name: 'Kopi', l: ['#6b4a2e', '#8a5a34'], d: ['#c99a6e', '#d6ad7c'] },
    malam: { name: 'Malam', l: ['#243040', '#3d4f66'], d: ['#9fb3c8', '#b8c4d4'] },
    emas: { name: 'Emas', l: ['#7d5f00', '#9a6b08'], d: ['#e0b43c', '#ecc55a'] },
    tosca: { name: 'Tosca', l: ['#0b6b73', '#12807a'], d: ['#4cc3c9', '#62d0b8'] }
  };
  const SAVE_ICONS = ['🐰', '🐱', '🐻', '🦊', '🐼', '🐨', '🐹', '🐸', '🐥', '🦄', '🐢', '🐳', '💰', '🏦', '🫙', '💎', '🌱', '⭐', '🎯', '🪙', '🍀', '🌸', '🔥', '❤️'];
  const hex2rgb = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(x => x + x).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const rgb2hex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => rgb2hex(hex2rgb(a).map((v, i) => v + (hex2rgb(b)[i] - v) * t));
  const lum = h => { const c = hex2rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const shiftHue = (h, deg) => { let [r, g, b] = hex2rgb(h).map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let hh = 0, ss = 0; const ll = (mx + mn) / 2;
    if (mx !== mn) { const dd = mx - mn; ss = ll > .5 ? dd / (2 - mx - mn) : dd / (mx + mn); hh = mx === r ? (g - b) / dd + (g < b ? 6 : 0) : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4; hh /= 6; }
    hh = (hh + deg / 360 + 1) % 1; const f = (p, q, t) => { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    if (!ss) return rgb2hex([ll * 255, ll * 255, ll * 255]); const q = ll < .5 ? ll * (1 + ss) : ll + ss - ll * ss, p = 2 * ll - q; return rgb2hex([f(p, q, hh + 1 / 3), f(p, q, hh), f(p, q, hh - 1 / 3)].map(v => v * 255)); };
  function themeColors(ui, dark) {
    if (ui.theme === 'custom') {
      let c = ui.custom || '#0f5c4e';
      if (dark) { c = lum(c) < .25 ? mix(c, '#ffffff', .4) : c; return [c, shiftHue(mix(c, '#ffffff', .1), 18)]; }
      if (lum(c) > .3) c = mix(c, '#000000', .35);
      return [c, shiftHue(c, 18)];
    }
    const t = THEMES[ui.theme] || THEMES.hutan; return dark ? t.d : t.l;
  }
  /* ---------- Tema musiman ---------- */
  // Tanggal hari raya bergerak (perkiraan pemerintah RI / kalender astronomis); di luar tabel diperkirakan otomatis
  const ISLAMIC = { 2026: ['2026-02-19', '2026-03-21', '2026-05-27'], 2027: ['2027-02-08', '2027-03-10', '2027-05-17'], 2028: ['2028-01-28', '2028-02-26', '2028-05-05'], 2029: ['2029-01-16', '2029-02-14', '2029-04-24'], 2030: ['2030-01-05', '2030-02-04', '2030-04-13'] };
  const IMLEK = { 2026: '2026-02-17', 2027: '2027-02-06', 2028: '2028-01-26', 2029: '2029-02-13', 2030: '2030-02-03', 2031: '2031-01-23', 2032: '2032-02-11' };
  const SEASONS = {
    newyear: { name: 'Tahun Baru', e: '🎆', l: ['#1b2a4a', '#3a2f6b'], d: ['#8fa8ff', '#d4b25a'], p: ['✨', '🎆', '🎇', '⭐'], tip: 'Tahun baru, target baru! Atur target tabungan bulanan sekarang.' },
    winter: { name: 'Winter Wonderland', e: '❄️', l: ['#2c5a85', '#3f7fa8'], d: ['#9cc9f0', '#bfe3f5'], p: ['❄️', '❅', '❆'], tip: 'Tagihan akhir tahun sudah lewat — saatnya mulai lagi dengan catatan rapi.' },
    rain: { name: 'Musim Hujan', e: '☔', l: ['#2f5d62', '#3e6f7a'], d: ['#7fc4c9', '#9fd3cf'], p: ['💧', '☔', '🌧️'], tip: 'Sedia payung sebelum hujan: pastikan Dana Darurat terisi.' },
    valentine: { name: 'Valentine', e: '💝', l: ['#b0284f', '#c2416b'], d: ['#f48fb1', '#f7a3b8'], p: ['💗', '💝', '🌹', '💕'], tip: 'Rayakan cinta tanpa jebol dompet — tetapkan budget kado dulu.' },
    imlek: { name: 'Imlek', e: '🧧', l: ['#b71c1c', '#b5470b'], d: ['#ff8a80', '#ffcc66'], p: ['🧧', '🏮', '🍊', '✨'], tip: 'Gong Xi Fa Cai! Dapat angpau? Catat sebagai Hadiah & sisihkan sebagian.' },
    ramadan: { name: 'Ramadan', e: '🌙', l: ['#0f4d3a', '#1d6b4f'], d: ['#7fd1ae', '#e0c068'], p: ['🌙', '⭐', '🏮', '✨'], tip: 'Hati-hati lapar mata saat buka puasa. Rencanakan zakat & THR sejak sekarang.' },
    lebaran: { name: 'Idul Fitri', e: '🕌', l: ['#14633f', '#2e7d32'], d: ['#8fdcae', '#c9e58a'], p: ['🕌', '✨', '🌙', '💚'], tip: 'THR masuk? Bagi dulu: zakat, keluarga, tabungan — baru belanja.' },
    adha: { name: 'Idul Adha', e: '🐐', l: ['#4e5d2a', '#66702c'], d: ['#c5d88a', '#e0d090'], p: ['🐐', '🐄', '✨'], tip: 'Rencana kurban tahun depan? Mulai sisihkan sedikit tiap bulan.' },
    spring: { name: 'Musim Semi', e: '🌸', l: ['#9c3d6b', '#8a4a7a'], d: ['#f5a3c7', '#b8e0a0'], p: ['🌸', '🌷', '🍃'], tip: 'Bersih-bersih keuangan: cek langganan yang sudah tidak dipakai.' },
    kartini: { name: 'Hari Kartini', e: '🌺', l: ['#7a3b69', '#9c4f6e'], d: ['#e3a3d0', '#f0b8a8'], p: ['🌺', '🌼', '✨'], tip: 'Perempuan berdaya, finansial berdaya. Habis gelap terbitlah tabungan!' },
    earth: { name: 'Bulan Bumi', e: '🌍', l: ['#2e6b3a', '#3f7f4a'], d: ['#8fd19e', '#a8e0a0'], p: ['🌱', '🍃', '🌍'], tip: 'Hemat listrik & air = hemat tagihan. Bumi senang, dompet tenang.' },
    hardiknas: { name: 'Hari Pendidikan', e: '📚', l: ['#2d4a8a', '#3c5fa8'], d: ['#9fb6f0', '#b5c8f5'], p: ['📚', '✏️', '🎓'], tip: 'Investasi terbaik adalah ilmu — cek pos Kursus & Pengembangan Diri.' },
    dry: { name: 'Musim Kemarau', e: '🌻', l: ['#a0520f', '#b0600f'], d: ['#f5b56b', '#f7c98a'], p: ['🌻', '☀️', '🌾'], tip: 'Cuaca cerah, dompet juga harus cerah. Cek laju pengeluaranmu.' },
    holiday: { name: 'Liburan Sekolah', e: '🏖️', l: ['#0b6e8a', '#0f7f86'], d: ['#6fd0e8', '#8fe3d6'], p: ['🏖️', '☀️', '🐚', '🌊'], tip: 'Liburan? Bayar lewat Tarik Tabungan dari Dana Liburan, bukan uang harian.' },
    school: { name: 'Tahun Ajaran Baru', e: '🎒', l: ['#5a3fa0', '#3f5fb0'], d: ['#b5a3f0', '#a3c0f5'], p: ['🎒', '📒', '✏️'], tip: 'Biaya sekolah & kursus? Catat di Pendidikan supaya terlihat totalnya.' },
    kite: { name: 'Musim Layangan', e: '🪁', l: ['#1f6fa8', '#2a7fb0'], d: ['#8cc8f2', '#ffb38a'], p: ['🪁', '☁️', '🌤️'], tip: 'Hiburan terbaik kadang gratis. Akhir pekan hemat, yuk!' },
    merdeka: { name: 'HUT RI', e: '🇮🇩', l: ['#b3151f', '#c62828'], d: ['#ff8a8a', '#ffd6d6'], p: ['🇮🇩', '🎉', '⭐'], tip: 'Merdeka finansial dimulai dari mencatat. Dirgahayu Indonesia!' },
    dusk: { name: 'Senja Kemarau', e: '🌅', l: ['#a8461f', '#b0521f'], d: ['#f59a6b', '#f7b88a'], p: ['🌅', '🍂', '✨'], tip: 'Akhir bulan mendekat — cek sisa anggaran per kategori.' },
    coffee: { name: 'September Ngopi', e: '☕', l: ['#5d3a1f', '#7a4d2a'], d: ['#d2a07a', '#e0b894'], p: ['☕', '🫘', '🍪'], tip: 'Kurangi kopi kekinian 2× seminggu = hemat ±Rp200 rb sebulan.' },
    autumn: { name: 'Musim Gugur', e: '🍂', l: ['#9a4a12', '#7a3a10'], d: ['#f0a060', '#e8b070'], p: ['🍂', '🍁', '🍃'], tip: 'Gugurkan pengeluaran yang tidak perlu, seperti daun di musim gugur.' },
    batik: { name: 'Hari Batik', e: '🪡', l: ['#6b3d1e', '#8a5228'], d: ['#d9a77a', '#e5bf95'], p: ['🪡', '✨', '🟤'], tip: 'Bangga pakai batik! Beli secukupnya, catat di Belanja & Liburan.' },
    halloween: { name: 'Halloween', e: '🎃', l: ['#4a2a7a', '#a8400b'], d: ['#b39af0', '#ffa060'], p: ['🎃', '🦇', '👻', '🕸️'], tip: 'Jangan takut lihat saldo! 👻 Buru pengeluaran "hantu" (langganan terlupa).' },
    pahlawan: { name: '11.11 & Hari Pahlawan', e: '🛒', l: ['#a31621', '#b0382b'], d: ['#ff8a80', '#ffab91'], p: ['🛒', '🎖️', '✨'], tip: 'Jadi pahlawan dompet: tahan checkout 11.11, cek anggaran dulu.' },
    harbolnas: { name: 'Harbolnas 12.12', e: '🛍️', l: ['#ad1457', '#b84a0c'], d: ['#f48fb1', '#ffb74d'], p: ['🛍️', '🏷️', '✨'], tip: 'Diskon besar? Pastikan masuk anggaran Belanja & Liburan.' },
    natal: { name: 'Natal', e: '🎄', l: ['#1b5e20', '#9a1c1c'], d: ['#81c784', '#ef9a9a'], p: ['❄️', '🎄', '⭐', '🎁'], tip: 'Musim kado! Buat daftar & budget kado sebelum belanja.' },
    countdown: { name: 'Hitung Mundur Tahun Baru', e: '🥂', l: ['#1b2a4a', '#5b2a6b'], d: ['#8fa8ff', '#e0a3ff'], p: ['✨', '🎉', '🥂', '🎆'], tip: 'Review setahun: ekspor "Semua data" ke Excel & lihat polanya.' }
  };
  // Rentang tetap (MM-DD), dicek berurutan — yang lebih spesifik ditaruh di atas
  const FIXED = [
    ['01-01', '01-07', 'newyear'], ['01-08', '01-31', 'winter'], ['02-07', '02-15', 'valentine'], ['02-01', '03-19', 'rain'],
    ['04-15', '04-22', 'kartini'], ['03-20', '04-30', 'spring'], ['05-01', '05-07', 'hardiknas'], ['05-08', '05-31', 'earth'],
    ['06-01', '06-20', 'dry'], ['06-21', '07-15', 'holiday'], ['07-16', '07-31', 'school'], ['08-01', '08-09', 'kite'],
    ['08-10', '08-20', 'merdeka'], ['08-21', '08-31', 'dusk'], ['09-01', '09-22', 'coffee'], ['10-01', '10-03', 'batik'],
    ['09-23', '10-23', 'autumn'], ['10-24', '11-02', 'halloween'], ['11-08', '11-11', 'pahlawan'], ['11-03', '12-09', 'rain'],
    ['12-10', '12-12', 'harbolnas'], ['12-13', '12-26', 'natal'], ['12-27', '12-31', 'countdown']
  ];
  function islamicFor(y) {
    if (ISLAMIC[y]) return [ISLAMIC[y]];
    const base = ISLAMIC[2030], out = [];
    for (let k = -40; k <= 80; k++) { const r = base.map(d => addD(d, Math.round(k * 354.367))); if (+r[1].slice(0, 4) === y || +r[0].slice(0, 4) === y || +r[2].slice(0, 4) === y) out.push(r); }
    return out;
  }
  function seasonAt(ds) {
    const y = +ds.slice(0, 4);
    for (const yy of [y, y + 1, y - 1]) for (const [ram, fitri, adha] of islamicFor(yy)) {
      if (ds >= addD(fitri, -7) && ds <= addD(fitri, 7)) return 'lebaran';
      if (ds >= ram && ds < addD(fitri, -7)) return 'ramadan';
      if (ds >= addD(adha, -3) && ds <= addD(adha, 2)) return 'adha';
    }
    const im = IMLEK[y]; if (im && ds >= addD(im, -6) && ds <= addD(im, 6)) return 'imlek';
    const md = ds.slice(5);
    for (const [a, b, id] of FIXED) if (md >= a && md <= b) return id;
    return 'rain';
  }
  const curSeason = () => SEASONS[seasonAt(today())];
  function seasonCalendar(y) {
    const out = []; let cur = null;
    for (let d = `${y}-01-01`; d <= `${y}-12-31`; d = addD(d, 1)) {
      const id = seasonAt(d);
      if (cur && cur.id === id) cur.to = d; else { cur = { id, from: d, to: d }; out.push(cur); }
    }
    return out;
  }
  function particles() {
    if (!S.ui.seasonal || !S.ui.anim) return '';
    const se = curSeason(); let h = '<div class="parts" aria-hidden="true">';
    for (let i = 0; i < 12; i++) {
      const e = se.p[i % se.p.length], l = (i * 83 + 7) % 100, dur = 8 + (i * 37 % 7), del = -(i * 1.7), sz = 13 + (i * 5 % 10);
      h += `<span style="left:${l}%;animation-duration:${dur}s;animation-delay:${del}s;font-size:${sz}px">${e}</span>`;
    }
    return h + '</div>';
  }
  function seasonRibbon() {
    if (!S.ui.seasonal) return '';
    const se = curSeason();
    return `<button class="ribbon" id="ribbon"><span class="re">${se.e}</span><span><b>${esc(se.name)}</b> · ${esc(se.tip)}</span></button>`;
  }

  const mq = matchMedia('(prefers-color-scheme: dark)');
  function applyTheme(ui = S.ui) {
    const dark = ui.mode === 'dark' || (ui.mode === 'auto' && mq.matches);
    const root = document.documentElement;
    root.classList.toggle('dark', dark);
    const [b1, b2] = ui.seasonal ? SEASONS[seasonAt(today())][dark ? 'd' : 'l'] : themeColors(ui, dark);
    const ink = lum(mix(b1, b2, .5)) > .35 ? '#0b0b0b' : '#ffffff';
    root.style.setProperty('--brand', b1); root.style.setProperty('--brand2', b2); root.style.setProperty('--brand-ink', ink);
    root.classList.toggle('hasbg', !!(ui.bg && bgURL));
    root.dataset.dim = ui.bgDim || 'mid';
    const layer = document.getElementById('bgLayer'); if (layer) layer.style.backgroundImage = ui.bg && bgURL ? `url(${bgURL})` : '';
    const meta = document.querySelector('meta[name=theme-color]'); if (meta) meta.content = dark ? '#121211' : mix(b1, '#f4f3ef', .95);
  }
  mq.addEventListener && mq.addEventListener('change', () => { if (S.ui.mode === 'auto') applyTheme(); });
  const SI = () => (S.ui && S.ui.saveIcon) || '🐰';
  const timeGreet = () => { const h = new Date().getHours(); return h < 4 ? 'Selamat malam' : h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'; };
  function heroHello() {
    return `<div class="hello"><div class="hi">Hai, ${S.ui.name ? esc(S.ui.name) : 'kamu'} 👋</div><div class="sub">${timeGreet()} · ${S.ui.seasonal ? curSeason().e + ' ' + esc(curSeason().name) : SI() + ' semangat mencatat!'}</div></div>`;
  }
  function greeting() { return ''; }
  /* ---------- Foto latar ---------- */
  let bgURL = null;
  async function loadBg() { bgURL = await idbGet('bgImage') || null; applyTheme(); }
  async function pickBg(file) {
    try {
      const img = await createImageBitmap(file);
      const sc = Math.min(1, 1400 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const url = c.toDataURL('image/jpeg', .82);
      await idbPut('bgImage', url); bgURL = url; return true;
    } catch (e) { toast('Gagal memuat foto'); return false; }
  }
  /* ---------- Splash sapaan ---------- */
  function splash() {
    if (!S.ui.splash || !S.onboarded) return;
    try { if (sessionStorage.getItem('dk-splash')) return; sessionStorage.setItem('dk-splash', '1'); } catch (e) { }
    const se = curSeason();
    const el = document.createElement('div'); el.className = 'splash'; el.innerHTML = `<div class="sp-in">
      <div class="sp-e">${S.ui.seasonal ? se.e : SI()}</div>
      <div class="sp-hi">Hai, ${S.ui.name ? esc(S.ui.name) : 'kamu'}! 👋</div>
      <div class="sp-sub">${timeGreet()}. Yuk cek keuanganmu hari ini.</div>
      ${S.ui.seasonal ? `<div class="sp-tip">${se.e} <b>${esc(se.name)}</b><br>${esc(se.tip)}</div>` : ''}
    </div>${S.ui.seasonal && S.ui.anim ? particles().replace('class="parts"', 'class="parts big"') : ''}`;
    document.body.appendChild(el);
    const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 450); };
    el.onclick = close; setTimeout(close, 2300);
  }
  /* ---------- Saldo awal ---------- */
  function initDialog(onDone) {
    const inits = S.tx.filter(t => t.type === 'init');
    const get = id => (inits.find(t => t.cat === id) || {}).amount || '';
    const date0 = (inits[0] || {}).date || today();
    dialog(`<h3>🏁 Saldo awal</h3><p>Isi saldo yang sudah kamu punya saat mulai memakai Dompetku. Saldo ini tidak dihitung sebagai pemasukan.</p>
      <label class="lbl" for="inDate">Per tanggal</label><input type="date" id="inDate" value="${date0}">
      <label class="lbl">💳 Uang harian (rekening + tunai + e-wallet)</label>
      <div class="amount-wrap" style="margin-top:0"><span>Rp</span><input inputmode="numeric" data-init="cash" placeholder="0" value="${get('cash') ? get('cash').toLocaleString('id-ID') : ''}"></div>
      ${pots().map(c => `<label class="lbl">${c.icon} ${esc(c.name)}</label><div class="amount-wrap" style="margin-top:0"><span>Rp</span><input inputmode="numeric" data-init="${c.id}" placeholder="0" value="${get(c.id) ? get(c.id).toLocaleString('id-ID') : ''}"></div>`).join('')}
      <div class="actions"><button class="btn ghost" data-x>Batal</button><button class="btn primary" data-ok>Simpan</button></div>`, b => {
      $$('[data-init]', b).forEach(moneyInput);
      $('[data-x]', b).onclick = () => closeSheet('#dlg');
      $('[data-ok]', b).onclick = () => {
        const date = $('#inDate', b).value || today();
        S.tx = S.tx.filter(t => t.type !== 'init');
        $$('[data-init]', b).forEach(i => { const v = parseMoney(i.value); if (v > 0) S.tx.push({ id: uid(), created: Date.now(), type: 'init', cat: i.dataset.init, amount: v, date }); });
        save(); closeSheet('#dlg'); render(); toast('Saldo awal disimpan'); onDone && onDone();
      };
    });
  }
  /* ---------- Onboarding pengguna baru ---------- */
  function onboarding() {
    const st = { name: S.ui.name || '', cash: 0, pots: {}, theme: S.ui.seasonal ? 'seasonal' : S.ui.theme };
    const el = document.createElement('div'); el.className = 'onb'; document.body.appendChild(el);
    let step = 0;
    const steps = [
      () => `<div class="ob-e">👋</div><h2>Selamat datang di Dompetku</h2><p>Catatan keuangan pribadi yang 100% offline. Data hanya tersimpan di HP-mu.</p>
        <label class="lbl" for="obName">Siapa nama panggilanmu?</label><input id="obName" maxlength="24" placeholder="mis. Ferdi" value="${esc(st.name)}">`,
      () => `<div class="ob-e">💳</div><h2>Saldo awal uang harian</h2><p>Total uang yang siap dipakai sekarang: rekening, tunai, dan e-wallet. Tidak dihitung sebagai pemasukan.</p>
        <div class="amount-wrap"><span>Rp</span><input id="obCash" inputmode="numeric" placeholder="0" value="${st.cash ? st.cash.toLocaleString('id-ID') : ''}"></div>`,
      () => `<div class="ob-e">${SI()}</div><h2>Saldo tabungan & investasi</h2><p>Isi yang sudah kamu punya. Kosongkan bila belum ada.</p>
        ${pots().map(c => `<label class="lbl">${c.icon} ${esc(c.name)}</label><div class="amount-wrap" style="margin-top:0"><span>Rp</span><input inputmode="numeric" data-pot="${c.id}" placeholder="0" value="${st.pots[c.id] ? st.pots[c.id].toLocaleString('id-ID') : ''}"></div>`).join('')}`,
      () => `<div class="ob-e">🎨</div><h2>Pilih gaya tampilan</h2><p>Bisa diganti kapan saja di Lainnya → Tema.</p>
        <div class="swatches"><button type="button" class="sw ${st.theme === 'seasonal' ? 'on' : ''}" data-ob="seasonal"><i style="background:linear-gradient(135deg,${curSeason().l[0]},${curSeason().l[1]})"></i>Musiman ${curSeason().e}</button>
        ${Object.entries(THEMES).map(([k, t]) => `<button type="button" class="sw ${st.theme === k ? 'on' : ''}" data-ob="${k}"><i style="background:linear-gradient(135deg,${t.l[0]},${t.l[1]})"></i>${t.name}</button>`).join('')}</div>
        <p style="font-size:12px;margin-top:10px">Tema <b>Musiman</b> berganti otomatis sepanjang tahun: Ramadan, Lebaran, 17 Agustus, Halloween, Natal, dan lainnya.</p>`
    ];
    const collect = () => {
      if (step === 0) st.name = ($('#obName', el).value || '').trim();
      if (step === 1) st.cash = parseMoney($('#obCash', el).value);
      if (step === 2) $$('[data-pot]', el).forEach(i => st.pots[i.dataset.pot] = parseMoney(i.value));
    };
    const finish = skip => {
      collect();
      S.ui.name = st.name;
      if (!skip) {
        if (st.theme === 'seasonal') S.ui.seasonal = true; else { S.ui.seasonal = false; S.ui.theme = st.theme; }
        const d = today();
        S.tx = S.tx.filter(t => t.type !== 'init');
        if (st.cash > 0) S.tx.push({ id: uid(), created: Date.now(), type: 'init', cat: 'cash', amount: st.cash, date: d });
        Object.entries(st.pots).forEach(([k, v]) => { if (v > 0) S.tx.push({ id: uid(), created: Date.now(), type: 'init', cat: k, amount: v, date: d }); });
      }
      S.onboarded = true; save(); applyTheme(); el.classList.add('out'); setTimeout(() => el.remove(), 400); render();
      toast(`Siap, ${st.name || 'kamu'}! Ketuk + untuk mencatat transaksi pertama.`);
    };
    const draw = () => {
      el.innerHTML = `<div class="ob-card"><div class="ob-dots">${steps.map((_, i) => `<i class="${i === step ? 'on' : i < step ? 'done' : ''}"></i>`).join('')}</div>
        ${steps[step]()}
        <div class="actions">${step ? '<button class="btn ghost" data-back>Kembali</button>' : '<button class="btn ghost" data-skip>Lewati</button>'}<button class="btn primary" data-next>${step === steps.length - 1 ? 'Mulai 🚀' : 'Lanjut'}</button></div></div>`;
      $$('.amount-wrap input', el).forEach(moneyInput);
      const sk = $('[data-skip]', el); if (sk) sk.onclick = () => finish(true);
      const bk = $('[data-back]', el); if (bk) bk.onclick = () => { collect(); step--; draw(); };
      $('[data-next]', el).onclick = () => { collect(); if (step === steps.length - 1) finish(false); else { step++; draw(); } };
      $$('[data-ob]', el).forEach(b => b.onclick = () => { st.theme = b.dataset.ob; applyTheme(Object.assign({}, S.ui, st.theme === 'seasonal' ? { seasonal: true } : { seasonal: false, theme: st.theme })); draw(); });
      const f = $('input', el); if (f && step < 3) setTimeout(() => f.focus(), 80);
    };
    draw();
  }
  function themeDialog() {
    const orig = JSON.parse(JSON.stringify(S.ui));
    const U = JSON.parse(JSON.stringify(S.ui));
    const swatch = (k, t) => { const [a, b] = themeColors({ theme: k, custom: U.custom }, document.documentElement.classList.contains('dark')); return `<button type="button" class="sw ${U.theme === k ? 'on' : ''}" data-th="${k}"><i style="background:linear-gradient(135deg,${a},${b})"></i>${t}</button>`; };
    const draw = () => {
      dialog(`<h3>🎨 Tema & personalisasi</h3>
        <label class="lbl" for="uiName">Nama panggilan</label>
        <input id="uiName" maxlength="24" placeholder="mis. Cindy" value="${esc(U.name)}">
        <label class="lbl">🗓️ Tema musiman otomatis</label>
        <div class="seg" id="uiSeason"><button type="button" data-s="0" class="${U.seasonal ? '' : 'on'}">Mati</button><button type="button" data-s="1" class="${U.seasonal ? 'on' : ''}">Aktif · ${curSeason().e} ${esc(curSeason().name)}</button></div>
        ${U.seasonal ? `<div class="seg" id="uiAnim" style="margin-top:6px"><button type="button" data-a="0" class="${U.anim ? '' : 'on'}">Tanpa animasi</button><button type="button" data-a="1" class="${U.anim ? 'on' : ''}">✨ Dengan animasi</button></div>` : ''}
        <button type="button" class="link" id="seasonCal" style="padding:6px 0">📅 Lihat kalender tema ${new Date().getFullYear()} →</button>
        <label class="lbl">Warna tema ${U.seasonal ? '<small style="font-weight:400">(dipakai saat tema musiman mati)</small>' : ''}</label>
        <div class="swatches">${Object.entries(THEMES).map(([k, t]) => swatch(k, t.name)).join('')}
          <label class="sw custom ${U.theme === 'custom' ? 'on' : ''}" data-th="custom"><i ${U.theme === 'custom' ? `style="background:${U.custom}"` : ''}></i>Warnaku<input type="color" id="uiColor" value="${U.custom}"></label></div>
        <label class="lbl">Mode tampilan</label>
        <div class="seg" id="uiMode">${[['auto', '🌗 Otomatis'], ['light', '☀️ Terang'], ['dark', '🌙 Gelap']].map(([k, t]) => `<button type="button" data-m="${k}" class="${U.mode === k ? 'on' : ''}">${t}</button>`).join('')}</div>
        <label class="lbl">Gaya kartu saldo</label>
        <div class="heroprev">${[['solid', 'Polos'], ['gradient', 'Gradasi'], ['pattern', 'Titik'], ['glass', 'Gelembung']].map(([k, t]) => `<button type="button" data-h="${k}" class="${U.hero === k ? 'on' : ''}"><div class="hero hp st-${k}"></div>${t}</button>`).join('')}</div>
        <label class="lbl">🖼️ Foto latar</label>
        <div class="bgrow"><div class="bgthumb" ${bgURL && U.bg ? `style="background-image:url(${bgURL})"` : ''}>${bgURL && U.bg ? '' : 'Belum ada'}</div>
          <div style="flex:1;display:flex;flex-direction:column;gap:6px"><label class="btn ghost" style="text-align:center">📷 Pilih foto<input type="file" id="bgFile" accept="image/*" class="hidden"></label>
          ${U.bg ? '<button type="button" class="btn ghost danger" data-bgdel>Hapus foto</button>' : ''}</div></div>
        ${U.bg ? `<div class="seg" id="uiDim" style="margin-top:8px">${[['soft', 'Foto jelas'], ['mid', 'Seimbang'], ['strong', 'Foto samar']].map(([k, t]) => `<button type="button" data-d="${k}" class="${U.bgDim === k ? 'on' : ''}">${t}</button>`).join('')}</div>` : ''}
        <label class="lbl">Sapaan saat membuka aplikasi</label>
        <div class="seg" id="uiSplash"><button type="button" data-sp="0" class="${U.splash ? '' : 'on'}">Mati</button><button type="button" data-sp="1" class="${U.splash ? 'on' : ''}">👋 Tampilkan</button></div>
        <label class="lbl">Ikon tabungan</label>
        <div class="iconpick">${SAVE_ICONS.map(e => `<button type="button" data-i="${e}" class="${U.saveIcon === e ? 'on' : ''}">${e}</button>`).join('')}</div>
        <div class="actions"><button type="button" class="btn ghost" data-reset>Bawaan</button><button type="button" class="btn ghost" data-x>Batal</button><button type="button" class="btn primary" data-ok>Simpan</button></div>`, b => {
        const live = () => { applyTheme(U); };
        $('#uiName', b).oninput = e => { U.name = e.target.value; };
        $$('[data-th]', b).forEach(x => x.onclick = e => {
          if (x.dataset.th === 'custom') { U.theme = 'custom'; U.seasonal = false; live(); $('.sw.custom i', b).style.background = U.custom; $$('.sw', b).forEach(s2 => s2.classList.toggle('on', s2 === x)); return; } // label membuka pemilih warna bawaan
          U.theme = x.dataset.th; U.seasonal = false; live(); draw(); });
        $('#uiColor', b).oninput = e => { U.custom = e.target.value; U.theme = 'custom'; U.seasonal = false; live(); const i = $('.sw.custom i', b); i.style.background = U.custom; $$('.sw', b).forEach(s2 => s2.classList.toggle('on', s2.dataset.th === 'custom')); };
        $('#uiColor', b).onchange = () => draw();
        $$('#uiSeason [data-s]', b).forEach(x => x.onclick = () => { U.seasonal = x.dataset.s === '1'; live(); draw(); });
        $$('#uiAnim [data-a]', b).forEach(x => x.onclick = () => { U.anim = x.dataset.a === '1'; $$('#uiAnim [data-a]', b).forEach(y => y.classList.toggle('on', y === x)); });
        $$('#uiSplash [data-sp]', b).forEach(x => x.onclick = () => { U.splash = x.dataset.sp === '1'; $$('#uiSplash [data-sp]', b).forEach(y => y.classList.toggle('on', y === x)); });
        $$('#uiDim [data-d]', b).forEach(x => x.onclick = () => { U.bgDim = x.dataset.d; live(); $$('#uiDim [data-d]', b).forEach(y => y.classList.toggle('on', y === x)); });
        $('#bgFile', b).onchange = async e => { const f = e.target.files[0]; if (f && await pickBg(f)) { U.bg = true; live(); draw(); } };
        const bd = $('[data-bgdel]', b); if (bd) bd.onclick = async () => { U.bg = false; live(); draw(); };
        $('#seasonCal', b).onclick = () => {
          const cal = seasonCalendar(new Date().getFullYear()), cur = seasonAt(today());
          const box = document.createElement('div'); box.className = 'scal';
          box.innerHTML = cal.map(r => `<div class="${r.id === cur && today() >= r.from && today() <= r.to ? 'now' : ''}"><span>${SEASONS[r.id].e}</span><b>${esc(SEASONS[r.id].name)}</b><small>${shortDate(r.from)}${r.from !== r.to ? ' – ' + shortDate(r.to) : ''}</small></div>`).join('')
            + '<p>Tanggal Ramadan, Lebaran, Iduladha & Imlek mengikuti kalender tiap tahun.</p>';
          $('#seasonCal', b).replaceWith(box);
        };
        $$('#uiMode [data-m]', b).forEach(x => x.onclick = () => { U.mode = x.dataset.m; live(); draw(); });
        $$('[data-h]', b).forEach(x => x.onclick = () => { U.hero = x.dataset.h; $$('[data-h]', b).forEach(y => y.classList.toggle('on', y === x)); });
        $$('[data-i]', b).forEach(x => x.onclick = () => { U.saveIcon = x.dataset.i; $$('[data-i]', b).forEach(y => y.classList.toggle('on', y === x)); });
        $('[data-x]', b).onclick = () => { applyTheme(orig); closeSheet('#dlg'); };
        $('[data-reset]', b).onclick = () => { Object.assign(U, UI_DEFAULT, { name: U.name }); live(); draw(); };
        $('[data-ok]', b).onclick = () => {
          U.name = $('#uiName', b).value.trim();
          const tb = S.cats.out.find(c => c.id === 'tabungan');
          if (tb && (tb.icon === orig.saveIcon || tb.icon === '🐷' || tb.icon === '🐰')) tb.icon = U.saveIcon;
          S.ui = U; save(); applyTheme(); closeSheet('#dlg'); render(); toast('Tema disimpan');
        };
      });
    };
    draw();
    // kembalikan pratinjau bila lembar ditutup dengan mengetuk luar
    const bg = $('#dlg'); const obs = new MutationObserver(() => { if (!bg.classList.contains('show')) { obs.disconnect(); applyTheme(); } }); obs.observe(bg, { attributes: true, attributeFilter: ['class'] });
  }

  const DEFAULT_NATURE = { hiburan: 'hang', fashion: 'want', tiket: 'want', liburan: 'want' };
  const METHODS = ['Tunai', 'Rekening Bank', 'E-Wallet', 'Kartu Kredit', 'QRIS'];

  function freshState() {
    const cats = {};
    for (const t of ['in', 'out']) cats[t] = DEFAULT_CATS[t].map(([id, icon, name, saving]) => ({ id, icon, name, saving: !!saving }));
    cats.out.forEach(c => { const n = DEFAULT_NATURE[c.id]; if (n) c.nature = n; });
    return { v: 1, migr: 3, ui: Object.assign({}, UI_DEFAULT), tx: [], cats, budgets: {}, methods: METHODS.slice(), targets: { save: 0, spend: 0 }, reminder: { on: false, time: '20:00', mode: 'today' }, noSpend: [] };
  }

  let S = freshState();
  let storageOk = true;
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        S = Object.assign(freshState(), d);
        if (!Array.isArray(S.tx)) S.tx = [];
        if (!S.targets) S.targets = { save: 0, spend: 0 };
        S.ui = Object.assign({}, UI_DEFAULT, d.ui || {});
        if (!S.reminder) S.reminder = { on: false, time: '20:00', mode: 'today' };
        if (!Array.isArray(S.noSpend)) S.noSpend = [];
        S.migr = d.migr || 0;
        migrate();
      }
    } catch (e) { storageOk = false; }
  }
  // Tambahkan kategori/pos baru ke data lama tanpa mengubah kustomisasi pengguna
  function migrate() {
    if ((S.migr || 0) >= 3) return;
    const out0 = S.cats.out, has0 = id => out0.some(c => c.id === id);
    const insAfter = (after, cat) => { if (has0(cat.id)) return; const i = out0.findIndex(c => c.id === after); out0.splice(i < 0 ? out0.length - 1 : i + 1, 0, cat); };
    if ((S.migr || 0) >= 2) {
      insAfter('didik', { id: 'kursus', icon: '🎓', name: 'Kursus & Pengembangan Diri', saving: false });
      insAfter('rumah', { id: 'ortu', icon: '🤲', name: 'Kiriman Orang Tua', saving: false });
      insAfter('ortu', { id: 'saudara', icon: '👫', name: 'Kiriman Adik / Kakak', saving: false });
      const dd = out0.find(c => c.id === 'didik'); if (dd && dd.name === 'Pendidikan') dd.name = 'Pendidikan Formal';
      const tb = out0.find(c => c.id === 'tabungan'); if (tb && tb.icon === '🐷') tb.icon = '🐰';
      S.migr = 3; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
      return;
    }
    const out = S.cats.out, has = id => out.some(c => c.id === id);
    if (!has('liburan')) { const i = out.findIndex(c => c.id === 'sehat'); out.splice(i < 0 ? out.length - 1 : i, 0, { id: 'liburan', icon: '🏖️', name: 'Liburan & Wisata', saving: false }); }
    if (!has('danalibur')) { const i = out.findIndex(c => c.id === 'darurat'); out.splice(i < 0 ? out.length - 1 : i + 1, 0, { id: 'danalibur', icon: '🧳', name: 'Dana Liburan & Belanja', saving: true }); }
    out.forEach(c => { if (!c.nature && DEFAULT_NATURE[c.id]) c.nature = DEFAULT_NATURE[c.id]; });
    S.migr = 2;
    migrate();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); storageOk = true; }
    catch (e) { storageOk = false; toast('Gagal menyimpan ke penyimpanan HP'); }
    syncReminder();
  }
  const catById = (type, id) => {
    if (type === 'init') { if (id === 'cash') return { id, icon: '💳', name: 'Uang harian' }; type = 'out'; }
    return S.cats[type === 'wd' ? 'out' : type].find(c => c.id === id) || { id, icon: '❔', name: '(kategori dihapus)' };
  };
  const isSaving = t => t.type === 'out' && catById('out', t.cat).saving;
  // Dana yang diambil dari tabungan: transaksi "Tarik Tabungan" atau pengeluaran yang dibayar dari tabungan
  const wdAmt = t => t.type === 'wd' ? t.amount : (t.type === 'out' && t.fromSav ? t.amount : 0);
  const wdPot = t => t.type === 'wd' ? t.cat : t.fromSav;
  const pots = () => S.cats.out.filter(c => c.saving);
  // Sifat pengeluaran: 'primer' (kebutuhan pokok) atau 'hang' (nongkrong / gaya hidup)
  const NATURE = {
    primer: { label: 'Primer', long: 'Primer (kebutuhan pokok)', icon: '🏠', col: 'var(--s1)' },
    hang: { label: 'Nongkrong', long: 'Nongkrong / sosial', icon: '🎉', col: 'var(--s2)' },
    want: { label: 'Belanja & Liburan', long: 'Belanja & Liburan', icon: '🛍️', col: 'var(--s3)' }
  };
  const NKEYS = ['primer', 'hang', 'want'];
  const natureOf = t => t.nature || catById('out', t.cat).nature || 'primer';
  function defaultNature(cat) {
    const last = S.tx.filter(t => t.type === 'out' && t.cat === cat && t.nature).sort(sortTx)[0];
    return last ? last.nature : (catById('out', cat).nature || 'primer');
  }
  // Saldo per pos tabungan s/d tanggal tertentu (semua waktu)
  function potBalances(upto = '9999-12-31', excludeId = null) {
    const m = new Map(pots().map(c => [c.id, 0]));
    for (const t of S.tx) {
      if (t.date > upto || t.id === excludeId) continue;
      if (t.type === 'init') { if (t.cat !== 'cash') m.set(t.cat, (m.get(t.cat) || 0) + t.amount); continue; }
      if (isSaving(t)) m.set(t.cat, (m.get(t.cat) || 0) + t.amount);
      const w = wdAmt(t); if (w) m.set(wdPot(t), (m.get(wdPot(t)) || 0) - w);
    }
    return m;
  }

  /* ---------- Periode ---------- */
  const now = new Date();
  const addD = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
  const weekStart = s => { const [y, m, d] = s.split('-').map(Number); const x = new Date(y, m - 1, d); const dow = (x.getDay() + 6) % 7; return ymd(new Date(y, m - 1, d - dow)); };
  const daysBetween = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 864e5) + 1;
  const shortDate = (s, withYear) => { const d = new Date(s + 'T00:00'); return `${d.getDate()} ${BLN[d.getMonth()]}${withYear ? ' ' + d.getFullYear() : ''}`; };
  let P = { mode: 'month', y: now.getFullYear(), m: now.getMonth(), ws: weekStart(ymd(now)), from: addD(ymd(now), -29), to: ymd(now) };
  function periodRange(p = P) {
    if (p.mode === 'month') return [ymd(new Date(p.y, p.m, 1)), ymd(new Date(p.y, p.m + 1, 0))];
    if (p.mode === 'year') return [`${p.y}-01-01`, `${p.y}-12-31`];
    if (p.mode === 'week') return [p.ws, addD(p.ws, 6)];
    if (p.mode === 'custom') return [p.from, p.to];
    return ['0000-01-01', '9999-12-31'];
  }
  function periodName(p = P) {
    if (p.mode === 'month') return `${BULAN[p.m]} ${p.y}`;
    if (p.mode === 'year') return `Tahun ${p.y}`;
    if (p.mode === 'week' || p.mode === 'custom') {
      const [a, b] = periodRange(p); const sameY = a.slice(0, 4) === b.slice(0, 4);
      return `${shortDate(a, !sameY)} – ${shortDate(b, true)}`;
    }
    return 'Semua waktu';
  }
  const periodWord = (p = P) => ({ month: 'bulan', year: 'tahun', week: 'minggu', custom: 'periode', all: 'periode' })[p.mode];
  function shiftPeriod(d) {
    if (P.mode === 'month') { const x = new Date(P.y, P.m + d, 1); P.y = x.getFullYear(); P.m = x.getMonth(); }
    else if (P.mode === 'year') P.y += d;
    else if (P.mode === 'week') P.ws = addD(P.ws, 7 * d);
    else if (P.mode === 'custom') { const n = daysBetween(P.from, P.to); P.from = addD(P.from, n * d); P.to = addD(P.to, n * d); }
    render();
  }
  const prevPeriod = () => {
    if (P.mode === 'month') { const x = new Date(P.y, P.m - 1, 1); return { mode: 'month', y: x.getFullYear(), m: x.getMonth() }; }
    if (P.mode === 'year') return { mode: 'year', y: P.y - 1 };
    if (P.mode === 'week') return { mode: 'week', ws: addD(P.ws, -7) };
    if (P.mode === 'custom') { const n = daysBetween(P.from, P.to); return { mode: 'custom', from: addD(P.from, -n), to: addD(P.from, -1) }; }
    return null;
  };
  const prevLabel = () => P.mode === 'month' ? BULAN[new Date(P.y, P.m - 1, 1).getMonth()] : P.mode === 'year' ? String(P.y - 1) : P.mode === 'week' ? 'minggu lalu' : 'periode sebelumnya';
  // pengali target bulanan untuk periode yang sedang dilihat
  const targetMult = () => P.mode === 'month' ? 1 : P.mode === 'year' ? 12 : P.mode === 'all' ? 0 : daysBetween(...periodRange()) / 30.44;
  const txIn = ([a, b]) => S.tx.filter(t => t.date >= a && t.date <= b);

  function totals(list) {
    let inc = 0, spend = 0, saved = 0, wd = 0, primer = 0, hang = 0, want = 0, init = 0;
    for (const t of list) {
      if (t.type === 'init') { if (t.cat === 'cash') init += t.amount; continue; }
      if (t.type === 'in') inc += t.amount;
      else if (t.type === 'wd') wd += t.amount;
      else if (isSaving(t)) saved += t.amount;
      else { spend += t.amount; if (t.fromSav) wd += t.amount; const n = natureOf(t); if (n === 'hang') hang += t.amount; else if (n === 'want') want += t.amount; else primer += t.amount; }
    }
    // net = sisa uang: pemasukan − pengeluaran − setoran tabungan + dana tabungan yang dipakai
    return { inc, spend, saved, wd, primer, hang, want, init, savedNet: saved - wd, net: inc - spend - saved + wd + init };
  }
  // Saldo awal = akumulasi sisa uang dari semua transaksi sebelum tanggal mulai periode
  const openingBalance = start => start <= '0000-12-31' ? 0 : totals(S.tx.filter(t => t.date < start)).net;
  function byCat(list, type, excludeSaving) {
    const m = new Map();
    for (const t of list) {
      if (t.type !== type) continue;
      if (excludeSaving && isSaving(t)) continue;
      m.set(t.cat, (m.get(t.cat) || 0) + t.amount);
    }
    return [...m.entries()].map(([cat, amt]) => ({ cat, amt, c: catById(type, cat) })).sort((a, b) => b.amt - a.amt);
  }

  /* ---------- UI util ---------- */
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2400);
  }
  const openSheet = id => $(id).classList.add('show');
  const closeSheet = id => $(id).classList.remove('show');
  $$('.sheet-bg').forEach(bg => bg.addEventListener('click', e => { if (e.target === bg) bg.classList.remove('show'); }));

  function dialog(html, onMount) {
    $('#dlgBody').innerHTML = '<div class="grab"></div>' + html;
    openSheet('#dlg');
    onMount && onMount($('#dlgBody'));
  }
  function confirmDlg(title, msg, okText, onOk) {
    dialog(`<h3>${esc(title)}</h3><p>${esc(msg)}</p>
      <div class="actions"><button class="btn ghost" data-x>Batal</button><button class="btn dangerfill" data-ok>${esc(okText)}</button></div>`, b => {
      $('[data-x]', b).onclick = () => closeSheet('#dlg');
      $('[data-ok]', b).onclick = () => { closeSheet('#dlg'); onOk(); };
    });
  }

  // Tooltip untuk grafik (tap / hover)
  const tip = $('#tip');
  function showTip(html, x, y) {
    tip.innerHTML = html; tip.classList.add('show');
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px';
    tip.style.top = Math.max(8, y - h - 12) + 'px';
  }
  const hideTip = () => tip.classList.remove('show');
  document.addEventListener('scroll', hideTip, true);
  document.addEventListener('click', e => { if (!e.target.closest('.chart')) hideTip(); });

  /* ---------- Navigasi ---------- */
  let view = 'home';
  let histFilter = { type: 'all', cat: null, q: '' };
  $$('.bottomnav [data-v]').forEach(b => b.onclick = () => go(b.dataset.v));
  function go(v) {
    view = v; hideTip();
    $$('.bottomnav [data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    render(); scrollTo(0, 0);
  }
  $('#prevP').onclick = () => shiftPeriod(-1);
  $('#nextP').onclick = () => shiftPeriod(1);
  $('#periodLabel').onclick = () => { syncPeriodSheet(); openSheet('#periodSheet'); };
  function syncPeriodSheet() {
    $$('#pmodeSeg button').forEach(b => b.classList.toggle('on', b.dataset.m === P.mode));
    $('#customBox').classList.toggle('hidden', P.mode !== 'custom');
    $('#cFrom').value = P.from; $('#cTo').value = P.to;
  }
  $$('#pmodeSeg button').forEach(b => b.onclick = () => {
    P.mode = b.dataset.m;
    if (P.mode === 'week' && !P.ws) P.ws = weekStart(today());
    syncPeriodSheet(); render();
  });
  const setCustom = (a, b2) => { if (a > b2) [a, b2] = [b2, a]; P.mode = 'custom'; P.from = a; P.to = b2; syncPeriodSheet(); render(); };
  $('#cFrom').onchange = () => $('#cFrom').value && setCustom($('#cFrom').value, P.to);
  $('#cTo').onchange = () => $('#cTo').value && setCustom(P.from, $('#cTo').value);
  $$('#customQuick [data-q]').forEach(b => b.onclick = () => {
    const t = today(), q = b.dataset.q;
    if (q === '7') setCustom(addD(t, -6), t);
    else if (q === '30') setCustom(addD(t, -29), t);
    else if (q === '90') setCustom(addD(t, -89), t);
    else if (q === 'lastm') { const x = new Date(now.getFullYear(), now.getMonth() - 1, 1); setCustom(ymd(x), ymd(new Date(x.getFullYear(), x.getMonth() + 1, 0))); }
    else if (q === 'payday') { const d = now.getDate() >= 25 ? new Date(now.getFullYear(), now.getMonth(), 25) : new Date(now.getFullYear(), now.getMonth() - 1, 25); setCustom(ymd(d), addD(ymd(new Date(d.getFullYear(), d.getMonth() + 1, 25)), -1)); }
  });
  $('#periodOk').onclick = () => closeSheet('#periodSheet');

  function render() {
    $('#periodLabel').textContent = periodName();
    const hideArrows = P.mode === 'all';
    $('#prevP').style.visibility = $('#nextP').style.visibility = hideArrows ? 'hidden' : 'visible';
    const v = $('#view');
    if (view === 'home') v.innerHTML = renderHome();
    else if (view === 'history') v.innerHTML = renderHistory();
    else if (view === 'budget') v.innerHTML = renderBudget();
    else v.innerHTML = renderMore();
    bindView();
  }

  /* ---------- Beranda ---------- */
  let showAllCats = false;
  const SLOTS = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)', 'var(--s5)'];
  /* ---------- Pengingat harian ---------- */
  const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
  const fmtDay = s => { const d = new Date(s + 'T00:00'); return `${HARI[d.getDay()]}, ${d.getDate()} ${BLN[d.getMonth()]}`; };
  // Hari dianggap "sudah dicatat" bila ada pengeluaran / tarik tabungan, atau ditandai tidak ada pengeluaran
  const recorded = date => S.noSpend.includes(date) || S.tx.some(t => t.date === date && (t.type === 'out' || t.type === 'wd'));
  const firstDate = () => S.tx.reduce((m, t) => t.date < m ? t.date : m, '9999');
  function reminderTarget(nowD = new Date()) {
    const t = today();
    return S.reminder.mode === 'yesterday' ? addDays(t, -1) : t;
  }
  // Data ringkas untuk service worker (SW tidak bisa membaca localStorage) — disimpan di IndexedDB
  function idb() {
    return new Promise((res, rej) => { const r = indexedDB.open('dompetku-sw', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  }
  async function idbPut(key, val) { try { const db = await idb(); await new Promise((res, rej) => { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(val, key); tx.oncomplete = res; tx.onerror = rej; }); } catch (e) { } }
  async function idbGet(key) { try { const db = await idb(); return await new Promise(res => { const r = db.transaction('kv').objectStore('kv').get(key); r.onsuccess = () => res(r.result); r.onerror = () => res(null); }); } catch (e) { return null; } }
  function syncReminder() {
    const t = today(), done = [];
    for (let i = -3; i <= 0; i++) { const d = addDays(t, i); if (recorded(d)) done.push(d); }
    idbGet('reminder').then(prev => idbPut('reminder', { on: !!S.reminder.on, time: S.reminder.time, mode: S.reminder.mode, done, hasData: S.tx.length > 0, notified: prev && prev.notified || '' }));
    scheduleReminder();
  }
  let remTimer = null;
  function scheduleReminder() {
    clearTimeout(remTimer);
    if (!S.reminder.on) return;
    const [h, m] = S.reminder.time.split(':').map(Number);
    const due = new Date(); due.setHours(h, m, 0, 0);
    if (due <= new Date()) due.setDate(due.getDate() + 1);
    remTimer = setTimeout(() => { fireReminder(false); scheduleReminder(); }, Math.min(due - new Date(), 2 ** 31 - 1));
  }
  function reminderText(target) {
    const isYest = target !== today();
    return { title: isYest ? 'Kemarin belum ada catatan pengeluaran' : 'Hari ini belum mencatat pengeluaran', body: isYest ? `${fmtDay(target)} masih kosong. Yuk catat sekarang, cuma 1 menit 📝` : 'Sebelum lupa, catat pengeluaran hari ini di Dompetku 📝' };
  }
  async function fireReminder(test) {
    const target = reminderTarget();
    if (!test && (recorded(target) || !S.tx.length)) return false;
    const rec = await idbGet('reminder');
    if (!test && rec && rec.notified === today()) return false;
    const { title, body } = reminderText(target);
    let shown = false;
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
        const opts = { body, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'dompetku-reminder', renotify: true, data: { url: './index.html#catat', date: target },
          actions: [{ action: 'catat', title: 'Catat sekarang' }, { action: 'kosong', title: 'Tidak ada pengeluaran' }] };
        if (reg) await reg.showNotification(title, opts); else new Notification(title, opts);
        shown = true;
      }
    } catch (e) { }
    if (!test) await idbPut('reminder', Object.assign(rec || {}, { notified: today() }));
    if (view === 'home') render();
    return shown;
  }
  async function enableNotif() {
    if (!('Notification' in window)) return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    try { return await Notification.requestPermission(); } catch (e) { return 'denied'; }
  }
  async function registerPeriodic() {
    try {
      const reg = await navigator.serviceWorker.ready;
      if (!('periodicSync' in reg)) return false;
      const st = await navigator.permissions.query({ name: 'periodic-background-sync' });
      if (st.state !== 'granted') return false;
      await reg.periodicSync.register('dompetku-reminder', { minInterval: 60 * 60 * 1000 });
      return true;
    } catch (e) { return false; }
  }
  function calLinks() {
    const [h, m] = S.reminder.time.split(':');
    const d = new Date(); d.setHours(+h, +m, 0, 0); if (d < new Date()) d.setDate(d.getDate() + 1);
    const st = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(+h)}${pad(+m)}00`;
    const e2 = new Date(d.getTime() + 10 * 60000);
    const en = `${e2.getFullYear()}${pad(e2.getMonth() + 1)}${pad(e2.getDate())}T${pad(e2.getHours())}${pad(e2.getMinutes())}00`;
    const title = '📝 Catat pengeluaran di Dompetku';
    const desc = S.reminder.mode === 'yesterday' ? 'Sudah catat pengeluaran kemarin? Buka Dompetku.' : 'Sudah catat pengeluaran hari ini? Buka Dompetku.';
    const g = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&details=${encodeURIComponent(desc)}&dates=${st}/${en}&recur=${encodeURIComponent('RRULE:FREQ=DAILY')}`;
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Dompetku//ID', 'BEGIN:VEVENT', `UID:dompetku-reminder-${Date.now()}@dompetku`, `DTSTAMP:${st}`, `DTSTART:${st}`, `DTEND:${en}`,
      'RRULE:FREQ=DAILY', `SUMMARY:${title}`, `DESCRIPTION:${desc}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return { g, ics };
  }
  function reminderDialog() {
    const R0 = S.reminder;
    const perm = 'Notification' in window ? Notification.permission : 'unsupported';
    dialog(`<h3>🔔 Notifikasi & pengingat</h3>
      <label class="lbl" style="margin-top:0">Pengingat harian mencatat</label>
      <div class="seg" id="remOn"><button type="button" data-v="0" class="${R0.on ? '' : 'on'}">Mati</button><button type="button" data-v="1" class="${R0.on ? 'on' : ''}">Aktif</button></div>
      <label class="lbl" for="remTime">Jam pengingat</label>
      <input type="time" id="remTime" value="${R0.time}">
      <div class="quick" style="margin-top:6px">${['07:00', '12:00', '19:00', '20:00', '21:00'].map(t => `<button type="button" data-t="${t}">${t}</button>`).join('')}</div>
      <label class="lbl">Ingatkan bila belum ada catatan untuk</label>
      <div class="seg" id="remMode"><button type="button" data-m="today" class="${R0.mode === 'today' ? 'on' : ''}">Hari ini</button><button type="button" data-m="yesterday" class="${R0.mode === 'yesterday' ? 'on' : ''}">Kemarin</button></div>
      <p class="nathint" id="remPreview"></p>
      <label class="lbl">Peringatan anggaran</label>
      <div class="seg" id="remBud"><button type="button" data-b="0" class="${R0.budgetAlert === false ? 'on' : ''}">Mati</button><button type="button" data-b="1" class="${R0.budgetAlert === false ? '' : 'on'}">Aktif</button></div>
      <p class="nathint">Beri tahu saat pengeluaran mendekati/melewati target bulanan atau anggaran kategori — lengkap dengan sisa per hari & kategori terboros.</p>
      <div class="remstat">${perm === 'granted' ? '✅ Izin notifikasi aktif' : perm === 'denied' ? '⚠ Notifikasi diblokir. Buka Pengaturan HP → Aplikasi → Dompetku/Chrome → Notifikasi → Izinkan.' : perm === 'unsupported' ? '⚠ Perangkat ini tidak mendukung notifikasi web — pakai pengingat kalender di bawah.' : 'ℹ Saat diaktifkan, HP akan meminta izin notifikasi — pilih Izinkan.'}</div>
      <div class="actions"><button type="button" class="btn ghost" data-test>Tes notifikasi</button><button type="button" class="btn primary" data-ok>Simpan</button></div>
      <div class="calbox">
        <b>Ingin 100% pasti muncul?</b>
        <p>Android kadang menahan notifikasi aplikasi web saat hemat baterai. Sebagai cadangan, pasang juga alarm harian di kalender HP (bunyi tiap hari pada jam di atas):</p>
        <div class="actions" style="margin-top:8px"><a class="btn ghost" id="gcal" target="_blank" rel="noopener">Google Calendar</a><button type="button" class="btn ghost" data-ics>File kalender (.ics)</button></div>
      </div>`, b => {
      let on = R0.on, mode = R0.mode, bud = R0.budgetAlert !== false;
      $$('#remBud [data-b]', b).forEach(x => x.onclick = () => { bud = x.dataset.b === '1'; $$('#remBud [data-b]', b).forEach(y => y.classList.toggle('on', y === x)); });
      const prev = () => { const t = $('#remTime', b).value || '20:00'; $('#remPreview', b).textContent = on ? `Setiap hari jam ${t}, bila ${mode === 'today' ? 'hari itu' : 'hari sebelumnya'} belum ada catatan pengeluaran, Dompetku akan mengirim notifikasi.` : 'Pengingat mati.'; };
      const refreshCal = () => { const keep = S.reminder; S.reminder = { on, time: $('#remTime', b).value || '20:00', mode }; $('#gcal', b).href = calLinks().g; S.reminder = keep; };
      $$('#remOn button', b).forEach(x => x.onclick = () => { on = x.dataset.v === '1'; $$('#remOn button', b).forEach(y => y.classList.toggle('on', y === x)); prev(); });
      $$('#remMode button', b).forEach(x => x.onclick = () => { mode = x.dataset.m; $$('#remMode button', b).forEach(y => y.classList.toggle('on', y === x)); prev(); refreshCal(); });
      const setTime = t => { $('#remTime', b).value = t; const auto = +t.split(':')[0] < 12 ? 'yesterday' : 'today'; mode = auto; $$('#remMode button', b).forEach(y => y.classList.toggle('on', y.dataset.m === auto)); prev(); refreshCal(); };
      $$('[data-t]', b).forEach(x => x.onclick = () => setTime(x.dataset.t));
      $('#remTime', b).onchange = () => setTime($('#remTime', b).value);
      prev(); refreshCal();
      $('[data-ok]', b).onclick = async () => {
        S.reminder = { on, time: $('#remTime', b).value || '20:00', mode, budgetAlert: bud };
        if (bud && !on) enableNotif();
        let msg = on ? `Pengingat aktif jam ${S.reminder.time}` : 'Pengingat dimatikan';
        if (on) { const p = await enableNotif(); if (p !== 'granted') msg += ' — izin notifikasi belum diberikan, hanya tampil di dalam aplikasi'; else registerPeriodic(); }
        save(); closeSheet('#dlg'); render(); toast(msg);
      };
      $('[data-test]', b).onclick = async () => { const p = await enableNotif(); if (p !== 'granted') return toast('Izin notifikasi belum diberikan'); const ok = await fireReminder(true); toast(ok ? 'Notifikasi uji dikirim' : 'Gagal mengirim notifikasi'); };
      $('[data-ics]', b).onclick = () => { refreshCal(); const keep = S.reminder; S.reminder = { on, time: $('#remTime', b).value || '20:00', mode }; const { ics } = calLinks(); S.reminder = keep; deliver(new Blob([ics], { type: 'text/calendar' }), 'Pengingat_Dompetku.ics', 'text/calendar', !!navigator.canShare); };
    });
  }
  // Banner di Beranda bila ada hari yang belum dicatat
  function reminderBanner() {
    if (!S.tx.length) return '';
    const t = today(), y = addDays(t, -1), fd = firstDate();
    let target = null;
    if (y >= fd && !recorded(y)) target = y;
    else if (S.reminder.on && S.reminder.mode === 'today' && !recorded(t)) {
      const [h, m] = S.reminder.time.split(':').map(Number); const due = new Date(); due.setHours(h, m, 0, 0);
      if (new Date() >= due) target = t;
    }
    if (!target) return '';
    const isY = target !== t;
    return `<div class="card nudge"><div class="nt">📝 ${isY ? `Kemarin (${fmtDay(target)}) belum ada catatan pengeluaran` : 'Hari ini belum ada catatan pengeluaran'}</div>
      <div class="actions" style="margin-top:10px"><button class="btn ghost" data-nospend="${target}">Memang tidak ada</button><button class="btn primary" data-catat="${target}">Catat sekarang</button></div></div>`;
  }

  function renderHome() {
    const range = periodRange();
    const list = txIn(range);
    const T = totals(list);
    if (!S.tx.length) return `
      ${seasonRibbon()}<div class="card hero st-${S.ui.hero || 'gradient'}">${particles()}${heroHello()}<div class="lab">Selamat datang di Dompetku</div>
      <div class="big">Rp 0</div><div class="cmp">Ketuk tombol + di bawah untuk mencatat pemasukan atau pengeluaran pertamamu.</div></div>
      <div class="card"><h2>Cara pakai singkat</h2><p class="hint" style="margin:6px 0 0;line-height:1.7">
      1. Catat setiap pemasukan (gaji, freelance, dividen…) dan pengeluaran.<br>
      2. Lihat ke mana uangmu pergi di Beranda.<br>
      3. Pasang batas per kategori di menu Anggaran.<br>
      4. Ekspor ke Excel dari menu Lainnya kapan pun.<br>
      Semua data tersimpan di HP ini saja — tanpa internet, tanpa akun.</p></div>`;

    const pp = prevPeriod();
    let cmp = '';
    if (pp) {
      const PT = totals(txIn(periodRange(pp)));
      const out = T.spend, pout = PT.spend;
      if (pout > 0) {
        const d = Math.round((out - pout) / pout * 100);
        cmp = `Pengeluaran ${d === 0 ? 'sama dengan' : (d > 0 ? `naik ${d}% dari` : `turun ${-d}% dari`)} ${pp.mode === 'month' ? BULAN[pp.m] : pp.y}`;
      }
    }
    const savRate = T.inc > 0 ? pct(T.savedNet + Math.max(0, T.net), T.inc) : null;
    const opening = P.mode === 'all' ? 0 : openingBalance(range[0]);
    const prevName = prevLabel();
    const bal = potBalances(range[1]);
    const balTot = [...bal.values()].reduce((a, b) => a + b, 0);
    const potRows = pots().filter(c => bal.get(c.id) || list.some(t => (isSaving(t) && t.cat === c.id) || (wdAmt(t) && wdPot(t) === c.id)));

    // Komposisi pengeluaran (termasuk tabungan agar terlihat alokasi penuh)
    const cats = byCat(list, 'out', false);
    const outTotal = T.spend + T.saved;
    const top = cats.slice(0, 5), rest = cats.slice(5).reduce((s, x) => s + x.amt, 0);
    const segs = top.map((x, i) => ({ name: x.c.name, amt: x.amt, col: SLOTS[i] }));
    if (rest > 0) segs.push({ name: 'Lainnya', amt: rest, col: 'var(--other)' });

    const maxAmt = cats.length ? cats[0].amt : 1;
    const incCats = byCat(list, 'in');
    const maxInc = incCats.length ? incCats[0].amt : 1;

    // Wawasan
    const [a, b] = range;
    let days = 1;
    if (P.mode !== 'all') {
      const end = b < today() ? b : today();
      days = end < a ? daysBetween(a, b) : daysBetween(a, end);
    } else if (list.length) {
      const ds = list.map(t => t.date).sort();
      days = Math.max(1, Math.round((new Date(ds[ds.length - 1]) - new Date(ds[0])) / 864e5) + 1);
    }
    const outs = list.filter(t => t.type === 'out' && !isSaving(t));
    const biggest = outs.slice().sort((x, y) => y.amount - x.amount)[0];

    return `
    <div class="card hero st-${S.ui.hero || 'gradient'}">${particles()}
      <div class="herogrid ${P.mode === 'all' ? 'single' : ''}">
        <div>
          ${heroHello()}
          <div class="lab">Saldo ${P.mode === 'all' ? 'saat ini' : periodWord() + ' ini'} · ${esc(periodName())}</div>
          <div class="big num" style="${(() => { const n = fmt(opening + T.net).length; return n > 14 ? 'font-size:clamp(17px,5vw,26px)' : n > 12 ? 'font-size:clamp(19px,5.6vw,28px)' : ''; })()}">${fmt(opening + T.net)}</div>
        </div>
        ${P.mode === 'all' ? '' : `<div class="targets" id="targets"><div class="tgtitle">Target ${periodWord()} ini</div>${targetBlock('save', Math.max(0, T.savedNet))}${targetBlock('spend', T.spend)}</div>`}
      </div>
      <div class="cmp num">${P.mode === 'all' ? 'Akumulasi seluruh sisa uang' : `Sisa ${esc(prevName)} ${fmt(opening)} ${T.net < 0 ? '−' : '+'} arus ${periodWord()} ini ${fmt(Math.abs(T.net)).replace('−', '')}${T.init ? ` (termasuk saldo awal ${fmtShort(T.init)})` : ''}`}</div>
      ${cmp ? `<div class="cmp" style="margin-top:2px">${esc(cmp)}</div>` : ''}
      <div class="tiles">
        <div class="tile"><div class="t">Pemasukan</div><div class="v num">${fmtShort(T.inc)}</div></div>
        <div class="tile"><div class="t">Pengeluaran</div><div class="v num">${fmtShort(T.spend)}</div></div>
        <div class="tile"><div class="t">Ditabung bersih</div><div class="v num">${fmtShort(T.savedNet)}</div>${T.wd ? `<div class="t" style="margin-top:2px">${fmtShort(T.saved)} masuk · ${fmtShort(T.wd)} dipakai</div>` : ''}</div>
      </div>
    </div>

    ${reminderBanner()}${paceAlert()}${seasonRibbon()}
    <div class="bigpots">${['darurat', 'investasi'].map(id => S.cats.out.find(c => c.id === id && c.saving)).filter(Boolean).map(c => {
        const dep = list.filter(t => isSaving(t) && t.cat === c.id).reduce((a, t) => a + t.amount, 0);
        const used = list.filter(t => wdAmt(t) && wdPot(t) === c.id).reduce((a, t) => a + wdAmt(t), 0);
        return `<div class="card bp" data-pot="${c.id}"><div class="lab">${c.icon} ${esc(c.name)}</div><div class="v num">${fmt(bal.get(c.id) || 0)}</div>
          <div class="d num">${dep || used ? `${dep ? '+' + fmtShort(dep) : ''}${dep && used ? ' · ' : ''}${used ? '−' + fmtShort(used) : ''} ${periodWord()} ini` : 'Belum ada mutasi'}</div></div>`;
      }).join('')}</div>

    ${natureCard(list, T)}

    <div class="card">
      <div class="card-head"><h2>${SI()} Semua pos tabungan</h2><button class="link" id="wdBtn">Pakai tabungan</button></div>
      <p class="hint">Total s/d ${P.mode === 'all' ? 'hari ini' : 'akhir ' + esc(periodName())} · ${T.saved || T.wd ? `periode ini +${fmtShort(T.saved)} / −${fmtShort(T.wd)}` : 'belum ada mutasi periode ini'}</p>
      <div class="big num" style="font-size:24px;font-weight:800;margin:-4px 0 8px">${fmt(balTot)}</div>
      ${potRows.length ? `<ul class="rank">${potRows.map(c => {
        const dep = list.filter(t => isSaving(t) && t.cat === c.id).reduce((a, t) => a + t.amount, 0);
        const used = list.filter(t => wdAmt(t) && wdPot(t) === c.id).reduce((a, t) => a + wdAmt(t), 0);
        return `<li class="click" data-pot="${c.id}"><div class="ic">${c.icon}</div><div class="nm">${esc(c.name)}</div><div class="am num">${fmt(bal.get(c.id) || 0)}</div>
          <div class="pc" style="text-align:left;grid-column:2/4">${dep || used ? `Periode ini: +${fmt(dep)}${used ? ` · −${fmt(used)} dipakai` : ''}` : 'Tidak ada mutasi periode ini'}</div></li>`;
      }).join('')}</ul>` : `<p class="hint" style="margin:0">Catat pengeluaran berkategori Tabungan / Investasi / Dana Darurat untuk mengisi saldo. Saat butuh, ketuk "Pakai tabungan" — pemasukan tidak bertambah.</p>`}
    </div>

    <div class="card">
      <div class="card-head"><h2>Ke mana uangku pergi?</h2><button class="link" data-go="history" data-type="out">Lihat semua</button></div>
      <p class="hint">Total keluar ${fmt(outTotal)} · ${cats.length} kategori</p>
      ${cats.length ? `
        <div class="stack" role="img" aria-label="Komposisi pengeluaran">${segs.map(s => `<span style="flex:${s.amt};background:${s.col}" title="${esc(s.name)}"></span>`).join('')}</div>
        <div class="legend">${segs.map(s => `<span><i style="background:${s.col}"></i>${esc(s.name)} ${pct(s.amt, outTotal)}%</span>`).join('')}</div>
        <ul class="rank">${cats.map((x, i) => `
          <li class="click${i >= 6 && !showAllCats ? ' hidden' : ''}" data-cat="${esc(x.cat)}" data-type="out">
            <div class="ic">${x.c.icon}</div>
            <div class="nm">${esc(x.c.name)}${x.c.saving ? ' <small style="color:var(--muted);font-weight:500">· tabungan</small>' : ''}</div>
            <div class="am num">${fmt(x.amt)}</div>
            <div class="bar"><b style="width:${Math.max(2, x.amt / maxAmt * 100)}%"></b></div>
            <div class="pc">${pct(x.amt, outTotal)}%</div>
          </li>`).join('')}</ul>${cats.length > 6 ? `<button class="link" id="moreCats" style="width:100%;margin-top:6px">${showAllCats ? 'Tampilkan lebih sedikit' : `Tampilkan ${cats.length - 6} kategori lainnya`}</button>` : ''}` : `<div class="empty">Belum ada pengeluaran di periode ini.</div>`}
    </div>

    <div class="card">
      <h2>Wawasan</h2><p class="hint">${esc(periodName())}</p>
      <div class="insights">
        <div class="ins"><div class="t">Rata-rata keluar / hari</div><div class="v num">${fmt(T.spend / days)}</div></div>
        <div class="ins"><div class="t">Rasio menabung</div><div class="v num">${savRate == null ? '—' : savRate + '%'}</div></div>
        <div class="ins"><div class="t">Kategori terbesar</div><div class="v">${cats.length ? esc(cats.find(c => !c.c.saving)?.c.name || '—') : '—'}</div></div>
        <div class="ins"><div class="t">Transaksi terbesar</div><div class="v num">${biggest ? fmtShort(biggest.amount) : '—'}</div></div>
        ${(() => { const fam = list.filter(t => t.type === 'out' && (t.cat === 'ortu' || t.cat === 'saudara')).reduce((a, t) => a + t.amount, 0);
          const dev = list.filter(t => t.type === 'out' && (t.cat === 'kursus' || t.cat === 'didik')).reduce((a, t) => a + t.amount, 0);
          return `<div class="ins click" data-gocat="ortu"><div class="t">🤲 Kiriman keluarga</div><div class="v num">${fmtShort(fam)}</div><div class="t">${T.inc ? pct(fam, T.inc) + '% dari pemasukan' : ''}</div></div>
          <div class="ins click" data-gocat="kursus"><div class="t">🎓 Pendidikan & kursus</div><div class="v num">${fmtShort(dev)}</div><div class="t">${T.inc ? pct(dev, T.inc) + '% dari pemasukan' : ''}</div></div>`; })()}
      </div>
    </div>

    <div class="card">
      <h2>${P.mode === 'month' || P.mode === 'week' || (P.mode === 'custom' && daysBetween(P.from, P.to) <= 62) ? 'Pengeluaran harian' : 'Pengeluaran per bulan'}</h2>
      <p class="hint">Tidak termasuk tabungan · ketuk batang untuk detail</p>
      <div id="dailyChart"></div>
    </div>

    <div class="card">
      <div class="card-head"><h2>Sumber pemasukan</h2><button class="link" data-go="history" data-type="in">Lihat semua</button></div>
      <p class="hint">Total masuk ${fmt(T.inc)}</p>
      ${incCats.length ? `<ul class="rank">${incCats.map(x => `
        <li class="click" data-cat="${esc(x.cat)}" data-type="in">
          <div class="ic">${x.c.icon}</div><div class="nm">${esc(x.c.name)}</div><div class="am num">${fmt(x.amt)}</div>
          <div class="bar"><b style="width:${Math.max(2, x.amt / maxInc * 100)}%"></b></div><div class="pc">${pct(x.amt, T.inc)}%</div>
        </li>`).join('')}</ul>` : `<div class="empty">Belum ada pemasukan di periode ini.</div>`}
    </div>

    <div class="card">
      <h2>Tren 6 bulan</h2><p class="hint">Pemasukan vs pengeluaran (tanpa tabungan) · ketuk untuk detail</p>
      <div class="legend"><span><i style="background:var(--s1)"></i>Pemasukan</span><span><i style="background:var(--s2)"></i>Pengeluaran</span></div>
      <div id="trendChart"></div>
    </div>

    <div class="card">
      <div class="card-head"><h2>Transaksi terakhir</h2><button class="link" data-go="history">Riwayat</button></div>
      <ul class="txlist" style="margin-top:8px">${list.slice().sort(sortTx).slice(0, 5).map(txRow).join('') || '<div class="empty">Kosong</div>'}</ul>
    </div>`;
  }

  // Laju pengeluaran bulan berjalan vs target & anggaran kategori
  function paceInfo() {
    const t = today(), y = now.getFullYear(), m = now.getMonth();
    const range = [ymd(new Date(y, m, 1)), ymd(new Date(y, m + 1, 0))];
    const list = txIn(range), T = totals(list);
    const dim = new Date(y, m + 1, 0).getDate(), day = +t.slice(8), left = dim - day + 1, elapsed = day / dim;
    const outCats = byCat(list, 'out', true);
    const top = outCats[0];
    const lvl = r => r >= 1 ? 3 : r >= .8 ? 2 : (r >= .5 && r > elapsed + .15) ? 1 : 0;
    const res = { ym: range[0].slice(0, 7), left, elapsed, T, top, items: [] };
    if (S.targets.spend > 0) { const r = T.spend / S.targets.spend; const L = lvl(r); if (L) res.items.push({ key: 'spend', L, r, spent: T.spend, target: S.targets.spend, label: 'Target pengeluaran' }); }
    for (const c of S.cats.out) { const b = S.budgets[c.id]; if (!(b > 0)) continue; const sp = list.filter(x => x.type === 'out' && x.cat === c.id).reduce((a, x) => a + x.amount, 0); const r = sp / b; const L = r >= 1 ? 3 : r >= .8 ? 2 : 0; if (L) res.items.push({ key: 'cat:' + c.id, L, r, spent: sp, target: b, label: `${c.icon} ${c.name}`, cat: c.id }); }
    res.items.sort((a, b) => b.L - a.L || b.r - a.r);
    return res;
  }
  function paceText(it, pi) {
    const rem = it.target - it.spent;
    if (it.key === 'spend') {
      const head = it.L === 3 ? `Pengeluaran sudah melewati target (${Math.round(it.r * 100)}%)` : it.L === 2 ? `Pengeluaran sudah ${Math.round(it.r * 100)}% dari target` : `Pengeluaran lebih cepat dari jadwal (${Math.round(it.r * 100)}% di hari ke-${Math.round(pi.elapsed * 100)}% bulan)`;
      const body = (it.L === 3 ? `Lewat ${fmt(-rem)} dari target ${fmt(it.target)}, padahal bulan masih ${pi.left} hari.` : `Sisa ${fmt(rem)} untuk ${pi.left} hari lagi (≈ ${fmt(rem / pi.left)}/hari).`)
        + (pi.top ? ` Terbanyak: ${pi.top.c.icon} ${pi.top.c.name} ${fmt(pi.top.amt)}.` : '') + ' Yuk berhemat 💪';
      return { head, body };
    }
    return { head: it.L === 3 ? `Anggaran ${it.label} terlewati` : `Anggaran ${it.label} tinggal ${fmt(rem)}`, body: it.L === 3 ? `Sudah ${fmt(it.spent)} dari ${fmt(it.target)} (${Math.round(it.r * 100)}%).` : `Terpakai ${Math.round(it.r * 100)}% dan bulan masih ${pi.left} hari. Rem dulu ya 🙏` };
  }
  function paceAlert() {
    const [a, b] = periodRange(); if (P.mode === 'all' || today() < a || today() > b) return '';
    const pi = paceInfo(); if (!pi.items.length) return '';
    const main = pi.items[0], tx = paceText(main, pi), more = pi.items.slice(1, 3);
    return `<div class="card pace L${main.L}"><div class="ph">${main.L === 3 ? '🚨' : '⚠️'} ${esc(tx.head)}</div><div class="pb">${esc(tx.body)}</div>
      ${main.key === 'spend' ? `<div class="pbar"><i style="width:${Math.min(100, main.r * 100)}%"></i><em style="left:${pi.elapsed * 100}%" title="hari ini"></em></div><div class="pleg"><span>Terpakai ${fmtShort(main.spent)} / ${fmtShort(main.target)}</span><span>▲ posisi hari ini</span></div>` : ''}
      ${more.length ? `<div class="pmore">${more.map(it => `<span>${it.L === 3 ? '🚨' : '⚠️'} ${esc(it.label.replace('Target pengeluaran', 'Total'))} ${Math.round(it.r * 100)}%</span>`).join('')}</div>` : ''}
      ${pi.top ? `<button class="link" data-gocat="${pi.top.cat}">Lihat ${esc(pi.top.c.name)} →</button>` : ''}</div>`;
  }
  async function checkPaceNotify() {
    if (S.reminder.budgetAlert === false) return;
    const pi = paceInfo(); if (!pi.items.length) return;
    S.alertLog = S.alertLog || {}; const log = S.alertLog[pi.ym] = S.alertLog[pi.ym] || {};
    const fresh = pi.items.filter(it => (log[it.key] || 0) < it.L);
    if (!fresh.length) return;
    fresh.forEach(it => log[it.key] = it.L);
    Object.keys(S.alertLog).forEach(k => { if (k < addD(today(), -70).slice(0, 7)) delete S.alertLog[k]; });
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
    const it = fresh[0], tx = paceText(it, pi);
    try {
      if ('Notification' in window && Notification.permission === 'granted') {
        const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
        const opts = { body: tx.body, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'dompetku-pace-' + it.key, data: { url: './index.html' } };
        if (reg) await reg.showNotification((it.L === 3 ? '🚨 ' : '⚠️ ') + tx.head, opts); else new Notification(tx.head, opts);
      }
    } catch (e) { }
  }

  function natureCard(list, T) {
    if (!T.spend) return '';
    const pp = prevPeriod(); const PT = pp ? totals(txIn(periodRange(pp))) : null;
    const chg = k => { if (!PT || !PT[k]) return ''; const d = Math.round((T[k] - PT[k]) / PT[k] * 100); return d === 0 ? '= periode lalu' : d > 0 ? `▲ ${d}% vs lalu` : `▼ ${-d}% vs lalu`; };
    const topOf = k => { const m = new Map(); list.forEach(t => { if (t.type === 'out' && !isSaving(t) && natureOf(t) === k) m.set(t.cat, (m.get(t.cat) || 0) + t.amount); });
      return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c, v]) => `${catById('out', c).icon} ${esc(catById('out', c).name)} <b class="num" style="color:var(--ink2)">${fmtShort(v)}</b>`).join(' · '); };
    const row = k => { const v = T[k]; return `<li class="click" data-nat="${k}"><div class="ic">${NATURE[k].icon}</div><div class="nm">${NATURE[k].long}</div><div class="am num">${fmt(v)}</div>
      <div class="bar"><b style="width:${Math.max(v ? 2 : 0, v / T.spend * 100)}%;background:${NATURE[k].col}"></b></div><div class="pc">${pct(v, T.spend)}%</div>
      ${v ? `<div class="sub2">${topOf(k)}${chg(k) ? ` <span class="chg">${chg(k)}</span>` : ''}</div>` : ''}</li>`; };
    const wantAll = T.hang + T.want;
    const guide = T.inc > 0 ? `<div class="guide">
        <div class="gt">Cek pola 50/30/20 <small>(dari pemasukan ${fmtShort(T.inc)})</small></div>
        <div class="gr"><span>🏠 Kebutuhan</span><b class="num">${pct(T.primer, T.inc)}%</b><small>ideal ≤ 50%</small>${pct(T.primer, T.inc) > 50 ? '<em>⚠ di atas</em>' : '<em class="ok">✓</em>'}</div>
        <div class="gr"><span>🎉🛍️ Keinginan</span><b class="num">${pct(wantAll, T.inc)}%</b><small>ideal ≤ 30%</small>${pct(wantAll, T.inc) > 30 ? '<em>⚠ di atas</em>' : '<em class="ok">✓</em>'}</div>
        <div class="gr"><span>${SI()} Tabungan</span><b class="num">${pct(Math.max(0, T.savedNet), T.inc)}%</b><small>ideal ≥ 20%</small>${pct(Math.max(0, T.savedNet), T.inc) < 20 ? '<em>⚠ di bawah</em>' : '<em class="ok">✓</em>'}</div>
      </div>` : '';
    return `<div class="card">
      <h2>Sifat pengeluaran</h2>
      <p class="hint">Total pengeluaran ${fmt(T.spend)} (tanpa setoran tabungan) · ketuk untuk rincian</p>
      <div class="stack">${NKEYS.filter(k => T[k]).map(k => `<span style="flex:${T[k]};background:${NATURE[k].col}"></span>`).join('')}</div>
      <div class="legend">${NKEYS.map(k => `<span><i style="background:${NATURE[k].col}"></i>${NATURE[k].label} ${pct(T[k], T.spend)}%</span>`).join('')}</div>
      <ul class="rank nat">${NKEYS.map(row).join('')}</ul>
      ${guide}
    </div>`;
  }
  function targetBlock(kind, actual) {
    const mult = targetMult();
    const target = (S.targets[kind] || 0) * mult;
    const name = kind === 'save' ? 'Tabungan' : 'Pengeluaran';
    if (!target) return `<button class="tg empty" data-tg="${kind}">${kind === 'save' ? '🎯' : '🧾'} ${name}<span>Ketuk untuk atur target</span></button>`;
    const r = actual / target, p = Math.round(r * 100);
    let cls = '', status = '';
    if (kind === 'save') { if (r >= 1) { cls = 'done'; status = '✓ Tercapai'; } else status = `kurang ${fmtShort(target - actual)}`; }
    else { if (r > 1) { cls = 'over'; status = `⚠ lewat ${fmtShort(actual - target)}`; } else if (r >= .8) { cls = 'warn'; status = `● sisa ${fmtShort(target - actual)}`; } else status = `sisa ${fmtShort(target - actual)}`; }
    return `<button class="tg ${cls}" data-tg="${kind}">
      <div class="tgh"><span>${kind === 'save' ? '🎯' : '🧾'} ${name}</span><b class="num">${p}%</b></div>
      <div class="tgbar"><i style="width:${Math.min(100, Math.max(0, r * 100))}%"></i></div>
      <div class="tgf num"><span>${fmtShort(actual)} / ${fmtShort(target)}</span><span>${status}</span></div>
    </button>`;
  }
  function editTarget(kind) {
    const isSave = kind === 'save';
    dialog(`<h3>${isSave ? '🎯 Target tabungan' : '🧾 Target pengeluaran'}</h3>
      <p>${isSave ? 'Berapa yang ingin kamu tabung setiap bulan?' : 'Batas maksimal total pengeluaran setiap bulan.'} Kosongkan untuk menonaktifkan.</p>
      <div class="amount-wrap"><span>Rp</span><input id="tgVal" inputmode="numeric" placeholder="0" value="${S.targets[kind] ? S.targets[kind].toLocaleString('id-ID') : ''}"></div>
      <p style="font-size:12px;color:var(--muted);margin:6px 0 0">${isSave ? 'Aktual = setoran ke semua pos tabungan dikurangi yang dipakai.' : 'Aktual = semua pengeluaran (primer, nongkrong, belanja & liburan), termasuk yang dibayar dari tabungan.'}${P.mode === 'year' ? ' Di tampilan tahunan otomatis dikali 12.' : ''}</p>
      <div class="actions">${S.targets[kind] ? '<button class="btn ghost danger" data-del>Hapus</button>' : ''}<button class="btn ghost" data-x>Batal</button><button class="btn primary" data-ok>Simpan</button></div>`, b => {
      const inp = $('#tgVal', b); moneyInput(inp); setTimeout(() => inp.focus(), 60);
      $('[data-x]', b).onclick = () => closeSheet('#dlg');
      const set = v => { S.targets[kind] = v; save(); closeSheet('#dlg'); render(); toast(v ? 'Target disimpan' : 'Target dihapus'); };
      $('[data-ok]', b).onclick = () => set(parseMoney(inp.value));
      const d = $('[data-del]', b); if (d) d.onclick = () => set(0);
    });
  }

  function drawBars(el, data, opts) {
    // data: [{label, values:[...], tip}] ; satu sumbu Y, mulai dari nol
    if (!el) return;
    const W = el.clientWidth || 320, H = opts.h || 170, padL = 36, padB = 20, padT = 8;
    const series = opts.colors.length;
    const max = Math.max(1, ...data.flatMap(d => d.values));
    const nice = niceMax(max);
    const iw = W - padL - 4, ih = H - padB - padT;
    const bw = iw / data.length;
    const gap = series > 1 ? 2 : 0;
    const barW = Math.max(2, Math.min(series > 1 ? 14 : 18, (bw * 0.7 - gap * (series - 1)) / series));
    let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`;
    for (let i = 0; i <= 3; i++) {
      const v = nice * i / 3, y = padT + ih - ih * i / 3;
      s += `<line class="grid" x1="${padL}" x2="${W}" y1="${y}" y2="${y}"/><text x="${padL - 6}" y="${y + 3}" text-anchor="end">${fmtShort(v)}</text>`;
    }
    const every = Math.ceil(data.length / (opts.maxLabels || 8));
    data.forEach((d, i) => {
      const cx = padL + bw * i + bw / 2;
      const groupW = barW * series + gap * (series - 1);
      d.values.forEach((v, k) => {
        const h = v > 0 ? Math.max(2, ih * v / nice) : 0;
        const x = cx - groupW / 2 + k * (barW + gap), y = padT + ih - h;
        const r = Math.min(4, barW / 2, h);
        if (h > 0) s += `<path d="M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + barW - r}Q${x + barW},${y} ${x + barW},${y + r}V${y + h}Z" fill="${opts.colors[k]}"/>`;
      });
      if (i % every === 0 || i === data.length - 1) s += `<text x="${cx}" y="${H - 5}" text-anchor="middle">${esc(d.label)}</text>`;
      s += `<rect class="hit" data-i="${i}" x="${padL + bw * i}" y="${padT}" width="${bw}" height="${ih + padB}"/>`;
    });
    s += `<line x1="${padL}" x2="${W}" y1="${padT + ih}" y2="${padT + ih}" stroke="var(--muted)" stroke-width="1"/></svg>`;
    el.innerHTML = s;
    $$('.hit', el).forEach(r => {
      const h = e => { const d = data[+r.dataset.i]; const bb = r.getBoundingClientRect(); showTip(d.tip, bb.left + bb.width / 2, bb.top + 10); e.stopPropagation(); };
      r.addEventListener('click', h); r.addEventListener('mouseenter', h); r.addEventListener('mouseleave', hideTip);
    });
  }
  function niceMax(v) {
    const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p;
    const step = n <= 1.5 ? 1.5 : n <= 3 ? 3 : n <= 6 ? 6 : 12;
    return step * p;
  }

  function drawHomeCharts() {
    const el = $('#dailyChart');
    if (el) {
      const range = periodRange(); const list = txIn(range).filter(t => t.type === 'out' && !isSaving(t));
      let data;
      const nd = P.mode === 'all' || P.mode === 'year' ? 999 : daysBetween(range[0], range[1]);
      if (nd <= 62) {
        const map = new Map(); list.forEach(t => map.set(t.date, (map.get(t.date) || 0) + t.amount));
        const DS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
        data = Array.from({ length: nd }, (_, i) => {
          const ds = addD(range[0], i), d = new Date(ds + 'T00:00'), v = map.get(ds) || 0;
          return { label: P.mode === 'week' ? DS[d.getDay()] : String(d.getDate()), values: [v], tip: `<b>${HARI[d.getDay()]}, ${d.getDate()} ${BLN[d.getMonth()]}</b><br>Keluar ${fmt(v)}` };
        });
      } else {
        const map = new Map();
        list.forEach(t => { const k = t.date.slice(0, 7); map.set(k, (map.get(k) || 0) + t.amount); });
        let keys;
        if (P.mode === 'year') keys = Array.from({ length: 12 }, (_, i) => `${P.y}-${pad(i + 1)}`);
        else keys = [...map.keys()].sort();
        data = keys.map(k => ({ label: BLN[+k.slice(5) - 1], values: [map.get(k) || 0], tip: `<b>${BULAN[+k.slice(5) - 1]} ${k.slice(0, 4)}</b><br>Keluar ${fmt(map.get(k) || 0)}` }));
        if (!data.length) data = [{ label: '-', values: [0], tip: '' }];
      }
      drawBars(el, data, { colors: ['var(--seq)'], maxLabels: 7 });
    }
    const tr = $('#trendChart');
    if (tr) {
      const refD = P.mode === 'month' ? new Date(P.y, P.m, 1) : P.mode === 'year' ? new Date(P.y, P.y !== now.getFullYear() ? 11 : now.getMonth(), 1)
        : P.mode === 'all' ? now : new Date(periodRange()[1] + 'T00:00');
      const endY = refD.getFullYear(), endM = refD.getMonth();
      const data = [];
      for (let i = 5; i >= 0; i--) {
        const d = new Date(endY, endM - i, 1);
        const T = totals(txIn([ymd(d), ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0))]));
        data.push({ label: BLN[d.getMonth()], values: [T.inc, T.spend],
          tip: `<b>${BULAN[d.getMonth()]} ${d.getFullYear()}</b><br>Masuk ${fmt(T.inc)}<br>Keluar ${fmt(T.spend)} <br>&nbsp;primer ${fmtShort(T.primer)} · nongkrong ${fmtShort(T.hang)} · belanja/liburan ${fmtShort(T.want)}<br>Ditabung ${fmt(T.saved)}${T.wd ? `<br>Pakai tabungan ${fmt(T.wd)}` : ''}` });
      }
      drawBars(tr, data, { colors: ['var(--s1)', 'var(--s2)'], maxLabels: 6 });
    }
  }

  /* ---------- Riwayat ---------- */
  const sortTx = (a, b) => b.date.localeCompare(a.date) || (b.created || 0) - (a.created || 0);
  function txRow(t) {
    if (t.type === 'init') {
      const c = catById('init', t.cat);
      return `<li class="tx" data-id="${t.id}"><div class="ic">${c.icon}</div>
        <div class="mid"><div class="c">Saldo awal · ${esc(c.name)}</div><div class="s">Ketuk untuk mengubah saldo awal</div></div>
        <div class="a num">${fmt(t.amount).replace('Rp ', 'Rp')}</div></li>`;
    }
    if (t.type === 'wd') {
      const p = catById('out', t.cat);
      const sub = [t.source, t.note].filter(Boolean).join(' · ');
      return `<li class="tx" data-id="${t.id}"><div class="ic">↩️</div>
        <div class="mid"><div class="c">Tarik dari ${esc(p.name)}</div><div class="s">${esc(sub || 'Dipindah ke uang harian')}</div></div>
        <div class="a num">↺ ${fmt(t.amount).replace('Rp ', 'Rp')}</div></li>`;
    }
    const c = catById(t.type, t.cat);
    const fromS = t.type === 'out' && t.fromSav ? `dari ${catById('out', t.fromSav).icon} ${catById('out', t.fromSav).name}` : '';
    const nt = t.type === 'out' && !c.saving ? natureOf(t) : null;
    const natTag = nt && nt !== 'primer' ? `${NATURE[nt].icon} ${NATURE[nt].label}` : '';
    const sub = [natTag, fromS, t.source, t.method, t.note].filter(Boolean).join(' · ');
    return `<li class="tx" data-id="${t.id}"><div class="ic">${c.icon}</div>
      <div class="mid"><div class="c">${esc(c.name)}</div><div class="s">${esc(sub || (t.type === 'in' ? 'Pemasukan' : 'Pengeluaran'))}</div></div>
      <div class="a num ${t.type}">${t.type === 'in' ? '+' : '−'}${fmt(t.amount).replace('Rp ', 'Rp')}</div></li>`;
  }
  function renderHistory() {
    let list = txIn(periodRange());
    const f = histFilter;
    if (f.type === 'sav') list = list.filter(t => isSaving(t) || wdAmt(t));
    else if (NATURE[f.type]) list = list.filter(t => t.type === 'out' && !isSaving(t) && natureOf(t) === f.type);
    else if (f.type !== 'all') list = list.filter(t => t.type === f.type);
    if (f.cat) list = list.filter(t => f.type === 'sav' ? (t.cat === f.cat || t.fromSav === f.cat) : t.cat === f.cat);
    if (f.q) {
      const q = f.q.toLowerCase();
      list = list.filter(t => [catById(t.type, t.cat).name, t.source, t.note, t.method, String(t.amount)].join(' ').toLowerCase().includes(q));
    }
    list.sort(sortTx);
    const T = totals(list);
    const cct = f.type === 'in' ? 'in' : 'out';
    const T0 = T;
    const catChip = f.cat ? `<button class="chip on" data-clearcat>${catById(cct, f.cat).icon} ${esc(catById(cct, f.cat).name)} ✕</button>` : '';
    let html = `
      <div class="toolbar"><input type="search" id="hq" placeholder="Cari kategori, keterangan, catatan…" value="${esc(f.q)}"></div>
      <div class="chips">
        <button class="chip ${f.type === 'all' ? 'on' : ''}" data-ft="all">Semua</button>
        <button class="chip ${f.type === 'in' ? 'on' : ''}" data-ft="in">Pemasukan</button>
        <button class="chip ${f.type === 'out' ? 'on' : ''}" data-ft="out">Pengeluaran</button>
        <button class="chip ${f.type === 'primer' ? 'on' : ''}" data-ft="primer">🏠 Primer</button>
        <button class="chip ${f.type === 'hang' ? 'on' : ''}" data-ft="hang">🎉 Nongkrong</button>
        <button class="chip ${f.type === 'want' ? 'on' : ''}" data-ft="want">🛍️ Belanja & Liburan</button>
        <button class="chip ${f.type === 'sav' ? 'on' : ''}" data-ft="sav">Tabungan</button>
        ${catChip}
      </div>
      <div class="sumrow num"><span>${list.length} transaksi</span><span>${NATURE[f.type] ? `Total ${fmt(T.spend)}` : `Masuk ${fmtShort(T.inc)} · Keluar ${fmtShort(T.spend)} · Tabung ${fmtShort(T.savedNet)}`}</span></div>`;
    if (!list.length) return html + `<div class="empty">Tidak ada transaksi${f.q || f.cat || f.type !== 'all' ? ' yang cocok' : ' di periode ini'}.</div>`;
    let cur = '', dayTotal = {};
    list.forEach(t => { if (t.type === 'out' && !isSaving(t)) dayTotal[t.date] = (dayTotal[t.date] || 0) + t.amount; });
    html += '<ul class="txlist">';
    for (const t of list) {
      if (t.date !== cur) {
        cur = t.date; const d = new Date(t.date + 'T00:00');
        const lab = t.date === today() ? 'Hari ini' : `${HARI[d.getDay()]}, ${d.getDate()} ${BLN[d.getMonth()]} ${d.getFullYear()}`;
        html += `<li class="daygrp"><span>${lab}</span><span class="num">${dayTotal[cur] ? 'Keluar ' + fmt(dayTotal[cur]) : ''}</span></li>`;
      }
      html += txRow(t);
    }
    return html + '</ul>';
  }

  /* ---------- Anggaran ---------- */
  function renderBudget() {
    const isMonth = P.mode === 'month';
    const list = isMonth ? txIn(periodRange()) : txIn(periodRange({ mode: 'month', y: now.getFullYear(), m: now.getMonth() }));
    const spent = new Map(byCat(list, 'out').map(x => [x.cat, x.amt]));
    const cats = S.cats.out.filter(c => !c.saving);
    const withB = cats.filter(c => S.budgets[c.id] > 0);
    const totB = withB.reduce((s, c) => s + S.budgets[c.id], 0);
    const totS = withB.reduce((s, c) => s + (spent.get(c.id) || 0), 0);
    const mo = isMonth ? `${BULAN[P.m]} ${P.y}` : `${BULAN[now.getMonth()]} ${now.getFullYear()}`;
    let daysLeft = '';
    if (!isMonth || (P.y === now.getFullYear() && P.m === now.getMonth())) {
      const last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const left = last - now.getDate() + 1;
      if (totB > totS) daysLeft = ` · aman ${fmt((totB - totS) / left)}/hari untuk ${left} hari tersisa`;
    }
    const row = c => {
      const b = S.budgets[c.id] || 0, s = spent.get(c.id) || 0, r = b ? s / b : 0;
      const cls = r > 1 ? 'over' : r >= .8 ? 'warn' : '';
      const status = !b ? '' : r > 1 ? `<span class="over">⚠ Lewat ${fmt(s - b)}</span>` : r >= .8 ? `<span class="warn">● Hampir habis · sisa ${fmt(b - s)}</span>` : `<span>Sisa ${fmt(b - s)}</span>`;
      return `<li class="click" data-bcat="${c.id}">
        <div class="ic">${c.icon}</div><div class="nm">${esc(c.name)}</div>
        <div class="am num">${b ? `${fmtShort(s)} / ${fmtShort(b)}` : `<span style="color:var(--muted);font-weight:500;font-size:12px">${s ? fmtShort(s) + ' · ' : ''}Atur</span>`}</div>
        ${b ? `<div class="prog ${cls}"><b style="width:${Math.min(100, r * 100)}%"></b></div><div class="bstat">${status}<span>${Math.round(r * 100)}%</span></div>` : ''}
      </li>`;
    };
    return `
      <div class="card hero st-${S.ui.hero || 'gradient'}">
        <div class="lab">Anggaran bulanan · ${mo}</div>
        <div class="big num">${totB ? fmt(totB - totS) : 'Belum diatur'}</div>
        <div class="cmp">${totB ? `Terpakai ${fmt(totS)} dari ${fmt(totB)} (${pct(totS, totB)}%)${daysLeft}` : 'Ketuk kategori di bawah untuk memasang batas belanja per bulan.'}</div>
      </div>
      <div class="card">
        <h2>Batas per kategori</h2><p class="hint">Ketuk untuk mengatur. Batang berubah jingga di 80% dan merah bila terlewati.</p>
        <ul class="rank budget">${withB.map(row).join('')}${cats.filter(c => !(S.budgets[c.id] > 0)).map(row).join('')}</ul>
      </div>`;
  }
  function editBudget(id) {
    const c = catById('out', id);
    dialog(`<h3>${c.icon} Anggaran ${esc(c.name)}</h3><p>Batas pengeluaran per bulan. Kosongkan untuk menghapus.</p>
      <div class="amount-wrap"><span>Rp</span><input id="bAmt" inputmode="numeric" value="${S.budgets[id] ? S.budgets[id].toLocaleString('id-ID') : ''}" placeholder="0"></div>
      <div class="actions"><button class="btn ghost" data-x>Batal</button><button class="btn primary" data-ok>Simpan</button></div>`, b => {
      const inp = $('#bAmt', b); moneyInput(inp); setTimeout(() => inp.focus(), 60);
      $('[data-x]', b).onclick = () => closeSheet('#dlg');
      $('[data-ok]', b).onclick = () => {
        const v = parseMoney(inp.value);
        if (v > 0) S.budgets[id] = v; else delete S.budgets[id];
        save(); closeSheet('#dlg'); render(); toast('Anggaran disimpan');
      };
    });
  }

  /* ---------- Lainnya ---------- */
  function renderMore() {
    const n = S.tx.length;
    const first = n ? S.tx.reduce((m, t) => t.date < m ? t.date : m, '9999') : null;
    let size = 0; try { size = (localStorage.getItem(KEY) || '').length; } catch (e) { }
    return `
      <div class="card">
        <h2>Ekspor & cadangan</h2><p class="hint">${n} transaksi tersimpan${first ? ` sejak ${first.split('-').reverse().join('/')}` : ''} · ${(size / 1024).toFixed(1)} KB di HP</p>
        <ul class="menu">
          <li data-act="excel"><div class="mi">📗</div><div class="mt"><b>Ekspor ke Excel (.xlsx)</b><small>Transaksi, ringkasan kategori & bulanan</small></div>›</li>
          <li data-act="backup"><div class="mi">💾</div><div class="mt"><b>Cadangkan data</b><small>Simpan file .json untuk pindah HP / jaga-jaga</small></div>›</li>
          <li data-act="restore"><div class="mi">📂</div><div class="mt"><b>Pulihkan dari cadangan</b><small>Buka file .json hasil cadangan</small></div>›</li>
        </ul>
      </div>
      <div class="card">
        <h2>Pengaturan</h2>
        <ul class="menu">
          <li data-act="cat-out"><div class="mi">🧾</div><div class="mt"><b>Kategori pengeluaran</b><small>${S.cats.out.length} kategori · tambah, ubah, hapus</small></div>›</li>
          <li data-act="cat-in"><div class="mi">💰</div><div class="mt"><b>Kategori pemasukan</b><small>${S.cats.in.length} kategori</small></div>›</li>
          <li data-act="theme"><div class="mi">🎨</div><div class="mt"><b>Tema & personalisasi</b><small>${S.ui.seasonal ? 'Musiman ' + curSeason().e + ' · ' : ''}${S.ui.theme === 'custom' ? 'Warnaku' : (THEMES[S.ui.theme] || THEMES.hutan).name} · ${{ auto: 'otomatis', light: 'terang', dark: 'gelap' }[S.ui.mode]} · ikon ${SI()}${S.ui.name ? ' · ' + esc(S.ui.name) : ''}</small></div>›</li>
          <li data-act="init"><div class="mi">🏁</div><div class="mt"><b>Saldo awal</b><small>${(() => { const ii = S.tx.filter(t => t.type === 'init'); return ii.length ? `${fmt(ii.reduce((a, t) => a + t.amount, 0))} · per ${ii[0].date.split('-').reverse().join('/')}` : 'Belum diisi — uang harian & pos tabungan'; })()}</small></div>›</li>
          <li data-act="reminder"><div class="mi">🔔</div><div class="mt"><b>Notifikasi & pengingat</b><small>${S.reminder.on ? `Aktif · jam ${S.reminder.time} · cek ${S.reminder.mode === 'today' ? 'hari ini' : 'kemarin'}` : 'Mati — ketuk untuk mengatur'}</small></div>›</li>
          <li data-act="methods"><div class="mi">💳</div><div class="mt"><b>Metode pembayaran</b><small>${esc(S.methods.join(', '))}</small></div>›</li>
          <li data-act="demo"><div class="mi">🧪</div><div class="mt"><b>Isi data contoh</b><small>Untuk mencoba tampilan dashboard</small></div>›</li>
          <li data-act="wipe" class="danger"><div class="mi">🗑️</div><div class="mt"><b>Hapus semua data</b><small>Tidak bisa dibatalkan</small></div>›</li>
        </ul>
      </div>
      <div class="card"><h2>Tentang</h2><p class="hint" style="margin:6px 0 0;line-height:1.6">
        Dompetku bekerja sepenuhnya offline. Data hanya tersimpan di browser HP ini (localStorage) — tidak ada server atau akun.
        ${storageOk ? '' : '<br><b style="color:var(--crit)">⚠ Penyimpanan lokal tidak tersedia di sini; data akan hilang saat ditutup.</b>'}
        <br>Tips: cadangkan rutin (mis. sebulan sekali), karena menghapus data browser / uninstall akan menghapus catatan.</p></div>`;
  }

  function editCats(type) {
    const draw = () => {
      dialog(`<h3>Kategori ${type === 'in' ? 'pemasukan' : 'pengeluaran'}</h3>
        <ul class="edit-list">${S.cats[type].map(c => `<li><span class="e">${c.icon}</span><span class="n">${esc(c.name)}${c.saving ? ' <small style="color:var(--muted)">· tabungan</small>' : ''}</span>
          <button data-ren="${c.id}">Ubah</button><button data-del="${c.id}" style="color:var(--crit)">Hapus</button></li>`).join('')}</ul>
        <div class="addrow"><input id="nIcon" value="${type === 'in' ? '💵' : '🏷️'}" maxlength="4" aria-label="Ikon"><input id="nName" placeholder="Nama kategori baru" maxlength="30"></div>
        ${type === 'out' ? '<label style="display:flex;gap:8px;align-items:center;font-size:13px;margin-top:8px;color:var(--ink2)"><input type="checkbox" id="nSav" style="width:auto"> Hitung sebagai tabungan / investasi</label>' : ''}
        <div class="actions"><button class="btn ghost" data-x>Tutup</button><button class="btn primary" data-add>Tambah</button></div>`, b => {
        $('[data-x]', b).onclick = () => { closeSheet('#dlg'); render(); };
        $('[data-add]', b).onclick = () => {
          const name = $('#nName', b).value.trim(); if (!name) return toast('Isi nama kategori');
          S.cats[type].splice(S.cats[type].length - 1, 0, { id: uid(), icon: $('#nIcon', b).value.trim() || '🏷️', name, saving: type === 'out' && $('#nSav', b).checked });
          save(); draw(); toast('Kategori ditambahkan');
        };
        $$('[data-del]', b).forEach(x => x.onclick = () => {
          const id = x.dataset.del, used = S.tx.filter(t => t.type === type && t.cat === id).length;
          if (type === 'out' && catById('out', id).saving && S.tx.some(t => t.cat === id || t.fromSav === id)) return toast('Pos tabungan yang sudah punya riwayat tidak bisa dihapus (ganti namanya saja)');
          if (S.cats[type].length <= 1) return toast('Minimal harus ada satu kategori');
          if (used) {
            const fallback = S.cats[type][S.cats[type].length - 1].id === id ? S.cats[type][0] : S.cats[type][S.cats[type].length - 1];
            S.tx.forEach(t => { if (t.type === type && t.cat === id) t.cat = fallback.id; });
            toast(`${used} transaksi dipindah ke "${fallback.name}"`);
          }
          S.cats[type] = S.cats[type].filter(c => c.id !== id); delete S.budgets[id]; save(); draw();
        });
        $$('[data-ren]', b).forEach(x => x.onclick = () => {
          const c = S.cats[type].find(c => c.id === x.dataset.ren);
          const li = x.closest('li');
          li.innerHTML = `<input value="${esc(c.icon)}" maxlength="4" style="width:52px;text-align:center;padding:8px"><input value="${esc(c.name)}" maxlength="30" style="padding:8px"><button style="color:var(--brand);font-weight:700">OK</button>`;
          const [ic, nm] = $$('input', li);
          nm.focus();
          $('button', li).onclick = () => { c.icon = ic.value.trim() || c.icon; c.name = nm.value.trim() || c.name; save(); draw(); };
        });
      });
    };
    draw();
  }
  function editMethods() {
    dialog(`<h3>Metode pembayaran</h3><p>Satu per baris.</p>
      <textarea id="mt" style="width:100%;min-height:150px;font:inherit;font-size:16px;padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink)">${esc(S.methods.join('\n'))}</textarea>
      <div class="actions"><button class="btn ghost" data-x>Batal</button><button class="btn primary" data-ok>Simpan</button></div>`, b => {
      $('[data-x]', b).onclick = () => closeSheet('#dlg');
      $('[data-ok]', b).onclick = () => {
        const m = $('#mt', b).value.split('\n').map(s => s.trim()).filter(Boolean);
        if (!m.length) return toast('Minimal satu metode');
        S.methods = m; save(); closeSheet('#dlg'); render(); toast('Disimpan');
      };
    });
  }

  /* ---------- Form transaksi ---------- */
  let F = { type: 'out', cat: null, editing: null, pot: null };
  const MOVE = '__move'; // keperluan khusus: pindahkan ke saldo harian
  function parseMoney(s) { return parseInt(String(s).replace(/\D/g, ''), 10) || 0; }
  function moneyInput(inp) {
    inp.addEventListener('input', () => {
      const v = parseMoney(inp.value);
      inp.value = v ? v.toLocaleString('id-ID') : '';
    });
  }
  moneyInput($('#fAmount'));
  const QUICK = { out: [10000, 20000, 25000, 50000, 100000, 200000], in: [100000, 500000, 1000000, 5000000] };
  function fillForm() {
    $$('#typeSeg button').forEach(b => b.classList.toggle('on', b.dataset.t === F.type));
    const isWd = F.type === 'wd';
    const cats = isWd ? S.cats.out.filter(c => !c.saving).concat([{ id: MOVE, icon: '💵', name: 'Pindah ke saldo harian' }]) : S.cats[F.type];
    if (!cats.find(c => c.id === F.cat)) F.cat = null;
    $('#catLbl').textContent = isWd ? 'Untuk keperluan apa?' : 'Kategori';
    $('#catGrid').innerHTML = cats.map(c => `<button type="button" class="cat ${c.id === F.cat ? 'on' : ''}" data-c="${c.id}"><span class="e">${c.icon}</span>${esc(c.name)}</button>`).join('');
    $$('#catGrid .cat').forEach(b => b.onclick = () => { F.cat = b.dataset.c; F.nature = F.cat === MOVE ? null : defaultNature(F.cat); $$('#catGrid .cat').forEach(x => x.classList.toggle('on', x === b)); $('#txErr').textContent = ''; $('#methodBox').classList.toggle('hidden', F.cat === MOVE); drawNature(); });
    $('#quickAmt').innerHTML = QUICK[isWd ? 'out' : F.type].map(v => `<button type="button" data-q="${v}">${fmtShort(v)}</button>`).join('');
    $('#methodBox').classList.toggle('hidden', isWd && F.cat === MOVE);
    $('#wdInfo').classList.toggle('hidden', !isWd);
    drawPots(); drawNature();
    $$('#quickAmt button').forEach(b => b.onclick = () => { $('#fAmount').value = (+b.dataset.q).toLocaleString('id-ID'); });
    $('#srcLabel').textContent = F.type === 'in' ? 'Sumber (mis. nama kantor, klien, saham)' : 'Keterangan / tempat (opsional)';
    $('#fSource').placeholder = F.type === 'in' ? 'PT Maju Jaya' : isWd ? 'mis. bengkel, rumah sakit' : 'Warteg Bahari';
    const seen = new Set(), srcs = [];
    S.tx.slice().sort(sortTx).forEach(t => { if ((t.type === F.type || (isWd && t.type === 'out')) && t.source && !seen.has(t.source)) { seen.add(t.source); srcs.push(t.source); } });
    $('#srcList').innerHTML = srcs.slice(0, 30).map(s => `<option value="${esc(s)}">`).join('');
  }
  $$('#typeSeg button').forEach(b => b.onclick = () => { F.type = b.dataset.t; F.cat = null; F.nature = null; fillForm(); });
  function drawNature() {
    const box = $('#natureBox');
    const show = (F.type === 'out' || F.type === 'wd') && F.cat && F.cat !== MOVE && !catById('out', F.cat).saving;
    box.classList.toggle('hidden', !show);
    if (!show) return;
    if (!F.nature) F.nature = defaultNature(F.cat);
    box.innerHTML = `<label class="lbl">Sifat pengeluaran</label><div class="seg nat">
      ${NKEYS.map(k => `<button type="button" data-n="${k}" class="${F.nature === k ? 'on' : ''}"><span>${NATURE[k].icon}</span>${NATURE[k].label}</button>`).join('')}</div>
      <p class="nathint">${{ primer: 'Kebutuhan pokok: makan harian, transport kerja, tagihan, kos.', hang: 'Sosial rutin: ngopi, makan bareng teman, malam minggu.', want: 'Keinginan sesekali: baju/sepatu/aksesori, jalan-jalan, staycation.' }[F.nature] || ''}</p>`;
    $$('[data-n]', box).forEach(b => b.onclick = () => { F.nature = b.dataset.n; drawNature(); });
  }
  // Pilihan pos sumber dana (Tabungan / Investasi / Dana Darurat) untuk tab Tarik Tabungan
  function drawPots() {
    const box = $('#potBox');
    box.classList.toggle('hidden', F.type !== 'wd');
    if (F.type !== 'wd') return;
    const bal = potBalances($('#fDate').value || today(), F.editing && F.editing.id);
    if (!pots().find(c => c.id === F.pot)) F.pot = (pots().slice().sort((a, b) => (bal.get(b.id) || 0) - (bal.get(a.id) || 0))[0] || {}).id || null;
    box.innerHTML = `<label class="lbl">Ambil dari</label><div class="potpick">${pots().map(c => `<button type="button" class="pp ${c.id === F.pot ? 'on' : ''}" data-p="${c.id}"><span class="e">${c.icon}</span><span>${esc(c.name)}</span><b class="num">${fmtShort(bal.get(c.id) || 0)}</b></button>`).join('')}</div>`;
    $$('[data-p]', box).forEach(b => b.onclick = () => { F.pot = b.dataset.p; $('#txErr').textContent = ''; drawPots(); });
  }
  $('#fDate').addEventListener('change', () => fillForm());
  function openTx(t, presetType, presetDate) {
    F.editing = t || null;
    F.type = t ? t.type : (presetType || (F.type === 'wd' ? 'out' : F.type) || 'out');
    F.cat = t ? t.cat : null;
    F.pot = null;
    if (t && t.type === 'wd') { F.pot = t.cat; F.cat = MOVE; }
    else if (t && t.type === 'out' && t.fromSav) { F.type = 'wd'; F.pot = t.fromSav; }
    F.nature = t && t.type === 'out' ? natureOf(t) : null;
    $('#fMethod').innerHTML = S.methods.map(m => `<option>${esc(m)}</option>`).join('');
    if (t && t.method && !S.methods.includes(t.method)) $('#fMethod').insertAdjacentHTML('beforeend', `<option>${esc(t.method)}</option>`);
    $('#fAmount').value = t ? t.amount.toLocaleString('id-ID') : '';
    let d = today();
    if (!t && P.mode !== 'all') { const [ra, rb] = periodRange(); if (d < ra || d > rb) d = ra; }
    $('#fDate').value = t ? t.date : (presetDate || d);
    $('#fMethod').value = t ? (t.method || S.methods[0]) : safeGet('dompetku-lastMethod') || S.methods[0];
    if (!$('#fMethod').value) $('#fMethod').value = S.methods[0];
    $('#fSource').value = t ? (t.source || '') : '';
    $('#fNote').value = t ? (t.note || '') : '';
    $('#txErr').textContent = '';
    $('#fDate').value = $('#fDate').value; // pastikan tanggal sudah terisi sebelum hitung saldo
    $('#txDel').classList.toggle('hidden', !t);
    $('#txAgain').classList.toggle('hidden', !!t);
    fillForm();
    openSheet('#txSheet');
    if (!t) setTimeout(() => $('#fAmount').focus(), 80);
  }
  function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function submitTx(again) {
    const amount = parseMoney($('#fAmount').value);
    if (!amount) { $('#txErr').textContent = 'Masukkan jumlah uang.'; $('#fAmount').focus(); return; }
    const isWd = F.type === 'wd';
    if (isWd && !F.pot) { $('#txErr').textContent = 'Belum ada pos tabungan.'; return; }
    if (!F.cat) { $('#txErr').textContent = isWd ? 'Pilih untuk keperluan apa.' : 'Pilih kategori.'; return; }
    const date = $('#fDate').value || today();
    const useSav = isWd && F.cat !== MOVE;
    if (isWd) {
      const avail = potBalances(date, F.editing && F.editing.id).get(F.pot) || 0;
      if (amount > avail) { $('#txErr').textContent = `Saldo ${catById('out', F.pot).name} per tanggal itu hanya ${fmt(avail)}.`; return; }
    }
    const base = { amount, date, source: $('#fSource').value.trim(), note: $('#fNote').value.trim() };
    if ((F.type === 'out' || (isWd && F.cat !== MOVE)) && !catById('out', F.cat).saving) base.nature = F.nature || defaultNature(F.cat);
    const rec = !isWd ? Object.assign(base, { type: F.type, cat: F.cat, method: $('#fMethod').value })
      : F.cat === MOVE ? Object.assign(base, { type: 'wd', cat: F.pot, method: '' })
      : Object.assign(base, { type: 'out', cat: F.cat, fromSav: F.pot, method: $('#fMethod').value });
    if (F.editing) { delete F.editing.fromSav; delete F.editing.nature; Object.assign(F.editing, rec, { updated: Date.now() }); }
    else S.tx.push(Object.assign({ id: uid(), created: Date.now() }, rec));
    if (rec.method) safeSet('dompetku-lastMethod', rec.method);
    save();
    if (rec.type === 'out') checkPaceNotify();
    toast(F.editing ? 'Perubahan disimpan' : isWd ? `${fmt(amount)} dari ${catById('out', F.pot).name}${useSav ? ' untuk ' + catById('out', F.cat).name : ' dipindah ke saldo harian'}` : `${F.type === 'in' ? 'Pemasukan' : 'Pengeluaran'} ${fmt(amount)} dicatat`);
    if (again) { $('#fAmount').value = ''; $('#fSource').value = ''; $('#fNote').value = ''; F.cat = null; F.nature = null; F.editing = null; fillForm(); $('#fAmount').focus(); }
    else closeSheet('#txSheet');
    render();
  }
  $('#txForm').addEventListener('submit', e => { e.preventDefault(); submitTx(false); });
  $('#txAgain').onclick = () => submitTx(true);
  $('#txDel').onclick = () => {
    const t = F.editing; closeSheet('#txSheet');
    confirmDlg('Hapus transaksi?', `${t.type === 'wd' ? 'Tarik tabungan' : catById(t.type, t.cat).name} ${fmt(t.amount)} pada ${t.date.split('-').reverse().join('/')}`, 'Hapus', () => {
      S.tx = S.tx.filter(x => x.id !== t.id); save(); render(); toast('Transaksi dihapus');
    });
  };
  $('#addBtn').onclick = () => openTx(null);

  /* ---------- Ekspor Excel ---------- */
  function exportDialog() {
    dialog(`<h3>📗 Ekspor ke Excel</h3><p>Pilih rentang data yang ingin diekspor.</p>
      <div class="seg" id="exSeg">
        <button type="button" data-r="cur" class="on">${esc(periodName())}</button>
        <button type="button" data-r="all">Semua data</button>
      </div>
      <p style="font-size:12px;color:var(--muted)">Isi file: sheet <b>Transaksi</b>, <b>Per Kategori</b>, <b>Bulanan</b>, <b>Saldo Tabungan</b>, dan <b>Anggaran</b>. Angka tersimpan sebagai angka sehingga bisa langsung dijumlah, difilter, atau dibuat PivotTable.</p>
      <div class="actions"><button class="btn ghost" data-share>Bagikan…</button><button class="btn primary" data-dl>Unduh .xlsx</button></div>`, b => {
      let r = 'cur';
      $$('#exSeg button', b).forEach(x => x.onclick = () => { r = x.dataset.r; $$('#exSeg button', b).forEach(y => y.classList.toggle('on', y === x)); });
      $('[data-dl]', b).onclick = () => doExport(r, false);
      $('[data-share]', b).onclick = () => doExport(r, true);
      if (!(navigator.canShare)) $('[data-share]', b).classList.add('hidden');
    });
  }
  function buildWorkbook(rangeKey) {
    if (typeof XLSX === 'undefined') throw new Error('Pustaka Excel tidak termuat');
    const range = rangeKey === 'all' ? ['0000-01-01', '9999-12-31'] : periodRange();
    const list = txIn(range).sort((a, b) => a.date.localeCompare(b.date) || (a.created || 0) - (b.created || 0));
    const toDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
    const wb = XLSX.utils.book_new();
    const NUM = '#,##0';

    // 1. Transaksi
    const rows = list.map(t => {
      const c = catById(t.type, t.cat);
      return {
        'Tanggal': toDate(t.date), 'Bulan': t.date.slice(0, 7),
        'Jenis': t.type === 'init' ? 'Saldo Awal' : t.type === 'in' ? 'Pemasukan' : t.type === 'wd' ? 'Tarik Tabungan' : (c.saving ? 'Setor Tabungan' : 'Pengeluaran'),
        'Kategori': t.type === 'wd' ? catById('out', t.cat).name : c.name,
        'Sifat': t.type === 'out' && !c.saving ? NATURE[natureOf(t)].label : '',
        'Dibayar pakai': t.type === 'out' && !c.saving ? (t.fromSav ? 'Tabungan: ' + catById('out', t.fromSav).name : 'Uang harian') : '',
        'Sumber / Keterangan': t.source || '', 'Metode': t.method || '',
        'Jumlah': t.amount,
        'Efek ke sisa uang': t.type === 'init' ? (t.cat === 'cash' ? t.amount : 0) : t.type === 'in' ? t.amount : t.type === 'wd' ? t.amount : (t.fromSav ? 0 : -t.amount),
        'Efek ke tabungan': t.type === 'init' ? (t.cat === 'cash' ? 0 : t.amount) : isSaving(t) ? t.amount : -wdAmt(t),
        'Catatan': t.note || ''
      };
    });
    const ws1 = XLSX.utils.json_to_sheet(rows, { cellDates: true, header: ['Tanggal', 'Bulan', 'Jenis', 'Kategori', 'Sifat', 'Dibayar pakai', 'Sumber / Keterangan', 'Metode', 'Jumlah', 'Efek ke sisa uang', 'Efek ke tabungan', 'Catatan'] });
    for (let i = 0; i < rows.length; i++) {
      const r = i + 2;
      if (ws1['A' + r]) ws1['A' + r].z = 'dd/mm/yyyy';
      for (const col of 'IJK') if (ws1[col + r]) ws1[col + r].z = NUM;
    }
    ws1['!cols'] = [{ wch: 12 }, { wch: 9 }, { wch: 16 }, { wch: 22 }, { wch: 11 }, { wch: 22 }, { wch: 26 }, { wch: 14 }, { wch: 14 }, { wch: 16 }, { wch: 16 }, { wch: 30 }];
    if (rows.length) ws1['!autofilter'] = { ref: `A1:L${rows.length + 1}` };
    XLSX.utils.book_append_sheet(wb, ws1, 'Transaksi');

    // 2. Per kategori
    const T = totals(list);
    const aoa = [['Jenis', 'Kategori', 'Jumlah', 'Persen dari jenis', 'Jumlah transaksi']];
    const cnt = (type, cat) => list.filter(t => t.type === type && t.cat === cat).length;
    byCat(list, 'in').forEach(x => aoa.push(['Pemasukan', x.c.name, x.amt, T.inc ? x.amt / T.inc : 0, cnt('in', x.cat)]));
    const outAll = T.spend + T.saved;
    byCat(list, 'out').forEach(x => aoa.push([x.c.saving ? 'Setor Tabungan' : 'Pengeluaran', x.c.name, x.amt, outAll ? x.amt / outAll : 0, cnt('out', x.cat)]));
    pots().forEach(c => {
      const ts = list.filter(t => wdAmt(t) && wdPot(t) === c.id);
      if (ts.length) aoa.push(['Dipakai dari tabungan', c.name, ts.reduce((a, t) => a + wdAmt(t), 0), T.saved ? ts.reduce((a, t) => a + wdAmt(t), 0) / T.saved : 0, ts.length]);
    });
    aoa.push([]);
    NKEYS.forEach(k => aoa.push(['Sifat pengeluaran', NATURE[k].long, T[k], T.spend ? T[k] / T.spend : 0]));
    NKEYS.filter(k => k !== 'primer').forEach(k => {
      const hc = new Map(); list.forEach(t => { if (t.type === 'out' && !isSaving(t) && natureOf(t) === k) hc.set(t.cat, (hc.get(t.cat) || 0) + t.amount); });
      [...hc.entries()].sort((a, b) => b[1] - a[1]).forEach(([c, v]) => aoa.push([NATURE[k].label + ' per kategori', catById('out', c).name, v, T[k] ? v / T[k] : 0]));
    });
    aoa.push([], ['Total pemasukan', '', T.inc], ['Total pengeluaran', '', T.spend], ['  · Primer', '', T.primer], ['  · Nongkrong', '', T.hang], ['  · Belanja & Liburan', '', T.want], ['Total setor tabungan', '', T.saved], ['Total dipakai dari tabungan', '', T.wd], ['Tabungan bersih', '', T.savedNet],
      ['Sisa periode ini (masuk − keluar − setor + dipakai)', '', T.net]);
    if (rangeKey !== 'all' && P.mode !== 'all') { const ob = openingBalance(range[0]); aoa.push(['Saldo awal (sisa periode sebelumnya)', '', ob], ['Saldo akhir', '', ob + T.net]); }
    const ws2 = XLSX.utils.aoa_to_sheet(aoa);
    for (let r = 2; r <= aoa.length; r++) {
      if (ws2['C' + r] && typeof ws2['C' + r].v === 'number') ws2['C' + r].z = NUM;
      if (ws2['D' + r] && typeof ws2['D' + r].v === 'number') ws2['D' + r].z = '0.0%';
    }
    ws2['!cols'] = [{ wch: 30 }, { wch: 24 }, { wch: 15 }, { wch: 16 }, { wch: 16 }];
    XLSX.utils.book_append_sheet(wb, ws2, 'Per Kategori');

    // 3. Bulanan
    const months = [...new Set(list.map(t => t.date.slice(0, 7)))].sort();
    const aoa3 = [['Bulan', 'Saldo awal', 'Pemasukan', 'Pengeluaran', 'Primer', 'Nongkrong', 'Belanja & Liburan', 'Setor tabungan', 'Dipakai dari tabungan', 'Tabungan bersih', 'Sisa bulan ini', 'Saldo akhir', 'Rasio menabung']];
    let run = months.length ? openingBalance(months[0] + '-01') : 0;
    const open0 = run;
    months.forEach(m => {
      const t = totals(list.filter(x => x.date.startsWith(m)));
      aoa3.push([`${BULAN[+m.slice(5) - 1]} ${m.slice(0, 4)}`, run, t.inc, t.spend, t.primer, t.hang, t.want, t.saved, t.wd, t.savedNet, t.net, run + t.net, t.inc ? (t.savedNet + Math.max(0, t.net)) / t.inc : 0]);
      run += t.net;
    });
    if (months.length > 1) aoa3.push(['TOTAL', open0, T.inc, T.spend, T.primer, T.hang, T.want, T.saved, T.wd, T.savedNet, T.net, run, T.inc ? (T.savedNet + Math.max(0, T.net)) / T.inc : 0]);
    const ws3 = XLSX.utils.aoa_to_sheet(aoa3);
    for (let r = 2; r <= aoa3.length; r++) { for (const col of 'BCDEFGHIJKL') if (ws3[col + r]) ws3[col + r].z = NUM; if (ws3['M' + r]) ws3['M' + r].z = '0%'; }
    ws3['!cols'] = [{ wch: 16 }, { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 13 }, { wch: 13 }, { wch: 17 }, { wch: 15 }, { wch: 20 }, { wch: 16 }, { wch: 14 }, { wch: 14 }, { wch: 15 }];
    XLSX.utils.book_append_sheet(wb, ws3, 'Bulanan');

    // 4. Saldo tabungan s/d akhir rentang
    const endD = list.length ? list[list.length - 1].date : today();
    const upto = rangeKey === 'all' ? '9999-12-31' : (range[1] < today() ? range[1] : endD > today() ? endD : today());
    const balX = potBalances(upto);
    const aoa5 = [['Pos tabungan', 'Total disetor', 'Total dipakai', 'Saldo']];
    pots().forEach(c => {
      const dep = S.tx.filter(t => t.date <= upto && isSaving(t) && t.cat === c.id).reduce((a, t) => a + t.amount, 0);
      const used = S.tx.filter(t => t.date <= upto && wdAmt(t) && wdPot(t) === c.id).reduce((a, t) => a + wdAmt(t), 0);
      aoa5.push([c.name, dep, used, balX.get(c.id) || 0]);
    });
    const ws5 = XLSX.utils.aoa_to_sheet(aoa5);
    for (let r = 2; r <= aoa5.length; r++) for (const col of 'BCD') if (ws5[col + r]) ws5[col + r].z = NUM;
    ws5['!cols'] = [{ wch: 20 }, { wch: 15 }, { wch: 15 }, { wch: 15 }];
    XLSX.utils.book_append_sheet(wb, ws5, 'Saldo Tabungan');

    // 5. Anggaran
    const aoa4 = [['Kategori', 'Anggaran / bulan'], ['🎯 Target tabungan', S.targets.save || 0], ['🧾 Target pengeluaran total', S.targets.spend || 0]];
    S.cats.out.forEach(c => { if (S.budgets[c.id]) aoa4.push([c.name, S.budgets[c.id]]); });
    const ws4 = XLSX.utils.aoa_to_sheet(aoa4);
    for (let r = 2; r <= aoa4.length; r++) if (ws4['B' + r]) ws4['B' + r].z = NUM;
    ws4['!cols'] = [{ wch: 24 }, { wch: 16 }];
    XLSX.utils.book_append_sheet(wb, ws4, 'Anggaran');

    const tag = rangeKey === 'all' ? 'semua' : (P.mode === 'month' ? `${P.y}-${pad(P.m + 1)}` : P.mode === 'year' ? String(P.y) : P.mode === 'all' ? 'semua' : `${periodRange()[0]}_sd_${periodRange()[1]}`);
    return { wb, name: `Dompetku_${tag}.xlsx`, count: list.length };
  }
  async function doExport(rangeKey, share) {
    try {
      const { wb, name, count } = buildWorkbook(rangeKey);
      if (!count) return toast('Tidak ada transaksi di rentang ini');
      const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array', cellDates: true });
      const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
      await deliver(new Blob([buf], { type: mime }), name, mime, share);
    } catch (e) { console.error(e); toast('Ekspor gagal: ' + e.message); }
  }
  async function deliver(blob, name, mime, share) {
    if (share) {
      try {
        const file = new File([blob], name, { type: mime });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: name });
          closeSheet('#dlg'); return;
        }
      } catch (e) { if (e.name === 'AbortError') return; }
      toast('Berbagi tidak didukung, file diunduh');
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    closeSheet('#dlg');
    toast(`${name} disimpan ke folder Download`);
  }

  /* ---------- Cadangan ---------- */
  function backup() {
    const blob = new Blob([JSON.stringify({ app: 'dompetku', exported: new Date().toISOString(), data: S })], { type: 'application/json' });
    dialog(`<h3>💾 Cadangkan data</h3><p>${S.tx.length} transaksi akan disimpan sebagai satu file .json. Simpan di Google Drive / kirim ke diri sendiri agar aman.</p>
      <div class="actions"><button class="btn ghost" data-share>Bagikan…</button><button class="btn primary" data-dl>Unduh</button></div>`, b => {
      const name = `Dompetku_cadangan_${today()}.json`;
      $('[data-dl]', b).onclick = () => deliver(blob, name, 'application/json', false);
      $('[data-share]', b).onclick = () => deliver(blob, name, 'application/json', true);
      if (!navigator.canShare) $('[data-share]', b).classList.add('hidden');
    });
  }
  $('#fileIn').addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      const d = j.data || j;
      if (!Array.isArray(d.tx) || !d.cats) throw new Error('format');
      confirmDlg('Pulihkan cadangan?', `File berisi ${d.tx.length} transaksi. Data yang ada sekarang (${S.tx.length} transaksi) akan diganti.`, 'Pulihkan', () => {
        S = Object.assign(freshState(), d); save(); render(); toast('Data berhasil dipulihkan');
      });
    } catch (err) { toast('File cadangan tidak valid'); }
  });

  /* ---------- Data contoh ---------- */
  function demo() {
    const rnd = (a, b) => Math.round((a + Math.random() * (b - a)) / 500) * 500;
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const hangSrc = /Kopi Kenangan|Janji Jiwa|Martabak|Bioskop|Konser|Cafe|Kafe|Sushi|Bar/;
    const add = (type, cat, amount, date, source, method) => S.tx.push(Object.assign({ id: uid(), created: Date.now() + S.tx.length, type, cat, amount, date, source, method, note: '' },
      type === 'out' && !catById('out', cat).saving ? { nature: ['fashion', 'tiket', 'liburan'].includes(cat) ? 'want' : cat === 'hiburan' || hangSrc.test(source) || (cat === 'ojol' && Math.random() > .5) ? 'hang' : 'primer' } : {}));
    for (let k = 5; k >= 0; k--) {
      const base = new Date(now.getFullYear(), now.getMonth() - k, 1);
      const y = base.getFullYear(), m = base.getMonth();
      const last = k === 0 ? now.getDate() : new Date(y, m + 1, 0).getDate();
      const d = n => ymd(new Date(y, m, Math.min(n, last)));
      add('in', 'gaji', 8500000, d(1), 'PT Maju Jaya', 'Rekening Bank');
      if (Math.random() > .4) add('in', 'freelance', rnd(1000000, 3500000), d(8 + Math.floor(Math.random() * 15)), pick(['Klien Desain', 'Proyek Web', 'Konsultasi']), 'Rekening Bank');
      if (m % 3 === 2) add('in', 'dividen', rnd(250000, 900000), d(20), 'Saham BBCA', 'Rekening Bank');
      add('out', 'kos', 2000000, d(2), 'Kos Melati', 'Rekening Bank');
      add('out', 'tabungan', 1500000, d(2), 'Rekening tabungan', 'Rekening Bank');
      add('out', 'investasi', 1000000, d(3), 'Reksa dana', 'E-Wallet');
      add('out', 'pulsa', 150000, d(5), 'Paket data', 'E-Wallet');
      add('out', 'tagihan', rnd(250000, 400000), d(6), 'Token listrik', 'E-Wallet');
      for (let day = 1; day <= last; day++) {
        add('out', 'makan', rnd(15000, 45000), d(day), pick(['Warteg Bahari', 'Nasi Padang', 'Bakso Pak Kumis', 'Kantin kantor']), pick(['Tunai', 'QRIS']));
        if (Math.random() > .5) add('out', 'minum', rnd(8000, 35000), d(day), pick(['Kopi Kenangan', 'Es teh', 'Janji Jiwa']), 'QRIS');
        if (Math.random() > .7) add('out', 'jajan', rnd(5000, 30000), d(day), pick(['Indomaret', 'Martabak', 'Gorengan']), 'Tunai');
        if (Math.random() > .55) add('out', 'transport', rnd(4000, 14000), d(day), pick(['KRL', 'TransJakarta', 'MRT']), 'E-Wallet');
        if (Math.random() > .85) add('out', 'ojol', rnd(12000, 35000), d(day), 'Gojek', 'E-Wallet');
      }
      add('out', 'bensin', rnd(80000, 150000), d(10), 'SPBU', 'Tunai');
      if (Math.random() > .5) add('out', 'liburan', rnd(400000, 1500000), d(23), pick(['Pulau Seribu', 'Bandung', 'Bogor staycation']), 'Kartu Kredit');
      add('out', 'danalibur', 500000, d(3), 'Sinking fund liburan', 'Rekening Bank');
      add('out', 'ortu', 1000000, d(1), 'Transfer Ibu', 'Rekening Bank');
      if (Math.random() > .5) add('out', 'saudara', rnd(200000, 500000), d(10), 'Uang saku adik', 'E-Wallet');
      if (m % 2 === 1) add('out', 'kursus', rnd(150000, 600000), d(9), pick(['Kelas online Udemy', 'Les bahasa Inggris', 'Workshop desain']), 'Kartu Kredit');
      for (const dd of [6, 13, 20, 27]) if (dd <= last && Math.random() > .3) add('out', 'makan', rnd(80000, 220000), d(dd), pick(['Kafe Senja', 'Sushi bareng teman', 'Cafe Kopi Tuku']), 'QRIS');
      if (m % 2 === 0) add('out', 'servis', rnd(150000, 450000), d(14), 'Bengkel AHASS', 'Tunai');
      add('out', 'belanja', rnd(300000, 600000), d(12), 'Superindo', 'Kartu Kredit');
      add('out', 'hiburan', rnd(54000, 200000), d(16), pick(['Netflix', 'Bioskop', 'Spotify']), 'Kartu Kredit');
      if (Math.random() > .6) add('out', 'tiket', rnd(150000, 900000), d(18), pick(['Tiket kereta', 'Tiket pesawat', 'Konser']), 'E-Wallet');
      if (Math.random() > .5) add('out', 'fashion', rnd(100000, 400000), d(25), 'Shopee', 'E-Wallet');
    }
    const dd = ymd(new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - 1)));
    S.tx.push({ id: uid(), created: Date.now() + 9999, type: 'out', cat: 'servis', amount: 350000, date: dd, source: 'Ganti ban motor', method: 'Tunai', note: '', fromSav: 'tabungan' });
    S.tx.push({ id: uid(), created: Date.now() + 10000, type: 'wd', cat: 'tabungan', amount: 200000, date: today(), source: 'Biaya hidup akhir bulan', method: '', note: '' });
    if (!S.targets.save && !S.targets.spend) S.targets = { save: 2500000, spend: 5000000 };
    if (!Object.keys(S.budgets).length) Object.assign(S.budgets, { makan: 1000000, minum: 400000, jajan: 250000, transport: 250000, hiburan: 200000 });
    save(); go('home'); toast('Data contoh ditambahkan');
  }

  /* ---------- Binding per tampilan ---------- */
  function bindView() {
    const v = $('#view');
    $$('.tx', v).forEach(el => el.onclick = () => { const t = S.tx.find(x => x.id === el.dataset.id); if (t && t.type === 'init') initDialog(); else openTx(t); });
    $$('[data-go]', v).forEach(el => el.onclick = () => { histFilter = { type: el.dataset.type || 'all', cat: null, q: '' }; go(el.dataset.go); });
    $$('.rank li[data-cat]', v).forEach(el => el.onclick = () => { histFilter = { type: el.dataset.type, cat: el.dataset.cat, q: '' }; go('history'); });
    if (view === 'home') {
      $$('[data-gocat]', v).forEach(el => el.onclick = () => { histFilter = { type: 'out', cat: el.dataset.gocat, q: '' }; go('history'); });
      $$('[data-catat]', v).forEach(el => el.onclick = () => openTx(null, 'out', el.dataset.catat));
      $$('[data-nospend]', v).forEach(el => el.onclick = () => { if (!S.noSpend.includes(el.dataset.nospend)) S.noSpend.push(el.dataset.nospend); S.noSpend = S.noSpend.filter(d => d >= addDays(today(), -60)); save(); render(); toast('Ditandai: tidak ada pengeluaran'); });
      $$('[data-tg]', v).forEach(el => el.onclick = () => editTarget(el.dataset.tg));
      $$('[data-nat]', v).forEach(el => el.onclick = () => { histFilter = { type: el.dataset.nat, cat: null, q: '' }; go('history'); });
      const wb = $('#wdBtn'); if (wb) wb.onclick = () => openTx(null, 'wd');
      $$('[data-pot]', v).forEach(el => el.onclick = () => { histFilter = { type: 'sav', cat: el.dataset.pot, q: '' }; go('history'); });
      drawHomeCharts(); const mc = $('#moreCats'); if (mc) mc.onclick = () => { showAllCats = !showAllCats; render(); }; }
    if (view === 'history') {
      const q = $('#hq');
      q.oninput = () => { histFilter.q = q.value; const pos = q.selectionStart; render(); const n = $('#hq'); n.focus(); n.setSelectionRange(pos, pos); };
      $$('[data-ft]', v).forEach(b => b.onclick = () => { histFilter.type = b.dataset.ft; histFilter.cat = null; render(); });
      const cc = $('[data-clearcat]', v); if (cc) cc.onclick = () => { histFilter.cat = null; render(); };
    }
    if (view === 'budget') $$('[data-bcat]', v).forEach(el => el.onclick = () => editBudget(el.dataset.bcat));
    if (view === 'more') $$('[data-act]', v).forEach(el => el.onclick = () => {
      const a = el.dataset.act;
      if (a === 'excel') exportDialog();
      else if (a === 'backup') backup();
      else if (a === 'restore') $('#fileIn').click();
      else if (a === 'cat-out') editCats('out');
      else if (a === 'cat-in') editCats('in');
      else if (a === 'methods') editMethods();
      else if (a === 'reminder') reminderDialog();
      else if (a === 'theme') themeDialog();
      else if (a === 'init') initDialog();
      else if (a === 'demo') confirmDlg('Isi data contoh?', 'Menambahkan ±6 bulan transaksi fiktif untuk mencoba. Bisa dihapus lewat "Hapus semua data".', 'Isi contoh', demo);
      else if (a === 'wipe') confirmDlg('Hapus semua data?', `Semua ${S.tx.length} transaksi, anggaran, dan kategori kustom akan dihapus permanen. Sebaiknya cadangkan dulu.`, 'Hapus semua', () => { const keepUi = S.ui; S = freshState(); S.ui = keepUi; save(); go('home'); toast('Semua data dihapus'); });
    });
  }

  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => view === 'home' && drawHomeCharts(), 150); });

  /* ---------- Status jaringan & offline ---------- */
  function net() {
    const on = navigator.onLine;
    $('#net').classList.toggle('off', !on);
    $('#netText').textContent = on ? 'Online' : 'Offline';
  }
  addEventListener('online', net); addEventListener('offline', net);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').then(() => { if (S.reminder.on && 'Notification' in window && Notification.permission === 'granted') registerPeriodic(); }).catch(() => { });
    navigator.serviceWorker.addEventListener('message', e => {
      const d = e.data || {};
      if (d.type === 'nospend' && d.date) { if (!S.noSpend.includes(d.date)) S.noSpend.push(d.date); save(); render(); }
      if (d.type === 'catat') openTx(null, 'out', d.date);
    });
  }
  // Dibuka dari notifikasi: index.html#catat
  function handleHash() {
    if (location.hash === '#catat') { history.replaceState(history.state, '', location.pathname); setTimeout(() => openTx(null, 'out', reminderTarget()), 150); }
  }
  addEventListener('hashchange', handleHash);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (view === 'home') render(); scheduleReminder(); } });
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });

  // Tombol kembali Android: tutup lembar yang terbuka dulu
  const startHash = location.hash;
  history.replaceState({ root: true }, '', location.pathname + location.search);
  history.pushState({}, '');
  addEventListener('popstate', () => {
    const open = $$('.sheet-bg.show');
    if (open.length) { open.forEach(o => o.classList.remove('show')); history.pushState({}, ''); }
    else if (view !== 'home') { go('home'); history.pushState({}, ''); }
  });

  idbGet('pendingNoSpend').then(q => { if (q && q.length) { q.forEach(d => { if (!S.noSpend.includes(d)) S.noSpend.push(d); }); idbPut('pendingNoSpend', []); save(); render(); } });
  load(); applyTheme(); net(); render(); syncReminder(); loadBg();
  if (!S.onboarded) { if (S.tx.length) { S.onboarded = true; save(); } else onboarding(); }
  splash();
  // Ganti tema musiman otomatis saat tanggal berganti (aplikasi dibiarkan terbuka)
  let lastDay = today(); setInterval(() => { if (today() !== lastDay) { lastDay = today(); applyTheme(); render(); } }, 60000);
  if (startHash === '#catat') setTimeout(() => openTx(null, 'out', reminderTarget()), 150);
  if (!storageOk) toast('Penyimpanan lokal tidak tersedia — data hanya sementara');
})();
