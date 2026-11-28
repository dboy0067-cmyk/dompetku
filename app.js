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
      ['tabungan', '🐰', 'Tabungan', 1], ['investasi', '📊', 'Investasi', 1], ['darurat', '🛟', 'Dana Darurat', 1], ['danalibur', '🧳', 'Dana Liburan & Belanja', 1], ['admin', '🧾', 'Biaya Admin & Transfer'], ['lain-out', '📦', 'Lainnya']
    ]
  };
  /* ---------- Tema ---------- */
  const UI_DEFAULT = { theme: 'hutan', custom: '#0f5c4e', mode: 'auto', hero: 'gradient', name: '', saveIcon: '🐰', seasonal: true, anim: true, bg: false, bgDim: 'mid', splash: true, style: 'aurora', chartType: 'list' };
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
    const aur = ui.style !== 'klasik';
    const dark = aur || ui.mode === 'dark' || (ui.mode === 'auto' && mq.matches);
    const root = document.documentElement;
    root.classList.toggle('aurora', aur);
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
  const capName = n => String(n || '').trim().replace(/\s+/g, ' ').replace(/(^|\s)(\S)/g, (m, a, b2) => a + b2.toLocaleUpperCase('id-ID'));
  const SI = () => (S.ui && S.ui.saveIcon) || '🐰';
  const timeGreet = () => { const h = new Date().getHours(); return h < 4 ? 'Selamat malam' : h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'; };
  function heroHello() {
    const sk = typeof streak === 'function' && S.tx.length ? streak() : 0, v = vibe(), se = curSeason();
    const hh = new Date(); const jam = `${pad(hh.getHours())}.${pad(hh.getMinutes())}`;
    return `<div class="hello"><div class="hi">Hai, <b>${S.ui.name ? esc(S.ui.name) : 'Kamu'}</b> <i class="wv">✌️</i></div>
      <div class="hchips">
        <button class="vchip" data-info="${esc(`${v.chip} — sapaan sesuai jam sekarang (${jam}). ${tagline()}`)}">${v.chip}</button>
        ${sk >= 2 ? `<button class="vchip" data-info="${esc(`🔥 Streak ${sk} hari: kamu mencatat pengeluaran ${sk} hari berturut-turut. Pertahankan!`)}">🔥 ${sk} hari</button>` : ''}
        ${S.ui.seasonal ? `<button class="vchip" data-info="${esc(`${se.e} Tema ${se.name} sedang aktif. ${se.tip}`)}">${se.e} ${esc(se.name)}</button>` : ''}
      </div></div>`;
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
  // Sapaan & vibe ala Gen Z — berubah sesuai jam, kondisi keuangan, dan musim
  function vibe() {
    const h = new Date().getHours();
    return h < 4 ? { chip: '🌙 Night owl mode', hi: 'Masih melek,' } : h < 11 ? { chip: '☀️ GM bestie', hi: 'Pagi,' } : h < 15 ? { chip: '🌤️ Lunch break era', hi: 'Siang,' } : h < 18 ? { chip: '🌇 Golden hour', hi: 'Sore,' } : h < 22 ? { chip: '🌆 After hours', hi: 'Malam,' } : { chip: '🌙 Night owl mode', hi: 'Belum tidur,' };
  }
  function streak() {
    let n = 0, d = today();
    if (!recorded(d)) d = addD(d, -1);
    while (recorded(d) && n < 999) { n++; d = addD(d, -1); }
    return n;
  }
  // Level api streak (terinspirasi api streak TikTok: warna berubah di hari-hari tertentu, abu-abu saat hampir padam)
  const FLAMES = [
    { min: 3, lv: 1, name: 'Api Oranye', tag: 'Baru nyala', cls: 'f1' },
    { min: 7, lv: 2, name: 'Api Merah', tag: 'Seminggu', cls: 'f2' },
    { min: 30, lv: 3, name: 'Api Pink', tag: 'Sebulan', cls: 'f3' },
    { min: 60, lv: 4, name: 'Api Biru', tag: '2 bulan', cls: 'f4' },
    { min: 90, lv: 5, name: 'Api Ungu', tag: '3 bulan', cls: 'f5' },
    { min: 200, lv: 6, name: 'Api Pelangi', tag: 'Hampir setahun', cls: 'f6' },
    { min: 365, lv: 7, name: 'Api Emas', tag: 'Setahun · Legend', cls: 'f7' }
  ];
  function flameInfo() {
    const n = S.tx.length ? streak() : 0;
    const cur = FLAMES.filter(f => n >= f.min).pop() || null;
    const next = FLAMES.find(f => n < f.min) || null;
    const todayDone = recorded(today());
    return { n, cur, next, todayDone, grey: !!cur && !todayDone };
  }
  const flameHTML = (fi, big) => fi.cur ? `<span class="flame ${fi.grey ? 'fg' : fi.cur.cls}${big ? ' big' : ''}">🔥</span>` : `<span class="flame f0${big ? ' big' : ''}">✍️</span>`;
  function streakDialog() {
    const fi = flameInfo();
    const prog = fi.next ? Math.min(100, (fi.n - (fi.cur ? fi.cur.min : 0)) / (fi.next.min - (fi.cur ? fi.cur.min : 0)) * 100) : 100;
    dialog(`<div class="sk-head">${flameHTML(fi, true)}<div class="sk-n num">${fi.n}<small> hari</small></div>
      <div class="sk-lv">${fi.cur ? `Level ${fi.cur.lv} · ${fi.cur.name} <span>(${fi.cur.tag})</span>` : 'Belum ada streak'}</div>
      <p>${fi.grey ? '⚠️ Apimu abu-abu: hari ini belum ada catatan. Catat sebelum tengah malam biar nggak padam!' : fi.cur ? 'Kamu mencatat pengeluaran setiap hari tanpa putus. Keep it up! 🔥' : 'Catat pengeluaran 3 hari berturut-turut buat nyalain api pertamamu.'}</p>
      ${fi.next ? `<div class="sk-bar"><i style="width:${prog}%"></i></div><small class="sk-next">${fi.next.min - fi.n} hari lagi menuju <b>${fi.next.name}</b> (${fi.next.min} hari)</small>` : '<small class="sk-next">Level maksimal tercapai 👑</small>'}</div>
      <ul class="sk-list">${FLAMES.map(f => `<li class="${fi.n >= f.min ? 'got' : ''}"><span class="flame ${f.cls}">🔥</span><b>${f.name}</b><small>${f.min} hari · ${f.tag}</small><i>${fi.n >= f.min ? '✓' : '🔒'}</i></li>`).join('')}
        <li class="${fi.grey ? 'got' : ''}"><span class="flame fg">🔥</span><b>Api Abu-abu</b><small>Hari ini belum nyatat · hampir padam</small><i>⚠️</i></li></ul>
      <div class="actions">${fi.grey || !fi.todayDone ? '<button class="btn primary" data-catat>Catat sekarang</button>' : ''}<button class="btn ghost" data-x>Tutup</button></div>`, b => {
      $('[data-x]', b).onclick = () => closeSheet('#dlg');
      const c2 = $('[data-catat]', b); if (c2) c2.onclick = () => { closeSheet('#dlg'); openTx(null, 'out'); };
    });
  }
  // Tap sekali ikon api: apresiasi (Gen Z suka divalidasi ✨)
  function appreciate() {
    const fi = flameInfo(), total = S.tx.filter(t => t.type !== 'init').length;
    const active = new Set(S.tx.filter(t => t.type === 'out' || t.type === 'wd').map(t => t.date).concat(S.noSpend)).size;
    const praise = ['Konsistensimu bikin iri 🔥', 'Kamu keren banget, serius 🫶', 'Main character energy ✨', 'Disiplin level dewa 🙌', 'Future you pasti bangga 🥹', 'Kamu bukti kebiasaan baik bisa dibangun 💪', 'Slay! Keuanganmu makin rapi 💅', 'Proud of you, bestie 🌟'];
    const head = fi.grey ? `Apimu masih ${fi.n} hari! 🔥` : `Hore! 🎉 ${fi.n} hari berturut-turut`;
    const body = fi.grey ? 'Hari ini belum ada catatan. Catat sekarang biar apinya nggak padam ya!' : `Kamu sudah mencatat keuanganmu ${fi.n} hari tanpa putus. ${praise[Math.floor(Math.random() * praise.length)]}`;
    document.querySelectorAll('.appr').forEach(x => x.remove());
    const el = document.createElement('div'); el.className = 'appr';
    el.innerHTML = `<div class="ap-card">${flameHTML(fi, true)}<b>${esc(head)}</b><p>${esc(body)}</p>
      <div class="ap-stats"><span><b class="num">${total}</b>catatan</span><span><b class="num">${active}</b>hari aktif</span><span><b>${fi.cur ? esc(fi.cur.name) : '—'}</b>level ${fi.cur ? fi.cur.lv : 0}</span></div>
      ${fi.grey ? '<button class="mini primary" data-apcatat>Catat sekarang</button>' : ''}
      <small>Tahan lama ikon api untuk lihat semua level 🔥</small></div>${fi.grey ? '' : '<i></i>'.repeat(18)}`;
    document.body.appendChild(el);
    const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 300); };
    el.onclick = e => { if (e.target.closest('[data-apcatat]')) { close(); openTx(null, 'out'); return; } close(); };
    setTimeout(close, 4200);
  }
  // Rayakan saat naik level api
  function checkFlameLevelUp() {
    const fi = flameInfo(); const lv = fi.cur ? fi.cur.lv : 0;
    const prev = S.flameLv || 0;
    if (lv > prev && fi.todayDone) {
      S.flameLv = lv; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
      if (lv >= 1) {
        const el = document.createElement('div'); el.className = 'lvup';
        el.innerHTML = `<div class="lv-in">${flameHTML(fi, true)}<small>Level up!</small><h2>${fi.cur.name}</h2><p>${fi.n} hari nyatat tanpa putus · ${fi.cur.tag}</p></div>${'<i></i>'.repeat(24)}`;
        document.body.appendChild(el); el.onclick = () => el.remove(); setTimeout(() => el.remove(), 3200);
      }
    } else if (lv < prev) { S.flameLv = lv; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  }
  function tagline() {
    const pi = paceInfo(), T = pi.T, top = pi.items[0];
    const pool = [];
    if (top && top.L === 3) pool.push('Budget udah jebol 🫠 rem dulu ya, bestie');
    else if (top && top.L >= 2) pool.push(`Budget tinggal dikit 😬 ${pi.left} hari lagi, kita bisa!`);
    if (S.targets.save && T.savedNet >= S.targets.save) pool.push('Target nabung tembus. Slay 💅');
    const t = today(); if (S.tx.length && !recorded(addD(t, -1)) && addD(t, -1) >= firstDate()) pool.push('Kemarin lupa nyatat ya? Spill dong 📝');
    if (streak() >= 3) pool.push(`${streak()} hari nyatat terus. Konsisten parah 🔥`);
    if (!pool.length) pool.push('Dompet aman, mental tenang ✨', 'No cap, nyatat itu self-care 🫶', 'Cuan dijaga, jajan dikontrol 😌', 'Pelan-pelan, yang penting kecatat ✍️', 'Kamu lagi on track, keep going 🚀', 'Checkout boleh, asal masuk budget 🛒');
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function splash() {
    if (!S.ui.splash || !S.onboarded) return;
    try { if (sessionStorage.getItem('dk-splash')) return; sessionStorage.setItem('dk-splash', '1'); } catch (e) { }
    const se = curSeason(), v = vibe(), name = S.ui.name || 'Kamu';
    const [ra, rb] = [ymd(new Date(now.getFullYear(), now.getMonth(), 1)), ymd(new Date(now.getFullYear(), now.getMonth() + 1, 0))];
    const bal = openingBalance(ra) + totals(txIn([ra, rb])).net, sk = streak();
    const letters = [...name].map((c, i) => `<span style="animation-delay:${.25 + i * .05}s">${c === ' ' ? '&nbsp;' : esc(c)}</span>`).join('');
    const el = document.createElement('div'); el.className = 'splash2';
    el.innerHTML = `<div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div><div class="grain"></div>
      <div class="sp2">
        <div class="sp-chip">${v.chip}</div>
        <div class="sp-hey">${v.hi}</div>
        <h1 class="sp-name">${letters}<i class="wave">${S.ui.seasonal ? se.e : '✌️'}</i></h1>
        <p class="sp-line">${esc(tagline())}</p>
        <div class="sp-stats">
          <div><small>${esc((S.ui.balLabel || BAL_LABELS[0]).replace(/^\S+\s/, ''))}</small><b class="num">${fmtShort(bal).replace('−', '-')}</b></div>
          <div><small>Streak mencatat</small><b>${(() => { const fi = flameInfo(); return fi.cur ? `${flameHTML(fi)} ${sk} hari` : '✍️ Mulai hari ini'; })()}</b></div>
        </div>
        ${S.ui.seasonal ? `<div class="sp-season"><span>${se.e}</span><div><b>Tema ${esc(se.name)}</b><br>${esc(se.tip)}</div></div>` : ''}
      </div>
      <div class="sp-foot"><span>Tap buat masuk →</span><div class="sp-bar"><i></i></div></div>`;
    document.body.appendChild(el);
    const close = () => { if (el.classList.contains('out')) return; el.classList.add('out'); setTimeout(() => el.remove(), 500); };
    el.onclick = close; setTimeout(close, 3400);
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
      if (step === 0) st.name = capName($('#obName', el).value);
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
      toast(`Siap, ${st.name || 'Kamu'}! Ketuk + untuk mencatat transaksi pertama.`);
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
        <label class="lbl">Gaya tampilan</label>
        <div class="seg" id="uiStyle"><button type="button" data-st="aurora" class="${U.style !== 'klasik' ? 'on' : ''}">🌌 Aurora</button><button type="button" data-st="klasik" class="${U.style === 'klasik' ? 'on' : ''}">🤍 Klasik</button></div>
        <label class="lbl">🗓️ Tema musiman</label>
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
        <label class="lbl">Sebutan saldo di Beranda</label>
        <div class="chips" id="uiBal">${BAL_LABELS.map(l => `<button type="button" class="chip ${(U.balLabel || BAL_LABELS[0]) === l ? 'on' : ''}" data-bl="${esc(l)}">${l}</button>`).join('')}</div>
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
        $$('#uiStyle [data-st]', b).forEach(x => x.onclick = () => { U.style = x.dataset.st; live(); draw(); });
        $$('#uiSeason [data-s]', b).forEach(x => x.onclick = () => { U.seasonal = x.dataset.s === '1'; live(); draw(); });
        $$('#uiAnim [data-a]', b).forEach(x => x.onclick = () => { U.anim = x.dataset.a === '1'; $$('#uiAnim [data-a]', b).forEach(y => y.classList.toggle('on', y === x)); });
        $$('#uiBal [data-bl]', b).forEach(x => x.onclick = () => { U.balLabel = x.dataset.bl; $$('#uiBal [data-bl]', b).forEach(y => y.classList.toggle('on', y === x)); });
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
          U.name = capName($('#uiName', b).value);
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
  // Dompet & e-wallet bawaan (saldo tiap dompet dihitung dari transaksi)
  const WALLET_DEF = [['cash', '💵', 'Cash'], ['bank', '🏦', 'Bank'], ['gopay', '🟢', 'GoPay'], ['ovo', '🟣', 'OVO'], ['dana', '🔵', 'DANA'], ['spay', '🟠', 'ShopeePay']];
  const WALLET_ICONS = ['💵', '🏦', '💳', '🟢', '🟣', '🔵', '🟠', '🔴', '🟡', '📱', '👛', '🪙', '💰', '🏧'];
  const defWallets = () => WALLET_DEF.map(([id, icon, name]) => ({ id, icon, name }));

  function freshState() {
    const cats = {};
    for (const t of ['in', 'out']) cats[t] = DEFAULT_CATS[t].map(([id, icon, name, saving]) => ({ id, icon, name, saving: !!saving }));
    cats.out.forEach(c => { const n = DEFAULT_NATURE[c.id]; if (n) c.nature = n; });
    return { v: 1, migr: 4, ui: Object.assign({}, UI_DEFAULT), tx: [], cats, budgets: {}, methods: METHODS.slice(), wallets: defWallets(), debts: [], chal: [], badges: {}, flags: {}, targets: { save: 0, spend: 0 }, reminder: { on: false, time: '20:00', mode: 'today' }, noSpend: [] };
  }

  let S = freshState();
  let storageOk = true;
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      hadLocal = !!raw;
      if (raw) {
        const d = JSON.parse(raw);
        S = Object.assign(freshState(), d);
        if (!Array.isArray(S.tx)) S.tx = [];
        if (!S.targets) S.targets = { save: 0, spend: 0 };
        S.ui = Object.assign({}, UI_DEFAULT, d.ui || {}); S.ui.name = capName(S.ui.name);
        if (!S.reminder) S.reminder = { on: false, time: '20:00', mode: 'today' };
        if (!Array.isArray(S.noSpend)) S.noSpend = [];
        S.migr = d.migr || 0;
        migrate();
      }
    } catch (e) { storageOk = false; hadLocal = false; }
  }
  let hadLocal = false;
  // Tambahkan kategori/pos baru ke data lama tanpa mengubah kustomisasi pengguna
  function migrate() {
    if ((S.migr || 0) < 3) migrateOld();
    if ((S.migr || 0) < 4) migrate4();
  }
  // v4: dompet & e-wallet, utang-piutang, challenge & badge
  function migrate4() {
    if (!Array.isArray(S.wallets) || !S.wallets.length) S.wallets = defWallets();
    const map = { 'Tunai': 'cash', 'Rekening Bank': 'bank', 'Debit': 'bank', 'Transfer': 'bank' }, ICON = { 'Kartu Kredit': '💳', 'E-Wallet': '📱', 'QRIS': '📲' };
    S.tx.forEach(t => {
      if (t.wallet || t.fromSav) return;
      let id = map[t.method];
      if (!id && t.method) {
        let w = S.wallets.find(x => x.name.toLowerCase() === t.method.toLowerCase());
        if (!w) { w = { id: 'w' + Math.random().toString(36).slice(2, 8), icon: ICON[t.method] || '👛', name: t.method }; S.wallets.push(w); }
        id = w.id;
      }
      t.wallet = id || 'cash';
    });
    ['debts', 'chal'].forEach(k => { if (!Array.isArray(S[k])) S[k] = []; });
    ['badges', 'flags'].forEach(k => { if (!S[k] || typeof S[k] !== 'object') S[k] = {}; });
    const out = S.cats.out;
    if (!out.some(c => c.id === 'admin')) { const i = out.findIndex(c => c.id === 'lain-out'); out.splice(i < 0 ? out.length : i, 0, { id: 'admin', icon: '🧾', name: 'Biaya Admin & Transfer', saving: false }); }
    S.migr = 4; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
  }
  function migrateOld() {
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
    syncReminder(); mirrorSoon();
  }
  // Salinan kedua di IndexedDB + snapshot harian (7 hari terakhir) — jaring pengaman kalau localStorage hilang/rusak
  let mirT = null;
  function mirrorSoon() { clearTimeout(mirT); mirT = setTimeout(mirrorNow, 800); }
  async function mirrorNow() {
    if (!S.tx.length && !S.onboarded) return;
    const snap = JSON.stringify(S);
    await idbPut('mirror', snap);
    const snaps = (await idbGet('snaps')) || {}; snaps[today()] = snap;
    Object.keys(snaps).sort().slice(0, -7).forEach(k => delete snaps[k]);
    await idbPut('snaps', snaps);
  }
  async function autoRecover(hadLocal) {
    if (hadLocal && S.tx.length) return;
    let raw = await idbGet('mirror');
    if (!raw) { const sn = (await idbGet('snaps')) || {}; const k = Object.keys(sn).sort().pop(); raw = k && sn[k]; }
    if (!raw) return;
    try {
      const d = JSON.parse(raw); if (!d.tx || !d.tx.length) return;
      localStorage.setItem(KEY, raw); load(); applyTheme(); render(); syncReminder();
      $$('.onb').forEach(x => x.remove());
      toast(`🛡️ Data dipulihkan otomatis (${d.tx.length} transaksi)`, 4000);
    } catch (e) { }
  }
  const catById = (type, id) => {
    if (type === 'tf') return { id, icon: '⇄', name: 'Pindah saldo' };
    if (type === 'debt') return { id, icon: '🤝', name: 'Utang-piutang' };
    if (type === 'adj') return { id, icon: '🎚️', name: 'Koreksi saldo' };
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
    let inc = 0, spend = 0, saved = 0, wd = 0, primer = 0, hang = 0, want = 0, init = 0, debt = 0, adj = 0;
    for (const t of list) {
      if (t.type === 'init') { if (t.cat === 'cash') init += t.amount; continue; }
      if (t.type === 'tf') continue;
      if (t.type === 'debt') { if (!t.noFlow) debt += t.dir * t.amount; continue; }
      if (t.type === 'adj') { adj += t.dir * t.amount; continue; }
      if (t.type === 'in') inc += t.amount;
      else if (t.type === 'wd') wd += t.amount;
      else if (isSaving(t)) saved += t.amount;
      else { spend += t.amount; if (t.fromSav) wd += t.amount; const n = natureOf(t); if (n === 'hang') hang += t.amount; else if (n === 'want') want += t.amount; else primer += t.amount; }
    }
    // net = sisa uang: pemasukan − pengeluaran − setoran tabungan + dana tabungan yang dipakai
    // debt = uang pinjaman yang masuk/keluar dompet, adj = koreksi saldo (bukan pemasukan/pengeluaran)
    return { inc, spend, saved, wd, primer, hang, want, init, debt, adj, savedNet: saved - wd, net: inc - spend - saved + wd + init + debt + adj };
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
  function toast(msg, ms) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), ms || 2400);
  }
  const openSheet = id => $(id).classList.add('show');
  const closeSheet = id => $(id).classList.remove('show');
  $$('.sheet-bg').forEach(bg => bg.addEventListener('click', e => { if (e.target === bg) bg.classList.remove('show'); }));

  function dialog(html, onMount) {
    $('#toast').classList.remove('show');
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

  // Semua chip/angka ringkas punya penjelasan saat diketuk
  document.addEventListener('click', e => { const el = e.target.closest('[data-info]'); if (el) { e.stopPropagation(); toast(el.dataset.info, 4200); } }, true);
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
    checkProgress();
    if (view === 'home') v.innerHTML = renderHome();
    else if (view === 'debt') v.innerHTML = renderDebt();
    else if (view === 'chal') v.innerHTML = renderChal();
    else if (view === 'history') v.innerHTML = renderHistory();
    else if (view === 'stats') v.innerHTML = renderStats();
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
    return `<div class="card nudge"><div class="nt">📝 ${isY ? `Kemarin (${fmtDay(target)}) belum ada catatan` : 'Hari ini belum ada catatan'}</div>
      <button class="mini ghost" data-nospend="${target}">Nggak ada</button><button class="mini primary" data-catat="${target}">Catat</button></div>`;
  }

  // Data ringkasan periode yang sedang dilihat — dipakai Beranda, Statistik, Recap, Roast
  function calc() {
    const range = periodRange(), list = txIn(range), T = totals(list);
    const pp = prevPeriod(), PT = pp ? totals(txIn(periodRange(pp))) : null;
    const opening = P.mode === 'all' ? 0 : openingBalance(range[0]);
    const bal = potBalances(range[1]);
    const cats = byCat(list, 'out', false), spendCats = byCat(list, 'out', true);
    const [a, b] = range;
    let days = 1;
    if (P.mode !== 'all') { const end = b < today() ? b : today(); days = end < a ? daysBetween(a, b) : daysBetween(a, end); }
    else if (list.length) { const ds = list.map(t => t.date).sort(); days = Math.max(1, daysBetween(ds[0], ds[ds.length - 1])); }
    const outs = list.filter(t => t.type === 'out' && !isSaving(t));
    const sumCat = ids => list.filter(t => t.type === 'out' && ids.includes(t.cat)).reduce((x, t) => x + t.amount, 0);
    // "Aman dipakai per hari" (safe-to-spend) untuk periode yang sedang berjalan
    let safe = null;
    if (P.mode !== 'all' && today() >= a && today() <= b) {
      const left = daysBetween(today(), b);
      const tgt = (S.targets.spend || 0) * targetMult();
      const pool = tgt ? tgt - T.spend : opening + T.net;
      safe = { per: Math.max(0, pool) / left, left, pool, byTarget: !!tgt };
    }
    return { range, list, T, PT, opening, bal, balTot: [...bal.values()].reduce((x, y) => x + y, 0), cats, spendCats, days, outs,
      biggest: outs.slice().sort((x, y) => y.amount - x.amount)[0], incCats: byCat(list, 'in'),
      savRate: T.inc > 0 ? pct(T.savedNet + Math.max(0, T.net), T.inc) : null, fam: sumCat(['ortu', 'saudara']), dev: sumCat(['kursus', 'didik']), safe };
  }
  function ring(p, cls) {
    const r = 26, c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, p));
    return `<svg class="ring ${cls || ''}" viewBox="0 0 64 64"><circle cx="32" cy="32" r="${r}" class="rt"/><circle cx="32" cy="32" r="${r}" class="rv" stroke-dasharray="${(c * v).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 32 32)"/></svg>`;
  }
  function ringCard(kind, actual) {
    const target = (S.targets[kind] || 0) * targetMult();
    const name = kind === 'save' ? '🎯 Target nabung' : '🧾 Budget keluar';
    if (!target) return `<button class="card rc empty" data-tg="${kind}"><div class="rcw">${ring(0)}<span>+</span></div><div><small>${name}</small><b>Set target</b></div></button>`;
    const r = actual / target, p = Math.round(r * 100);
    const cls = kind === 'save' ? (r >= 1 ? 'done' : '') : (r > 1 ? 'over' : r >= .8 ? 'warn' : '');
    return `<button class="card rc ${cls}" data-tg="${kind}"><div class="rcw">${ring(r, cls)}<span class="num">${p}%</span></div>
      <div><small>${name}</small><b class="num">${fmtShort(actual)}</b><em class="num">dari ${fmtShort(target)}</em></div></button>`;
  }
  function heroIcons() {
    const sk = S.tx.length ? streak() : 0, v = vibe(), se = curSeason();
    const hh = new Date(), jam = `${pad(hh.getHours())}.${pad(hh.getMinutes())}`;
    return `<div class="h3-icons">
      <button class="ib" aria-label="Suasana jam" data-info="${esc(`${v.chip} · sapaan sesuai jam sekarang (${jam}). ${tagline()}`)}">${v.chip.split(' ')[0]}</button>
      ${(() => { const fi = flameInfo(); return fi.cur ? `<button class="ib fire ${fi.grey ? 'gr' : fi.cur.cls}" aria-label="Streak" id="streakBtn">${flameHTML(fi)}<i class="num">${fi.n > 999 ? '999+' : fi.n}</i></button>` : ''; })()}
      ${S.ui.seasonal ? `<button class="ib" aria-label="Tema musim" data-info="${esc(`${se.e} Tema ${se.name} sedang aktif. ${se.tip}`)}">${se.e}</button>` : ''}
    </div>`;
  }
  // Label saldo: periode berjalan = saldo real-time (istilah Gen Z bisa dipilih), periode lalu = saldo akhir, periode depan = proyeksi
  const BAL_LABELS = ['💸 Cuan standby', '⚡ Saldo rn', '🔋 Amunisi', '👛 Isi dompet', '💳 Saldo saat ini'];
  function saldoLabel(range) {
    const t = today(), info = 'Uang harian yang kamu pegang sekarang: saldo awal + semua pemasukan − pengeluaran − setoran tabungan + dana tabungan yang dipakai. Sisa bulan lalu otomatis terbawa, dan kantong tabungan dihitung terpisah.';
    if (P.mode === 'all' || (t >= range[0] && t <= range[1])) return { main: esc(S.ui.balLabel || BAL_LABELS[0]), sub: 'saldo saat ini', info };
    if (range[1] < t) return { main: `Saldo akhir ${esc(periodName())}`, info: `Saldo per ${fmtDay(range[1])}. ${info}` };
    return { main: `Proyeksi ${esc(periodName())}`, info: `Perkiraan saldo di akhir periode ini berdasarkan transaksi yang sudah dicatat. ${info}` };
  }
  function renderHome() {
    if (!S.tx.length) return `
      <section class="card hero hero3">${particles()}
        <div class="h3-top"><div class="h3-hi">Hai, <b>${S.ui.name ? esc(S.ui.name) : 'Kamu'}</b> ✌️</div>${heroIcons()}</div>
        <div class="h3-lab">Saldo</div><div class="h3-big num">Rp 0</div>
        <div class="h3-empty">Tap <b>+</b> buat nyatat transaksi pertama ✍️</div></section>
      <div class="card mini-how"><div>💸<b>Catat</b><small>Masuk & keluar</small></div><div>📊<b>Pantau</b><small>Ke mana duitnya</small></div><div>🎯<b>Target</b><small>Nabung & budget</small></div><div>📗<b>Ekspor</b><small>Ke Excel</small></div></div>`;
    const D = calc(), { T, PT, opening, bal, cats } = D;
    let spendDelta = '';
    if (PT && PT.spend > 0) { const d = Math.round((T.spend - PT.spend) / PT.spend * 100); if (d) spendDelta = `<em class="${d > 0 ? 'up' : 'down'}" data-info="${esc(`Pengeluaran ${d > 0 ? 'naik' : 'turun'} ${Math.abs(d)}% dibanding ${prevLabel()} (${fmt(PT.spend)})`)}">${d > 0 ? '▲' : '▼'}${Math.abs(d)}%</em>`; }
    const outTotal = T.spend + T.saved, maxAmt = cats.length ? cats[0].amt : 1;
    const segs = cats.slice(0, 5).map((x, i) => ({ amt: x.amt, col: SLOTS[i] })); const rest = cats.slice(5).reduce((x, y) => x + y.amt, 0); if (rest) segs.push({ amt: rest, col: 'var(--other)' });
    const potMov = id => { const dep = D.list.filter(t => isSaving(t) && t.cat === id).reduce((x, t) => x + t.amount, 0), used = D.list.filter(t => wdAmt(t) && wdPot(t) === id).reduce((x, t) => x + wdAmt(t), 0);
      return (dep ? `<em class="down" data-info="Disetor ${periodWord()} ini: ${fmt(dep)}">+${fmtShort(dep)}</em>` : '') + (used ? `<em class="up" data-info="Dipakai ${periodWord()} ini: ${fmt(used)}">−${fmtShort(used)}</em>` : ''); };
    const saldo = opening + T.net, bigN = fmt(saldo).length;
    const sf = D.safe;
    return `
    <section class="card hero hero3 st-${S.ui.hero || 'gradient'}">${particles()}
      <div class="h3-top"><div class="h3-hi">Hai, <b>${S.ui.name ? esc(S.ui.name) : 'Kamu'}</b> ✌️</div>${heroIcons()}</div>
      ${(() => { const L = saldoLabel(D.range); return `<button class="h3-lab" data-info="${esc(L.info)}">${L.main}${L.sub ? `<span>${L.sub}</span>` : ''}</button>`; })()}
      <div class="h3-big num" style="${bigN > 15 ? 'font-size:clamp(26px,8vw,34px)' : ''}">${fmt(saldo)}</div>
      ${P.mode === 'all' ? '' : `<div class="h3-meta">
        <button class="num" data-info="${esc(`Arus ${periodWord()} ini: pemasukan − pengeluaran − setoran tabungan + dana tabungan yang dipakai = ${fmt(T.net)}`)}">${T.net >= 0 ? '↗ +' : '↘ −'}${fmtShort(Math.abs(T.net))} ${periodWord()} ini</button>
        ${opening ? `<button class="num" data-info="${esc(`Sisa saldo dari ${prevLabel()} yang terbawa ke ${periodWord()} ini: ${fmt(opening)}`)}">↪ Sisa ${P.mode === 'month' ? BLN[new Date(P.y, P.m - 1, 1).getMonth()] : 'lalu'} ${fmtShort(opening)}</button>` : ''}
      </div>`}
      <div class="h3-row">
        <div><small>Masuk</small><b class="num">${fmtShort(T.inc)}</b></div>
        <div><small>Keluar</small><b class="num">${fmtShort(T.spend)}${spendDelta}</b></div>
        <div data-info="${esc(`Nabung bersih = setoran ke kantong tabungan (${fmt(T.saved)}) − yang dipakai (${fmt(T.wd)})`)}"><small>Nabung</small><b class="num">${fmtShort(T.savedNet)}</b></div>
      </div>
      ${sf ? (sf.pool > 0 ? `<button class="h3-safe" data-info="${esc(sf.byTarget ? `Sisa budget ${fmt(sf.pool)} dibagi ${sf.left} hari tersisa. Belanja di bawah angka ini per hari supaya budget aman.` : `Saldo ${fmt(sf.pool)} dibagi ${sf.left} hari tersisa. Set target budget supaya hitungannya lebih pas.`)}">
        <span>💸 Aman dipakai</span><b class="num">${fmtShort(sf.per)}<small>/hari</small></b><em>${sf.left} hari lagi</em></button>`
        : `<button class="h3-safe bad" data-info="${esc(sf.byTarget ? `Budget ${periodWord()} ini sudah habis (lewat ${fmt(-sf.pool)}). Tahan pengeluaran yang nggak wajib sampai ${periodWord()} berganti.` : `Saldo ${periodWord()} ini sudah minus ${fmt(-sf.pool)}. Tahan pengeluaran yang nggak wajib.`)}">
        <span>🛑 ${sf.byTarget ? 'Budget habis' : 'Saldo minus'}</span><b class="num">${fmtShort(-sf.pool)}<small> lewat</small></b><em>${sf.left} hari lagi · rem dulu ya</em></button>`) : ''}
    </section>
    ${walletStrip(P.mode === 'all' ? '9999-12-31' : D.range[1])}

    ${reminderBanner()}
    ${dayCard(D)}
    ${paceAlert()}

    <div class="card">
      <div class="card-head"><h2>Ke mana duitnya? 💸</h2><b class="num tot">${fmtShort(outTotal)}</b></div>
      ${cats.length ? `<div class="cvseg" role="tablist">${[['list', '☰', 'Daftar'], ['bar', '📊', 'Batang'], ['pie', '🥧', 'Pie']].map(([k, ic, t]) => `<button data-cv="${k}" class="${(S.ui.chartType || 'list') === k ? 'on' : ''}" aria-label="${t}"><span>${ic}</span>${t}</button>`).join('')}</div>
        ${spendChart(cats, outTotal, maxAmt, segs)}
        ${cats.length > 5 ? `<button class="link more" data-go="stats">Lihat semua ${cats.length} kategori →</button>` : ''}` : `<div class="empty">Belum ada pengeluaran 🌱</div>`}
    </div>

    <div class="slab sec"><span>🎯 Target & tabungan</span></div>
    ${P.mode === 'all' ? '' : `<div class="grid2">${ringCard('save', Math.max(0, T.savedNet))}${ringCard('spend', T.spend)}</div>`}

    <div class="grid2">${['darurat', 'investasi'].map(id => S.cats.out.find(c => c.id === id && c.saving)).filter(Boolean).map(c =>
      `<div class="card bp" data-pot="${c.id}"><div class="lab">${c.icon} ${esc(c.name)}</div><div class="v num">${fmtShort(bal.get(c.id) || 0)}</div><div class="d num">${potMov(c.id) || '<span>Belum ada mutasi</span>'}</div></div>`).join('')}</div>
    <div class="potstrip">${pots().filter(c => !['darurat', 'investasi'].includes(c.id)).map(c => `<button class="pchip" data-pot="${c.id}"><span>${c.icon}</span><small>${esc(c.name)}</small><b class="num">${fmtShort(bal.get(c.id) || 0)}</b></button>`).join('')}
      <button class="pchip total" data-info="${esc(`Total semua kantong tabungan: ${fmt(D.balTot)}`)}"><span>${SI()}</span><small>Total tabungan</small><b class="num">${fmtShort(D.balTot)}</b></button>
      <button class="pchip act" id="wdBtn"><span>↩️</span><small>Pakai</small><b>Tabungan</b></button></div>

    <div class="slab sec"><span>✨ Seru-seruan</span></div>
    ${(() => { const DT = debtTotals(), ac = S.chal.filter(c => c.status === 'on').length, nb = BADGES.filter(b => S.badges[b[0]]).length; return `<div class="grid2 fun">
      <button class="card funb" id="recapBtn"><span>✨</span><b>Recap</b><small>${esc(periodName())}</small></button>
      <button class="card funb" id="roastBtn"><span>🌶️</span><b>Roast / Hype</b><small>Jujur & pedas</small></button>
      <button class="card funb" id="chalBtn"><span>🏆</span><b>Challenge</b><small>${ac ? `${ac} lagi jalan` : 'Tantang dirimu'} · ${nb} badge</small></button>
      <button class="card funb" id="debtBtn"><span>🤝</span><b>Utang & Split</b><small>${DT.lend || DT.borrow ? [DT.lend ? `📤 ${fmtShort(DT.lend)}` : '', DT.borrow ? `📥 ${fmtShort(DT.borrow)}` : ''].filter(Boolean).join(' · ') : 'Bagi tagihan rame-rame'}</small></button>
    </div>`; })()}
`;
  }

  // Pengeluaran 3 hari terakhir (2 hari lalu, kemarin, hari ini) — inti aplikasi pencatat
  let daySel = null;
  function dayCard(D) {
    const td = today(), days = [addD(td, -2), addD(td, -1), td];
    if (!days.includes(daySel)) daySel = td;
    const spendOf = d => S.tx.filter(t => t.date === d && t.type === 'out' && !isSaving(t));
    const info = days.map(d => { const l = spendOf(d), sum = l.reduce((a, t) => a + t.amount, 0), m = new Map();
      l.forEach(t => m.set(t.cat, (m.get(t.cat) || 0) + t.amount));
      return { d, sum, n: l.length, top: [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => catById('out', c).icon) }; });
    // rata-rata harian 30 hari terakhir (atau sejak catatan pertama kalau belum 30 hari, min. 7 hari)
    const outs30 = S.tx.filter(t => t.type === 'out' && !isSaving(t) && t.date > addD(td, -30) && t.date <= td);
    const first = outs30.reduce((m, t) => t.date < m ? t.date : m, td), span = Math.max(7, Math.min(30, daysBetween(first, td)));
    const last30 = outs30.length >= 3 ? outs30.reduce((a, t) => a + t.amount, 0) / span : 0;
    const ref = D.safe && D.safe.pool > 0 && D.safe.byTarget ? D.safe.per : last30;
    const mx = Math.max(ref || 0, ...info.map(x => x.sum), 1);
    const lab = ['2 hari lalu', 'Kemarin', 'Hari ini'];
    const dshort = s0 => { const x = new Date(s0 + 'T00:00'); return `${HARI[x.getDay()].slice(0, 3)}, ${x.getDate()} ${BLN[x.getMonth()]}`; };
    const sel = info.find(x => x.d === daySel), list = S.tx.filter(t => t.date === daySel && t.type !== 'init').sort(sortTx);
    const lvl = x => !x.sum ? 'zero' : ref && x.sum > ref * 1.05 ? 'hi' : 'ok';
    const noSp = d => S.noSpend.includes(d);
    return `<div class="slab sec"><span>📆 Pengeluaran harian</span>${ref ? `<button class="link" data-info="${esc(D.safe && D.safe.byTarget && D.safe.pool > 0 ? `Patokan harian = sisa budget dibagi hari tersisa: ${fmt(ref)}/hari` : `Patokan harian = rata-rata pengeluaranmu ${span < 30 ? span + ' hari' : '30 hari'} terakhir: ${fmt(Math.round(ref))}/hari. Set target budget biar patokannya pas.`)}">Patokan ${fmtShort(Math.round(ref))}/hari ⓘ</button>` : ''}</div>
    <div class="card days3">
      <div class="d3">${info.map((x, i) => `<button class="d3t ${x.d === daySel ? 'on' : ''} ${lvl(x)} ${i === 2 ? 'today' : ''}" data-day="${x.d}">
        <small>${lab[i]}</small><em>${dshort(x.d)}</em>
        <b class="num">${x.sum ? fmtShort(x.sum) : i === 2 ? '—' : noSp(x.d) ? '0 🎉' : '0'}</b>
        <i class="d3bar"><s style="width:${Math.round(x.sum / mx * 100)}%"></s>${ref ? `<u style="left:${Math.min(100, Math.round(ref / mx * 100))}%"></u>` : ''}</i>
        <span class="d3ic">${x.top.join('') || (i === 2 && !x.sum ? '✍️' : '✨')}</span></button>`).join('')}</div>
      <div class="d3sum">${sel.sum ? `<span><b class="num">${fmt(sel.sum)}</b> · ${sel.n} pengeluaran</span>${ref ? `<em class="${lvl(sel)}">${sel.sum > ref * 1.05 ? `▲ ${fmtShort(sel.sum - ref)} di atas patokan` : `✓ ${fmtShort(Math.max(0, ref - sel.sum))} di bawah patokan`}</em>` : ''}`
        : `<span>${daySel === td ? 'Hari ini belum ada pengeluaran' : noSp(daySel) ? 'No spend day! 🎉' : 'Nggak ada pengeluaran tercatat'}</span>`}</div>
      <ul class="txlist d3list">${list.slice(0, 5).map(txRow).join('')}</ul>
      <div class="d3act">${list.length > 5 ? `<button class="link" data-go="history">+${list.length - 5} lainnya →</button>` : '<span></span>'}
        <button class="d3add" data-addday="${daySel}">+ Catat ${daySel === td ? 'hari ini' : lab[days.indexOf(daySel)].toLowerCase()}</button></div>
    </div>`;
  }
  // Tiga tampilan diagram pengeluaran: daftar (bar horizontal), batang berdiri, pie
  function spendChart(cats, total, maxAmt, segs) {
    const type = S.ui.chartType || 'list';
    const top = cats.slice(0, 5), restAmt = cats.slice(5).reduce((a, x) => a + x.amt, 0);
    const items = top.map((x, i) => ({ cat: x.cat, icon: x.c.icon, name: x.c.name, amt: x.amt, col: SLOTS[i] }));
    if (restAmt) items.push({ cat: null, icon: '➕', name: `Lainnya (${cats.length - 5})`, amt: restAmt, col: 'var(--other)' });
    const tip = it => `${it.icon} ${it.name}: ${fmt(it.amt)} (${pct(it.amt, total)}%)`;
    if (type === 'bar') {
      const mx = Math.max(...items.map(i => i.amt));
      return `<div class="vbars">${items.map(it => `<button class="vb" ${it.cat ? `data-vcat="${esc(it.cat)}"` : 'data-go="stats"'} data-info="${esc(tip(it))}">
        <em class="num">${fmtShort(it.amt)}</em><div class="vbt"><b style="height:${Math.max(3, it.amt / mx * 100)}%;background:${it.col}"></b></div>
        <span>${it.icon}</span><small>${pct(it.amt, total)}%</small></button>`).join('')}</div>
        <div class="legend vleg">${items.map(it => `<span><i style="background:${it.col}"></i>${esc(it.name)}</span>`).join('')}</div>`;
    }
    if (type === 'pie') {
      const R0 = 70, r0 = 44, cx = 80, cy = 80; let a0 = -Math.PI / 2; const gap = items.length > 1 ? .025 : 0;
      const arcs = items.map(it => {
        const ang = it.amt / total * Math.PI * 2, a1 = a0 + ang, s0 = a0 + gap / 2, s1 = a1 - gap / 2; a0 = a1;
        if (ang >= Math.PI * 2 - .001) return `<circle cx="${cx}" cy="${cy}" r="${(R0 + r0) / 2}" fill="none" stroke="${it.col}" stroke-width="${R0 - r0}"/>`;
        const p = (r, a) => `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`, lg = s1 - s0 > Math.PI ? 1 : 0;
        return `<path class="pz" d="M${p(R0, s0)} A${R0},${R0} 0 ${lg} 1 ${p(R0, s1)} L${p(r0, s1)} A${r0},${r0} 0 ${lg} 0 ${p(r0, s0)}Z" fill="${it.col}" data-info="${esc(tip(it))}"/>`;
      }).join('');
      return `<div class="pie"><svg viewBox="0 0 160 160" class="piesvg">${arcs}<text x="80" y="76" text-anchor="middle" class="pt1">Total</text><text x="80" y="94" text-anchor="middle" class="pt2">${fmtShort(total)}</text></svg>
        <ul class="pleg2">${items.map(it => `<li ${it.cat ? `data-vcat="${esc(it.cat)}"` : 'data-go="stats"'}><i style="background:${it.col}"></i><span>${it.icon} ${esc(it.name)}</span><b class="num">${pct(it.amt, total)}%</b></li>`).join('')}</ul></div>`;
    }
    return `<div class="stack">${segs.map(x => `<span style="flex:${x.amt};background:${x.col}"></span>`).join('')}</div>
      <ul class="rank slim">${top.map((x, i) => `
        <li class="click" data-cat="${esc(x.cat)}" data-type="out"><div class="ic">${x.c.icon}</div><div class="nm">${esc(x.c.name)}</div>
          <div class="am num">${fmtShort(x.amt)} <small>${pct(x.amt, total)}%</small></div>
          <div class="bar"><b style="width:${Math.max(2, x.amt / maxAmt * 100)}%;background:${SLOTS[i]}"></b></div></li>`).join('')}</ul>`;
  }

  let statsTab = 'sum';
  function renderStats() {
    const seg = `<div class="seg stseg"><button type="button" data-st="sum" class="${statsTab === 'sum' ? 'on' : ''}">📊 Ringkasan</button><button type="button" data-st="bud" class="${statsTab === 'bud' ? 'on' : ''}">🎛️ Budget</button></div>`;
    if (statsTab === 'bud') return seg + renderBudget();
    const D = calc(), { T, cats, incCats } = D;
    const outTotal = T.spend + T.saved, maxAmt = cats.length ? cats[0].amt : 1, maxInc = incCats.length ? incCats[0].amt : 1;
    const isDaily = P.mode === 'month' || P.mode === 'week' || (P.mode === 'custom' && daysBetween(P.from, P.to) <= 62);
    return seg + `
    ${natureCard(D.list, T) || '<div class="card"><div class="empty">Belum ada pengeluaran 🌱</div></div>'}
    <div class="card">
      <div class="card-head"><h2>${isDaily ? 'Harian' : 'Bulanan'} 📈</h2><span class="hint0">Rata-rata ${fmtShort(T.spend / D.days)}/hari</span></div>
      <div id="dailyChart"></div>
    </div>
    <div class="card">
      <div class="card-head"><h2>Semua kategori 🗂️</h2><b class="num tot">${fmtShort(outTotal)}</b></div>
      ${cats.length ? `<ul class="rank slim">${cats.map((x, i) => `
        <li class="click" data-cat="${esc(x.cat)}" data-type="out"><div class="ic">${x.c.icon}</div><div class="nm">${esc(x.c.name)}</div>
          <div class="am num">${fmtShort(x.amt)} <small>${pct(x.amt, outTotal)}%</small></div>
          <div class="bar"><b style="width:${Math.max(2, x.amt / maxAmt * 100)}%;background:${i < 5 ? SLOTS[i] : 'var(--other)'}"></b></div></li>`).join('')}</ul>` : '<div class="empty">Belum ada pengeluaran</div>'}
    </div>
    <div class="card">
      <h2>Insight ⚡</h2>
      <div class="insights">
        <div class="ins"><div class="t">Rasio nabung</div><div class="v num">${D.savRate == null ? '—' : D.savRate + '%'}</div></div>
        <div class="ins"><div class="t">Paling boros</div><div class="v">${esc((cats.find(c => !c.c.saving) || { c: { name: '—' } }).c.name)}</div></div>
        <div class="ins"><div class="t">Transaksi terbesar</div><div class="v num">${D.biggest ? fmtShort(D.biggest.amount) : '—'}</div></div>
        <div class="ins"><div class="t">Jumlah transaksi</div><div class="v num">${D.list.filter(t => t.type !== 'init').length}</div></div>
        <div class="ins click" data-gocat="ortu"><div class="t">🤲 Kiriman keluarga</div><div class="v num">${fmtShort(D.fam)}${T.inc ? ` <small>${pct(D.fam, T.inc)}% pemasukan</small>` : ''}</div></div>
        <div class="ins click" data-gocat="kursus"><div class="t">🎓 Pendidikan & kursus</div><div class="v num">${fmtShort(D.dev)}${T.inc ? ` <small>${pct(D.dev, T.inc)}% pemasukan</small>` : ''}</div></div>
      </div>
    </div>
    <div class="card">
      <div class="card-head"><h2>Duit masuk 💰</h2><b class="num tot">${fmtShort(T.inc)}</b></div>
      ${incCats.length ? `<ul class="rank slim">${incCats.map(x => `
        <li class="click" data-cat="${esc(x.cat)}" data-type="in"><div class="ic">${x.c.icon}</div><div class="nm">${esc(x.c.name)}</div><div class="am num">${fmtShort(x.amt)} <small>${pct(x.amt, T.inc)}%</small></div>
          <div class="bar"><b style="width:${Math.max(2, x.amt / maxInc * 100)}%"></b></div></li>`).join('')}</ul>` : `<div class="empty">Belum ada pemasukan</div>`}
    </div>
    <div class="card">
      <div class="card-head"><h2>6 bulan terakhir 🗓️</h2><div class="legend" style="margin:0"><span><i style="background:var(--s1)"></i>Masuk</span><span><i style="background:var(--s2)"></i>Keluar</span></div></div>
      <div id="trendChart"></div>
    </div>`;
  }

  /* ---------- Roast / Hype (terinspirasi Cleo) — pustaka di roast.js ---------- */
  const BEH_LABEL = { saveHigh: '💰 Rajin nabung', saveLow: '🫠 Nabung tipis', saveZero: '🪹 Belum nabung', invest: '📈 Investor', investNone: '📉 Belum investasi', darStrong: '🛟 Dana darurat kuat', darWeak: '🛟 Dana darurat tipis',
    sandwich: '🥪 Sandwich generation', budgetOver: '🛑 Budget jebol', budgetSafe: '✅ Budget aman', spendUp: '📈 Pengeluaran naik', spendDown: '📉 Pengeluaran turun', hangHigh: '🎉 Anak nongkrong', wantHigh: '🛍️ Healing terus',
    primerHigh: '🏠 Prioritas kebutuhan', streakLong: '🔥 Streak panjang', streakBroken: '🥲 Streak bolong', manyTx: '⚡ Transaksi ngebut', fewTx: '🤍 Minimalis', bigTx: '💥 Belanja besar', smallLeaks: '🪙 Bocor halus',
    weekend: '🎈 Weekend warrior', payday: '💨 Gaji numpang lewat', negative: '😵 Saldo minus', noIncome: '❓ Pemasukan kosong', freelance: '💻 Side hustler', dividen: '😴 Passive income', bonus: '🎁 Dapat bonus',
    multiIncome: '🧩 Multi-cuan', wdSavings: '↩️ Colek tabungan', newUser: '🌱 Pengguna baru', lateMonthBroke: '🍜 Tanggal tua', richMonth: '💸 Surplus', danaLibur: '🧳 Nabung liburan', tabunganBig: '🏦 Tabungan gendut' };
  function roastCases(mode) {
    const RO = window.ROAST; if (!RO) return [];
    const D = calc(), { T, PT, list } = D, per = P.mode === 'all' ? 'selama ini' : `${periodWord()} ini`;
    const sr = T.inc ? pct(Math.max(0, T.savedNet), T.inc) : 0, cases = [];
    const add = (key, src, w, v, label) => cases.push({ key, src, w, v: Object.assign({ per, prev: prevLabel(), name: S.ui.name || 'kamu' }, v), label });
    const want = m => b => b.mode === 'both' || b.mode === m;
    const beh = (k, ok, w, v) => { const b = RO.beh[k]; if (ok && b && want(mode === 'roast' ? 'r' : 'h')(b)) add(k, { o: b.o, p: b.p }, w, v, BEH_LABEL[k]); };
    // per kategori pengeluaran
    for (const x of D.spendCats) {
      const c = RO.cat[x.cat]; if (!c || !T.spend) continue;
      const share = x.amt / T.spend, n = list.filter(t => t.type === 'out' && t.cat === x.cat).length;
      const v = { cat: x.c.name, amt: fmt(x.amt), pct: pct(x.amt, T.spend), n, avg: fmtShort(x.amt / Math.max(1, n)) };
      const fam = x.cat === 'ortu' || x.cat === 'saudara';
      if (mode === 'roast' && (share >= .08 || n >= 5 || fam)) add('cat:' + x.cat, { o: c.ro, p: c.rp }, 1 + share * 6 + (fam ? 2 : 0), v, `${x.c.icon} ${x.c.name}`);
      if (mode === 'hype' && (share < .15 || fam || ['sehat', 'didik', 'kursus', 'sosial', 'cicilan', 'transport'].includes(x.cat))) add('cat:' + x.cat, { o: c.ho, p: c.hp }, fam ? 3 : 1, v, `${x.c.icon} ${x.c.name}`);
    }
    // perilaku
    const days = D.days, nTx = list.filter(t => t.type === 'out' || t.type === 'in').length;
    const bal = D.bal, monthSpend = Math.max(1, T.spend / Math.max(1, targetMult() || 1));
    const potDep = id => list.filter(t => isSaving(t) && t.cat === id), dep = id => potDep(id).reduce((a, t) => a + t.amount, 0);
    beh('saveHigh', T.inc > 0 && sr >= 20, 4, { pct: sr, amt: fmt(T.savedNet) });
    beh('saveLow', T.inc > 0 && sr > 0 && sr < 10, 4, { pct: sr, amt: fmt(T.inc) });
    beh('saveZero', T.inc > 0 && T.saved === 0, 4, {});
    beh('invest', dep('investasi') > 0 || (bal.get('investasi') || 0) > 0, 3, { amt: fmt(dep('investasi') || bal.get('investasi') || 0), n: potDep('investasi').length || 1 });
    beh('investNone', !(bal.get('investasi') > 0), 2, {});
    const dar = bal.get('darurat') || 0;
    beh('darStrong', T.spend > 0 && dar >= 3 * monthSpend, 3, { amt: fmt(dar), n: Math.floor(dar / monthSpend) });
    beh('darWeak', T.spend > 0 && dar < monthSpend, 3, { amt: fmt(dar) });
    const fam = D.fam; beh('sandwich', fam > 0 && (!T.inc || fam / T.inc >= .08), 6, { pct: T.inc ? pct(fam, T.inc) : 0, amt: fmt(fam) });
    const tgt = (S.targets.spend || 0) * targetMult();
    if (tgt) {
      beh('budgetOver', T.spend > tgt, 5, { pct: Math.round(T.spend / tgt * 100), amt: fmt(T.spend - tgt), days: D.safe ? D.safe.left : 0 });
      beh('budgetSafe', T.spend <= tgt * .8, 4, { pct: Math.round(T.spend / tgt * 100), amt: fmt(tgt - T.spend) });
    }
    if (PT && PT.spend > 0) { const d = (T.spend - PT.spend) / PT.spend;
      beh('spendUp', d >= .1, 4, { pct: Math.round(d * 100), amt: fmt(T.spend - PT.spend) });
      beh('spendDown', d <= -.1, 4, { pct: Math.round(-d * 100), amt: fmt(PT.spend - T.spend) }); }
    const hangN = list.filter(t => t.type === 'out' && !isSaving(t) && natureOf(t) === 'hang').length;
    beh('hangHigh', T.spend && T.hang / T.spend >= .15, 4, { amt: fmt(T.hang), pct: pct(T.hang, T.spend), n: hangN });
    beh('wantHigh', T.spend && T.want / T.spend >= .2, 4, { amt: fmt(T.want), pct: pct(T.want, T.spend) });
    beh('primerHigh', T.spend && T.primer / T.spend >= .75, 2, { amt: fmt(T.primer), pct: pct(T.primer, T.spend) });
    const sk = S.tx.length ? streak() : 0;
    beh('streakLong', sk >= 7, 3, { n: sk });
    beh('streakBroken', S.tx.length && firstDate() < addD(today(), -1) && !recorded(addD(today(), -1)), 3, {});
    beh('manyTx', nTx / days >= 2.5, 2, { n: nTx, avg: (nTx / days).toFixed(1).replace('.', ',') });
    beh('fewTx', nTx > 0 && nTx / days < .5, 2, { n: nTx });
    const big = D.biggest; beh('bigTx', big && T.spend && D.outs.length >= 3 && big.amount >= 300000 && big.amount / T.spend >= .2, 3, { amt: fmt(big ? big.amount : 0), cat: big ? catById('out', big.cat).name : '' });
    const small = D.outs.filter(t => t.amount < 20000); beh('smallLeaks', small.length >= 12, 3, { n: small.length, amt: fmt(small.reduce((a, t) => a + t.amount, 0)) });
    const wk = D.outs.filter(t => [0, 6].includes(new Date(t.date + 'T00:00').getDay())).reduce((a, t) => a + t.amount, 0);
    beh('weekend', T.spend && wk / T.spend >= .45, 3, { pct: pct(wk, T.spend), amt: fmt(wk) });
    const gaji = list.filter(t => t.type === 'in' && t.cat === 'gaji').sort((a, b) => b.amount - a.amount)[0];
    if (gaji) { const pd = D.outs.filter(t => t.date >= gaji.date && t.date <= addD(gaji.date, 3)).reduce((a, t) => a + t.amount, 0); beh('payday', T.spend && pd / T.spend >= .3, 4, { pct: pct(pd, T.spend), amt: fmt(pd) }); }
    beh('negative', T.net < 0, 4, { amt: fmt(-T.net) });
    beh('noIncome', !T.inc && T.spend > 0, 3, {});
    const inc = id => list.filter(t => t.type === 'in' && t.cat === id).reduce((a, t) => a + t.amount, 0);
    beh('freelance', inc('freelance') > 0, 3, { amt: fmt(inc('freelance')), pct: pct(inc('freelance'), T.inc) });
    beh('dividen', inc('dividen') + inc('bunga') > 0, 3, { amt: fmt(inc('dividen') + inc('bunga')) });
    beh('bonus', inc('bonus') > 0, 3, { amt: fmt(inc('bonus')) });
    beh('multiIncome', D.incCats.length >= 3, 2, { n: D.incCats.length });
    beh('wdSavings', T.wd > 0, 3, { amt: fmt(T.wd), n: list.filter(t => wdAmt(t)).length });
    const age = S.tx.length ? daysBetween(firstDate(), today()) : 0; beh('newUser', age < 14, 2, { days: age, n: S.tx.length });
    const saldo = D.opening + T.net, [ra, rb] = D.range;
    if (P.mode === 'month' && today() >= ra && today() <= rb && +today().slice(8) >= 20) beh('lateMonthBroke', saldo < Math.max(500000, T.inc * .15), 3, { amt: fmt(Math.max(0, saldo)), days: daysBetween(today(), rb) });
    beh('richMonth', T.inc && T.net >= T.inc * .3, 1.5, { amt: fmt(T.net) });
    beh('danaLibur', dep('danalibur') > 0, 2, { amt: fmt(dep('danalibur') || bal.get('danalibur') || 0) });
    beh('tabunganBig', D.balTot >= Math.max(10000000, 6 * monthSpend), 2, { amt: fmt(D.balTot) });
    return cases;
  }
  const fillT = (t, v) => t.replace(/\{(\w+)\}/g, (m, k) => v[k] != null ? v[k] : m);
  let roastSeen = new Set(), lastCase = '';
  function pickRoast(mode) {
    const cases = roastCases(mode);
    const RO = window.ROAST;
    if (!cases.length) { const g = RO ? RO.generic[mode === 'roast' ? 'r' : 'h'] : ['Belum ada data.']; return { text: g[Math.floor(Math.random() * g.length)], label: '✨ Umum', total: g.length }; }
    let total = 0; cases.forEach(c => total += c.src.o.length * c.src.p.length);
    for (let tries = 0; tries < 40; tries++) {
      const wt = x => x.key === lastCase && cases.length > 1 ? x.w * .15 : x.w;
      let r = Math.random() * cases.reduce((a, c) => a + wt(c), 0), c = cases[0];
      for (const x of cases) { r -= wt(x); if (r <= 0) { c = x; break; } }
      lastCase = c.key;
      const oi = Math.floor(Math.random() * c.src.o.length), pi = Math.floor(Math.random() * c.src.p.length), id = `${mode}|${c.key}|${oi}|${pi}`;
      if (roastSeen.has(id) && tries < 39) continue;
      roastSeen.add(id); if (roastSeen.size > 400) roastSeen = new Set([...roastSeen].slice(-200));
      return { text: fillT(c.src.o[oi], c.v) + ' ' + fillT(c.src.p[pi], c.v), label: c.label, total, cases: cases.length };
    }
  }
  function roastDialog(mode = 'roast') {
    const r = pickRoast(mode);
    dialog(`<div class="roast ${mode}"><div class="re">${mode === 'roast' ? '🌶️' : '💖'}</div>
      <div class="seg" id="rmode"><button type="button" data-m="roast" class="${mode === 'roast' ? 'on' : ''}">🌶️ Roast</button><button type="button" data-m="hype" class="${mode === 'hype' ? 'on' : ''}">💖 Hype</button></div>
      <span class="rlabel">${esc(r.label)}</span>
      <p class="bubble">${esc(r.text)}</p>
      <small>${r.cases ? `${r.cases} kasus cocok denganmu · ${r.total.toLocaleString('id-ID')} kalimat` : ''} · data ${esc(periodName())}</small>
      ${shareIcons('data-rsh', 'data-rsv')}
      <div class="actions"><button class="btn ghost" data-x>Tutup</button><button class="btn primary" data-next>Lagi 🔁</button></div></div>`, b => {
      const fn = `Dompetku-${mode === 'roast' ? 'Roast' : 'Hype'}.png`;
      $('[data-rsh]', b).onclick = () => shareCanvas(roastStory(r, mode), fn, true);
      $('[data-rsv]', b).onclick = () => shareCanvas(roastStory(r, mode), fn, false);
      $$('#rmode [data-m]', b).forEach(x => x.onclick = () => roastDialog(x.dataset.m));
      $('[data-next]', b).onclick = () => roastDialog(mode);
      $('[data-x]', b).onclick = () => closeSheet('#dlg');
    });
  }

  // Ikon share (3 titik terhubung) & simpan (panah masuk ke wadah) — garis tipis, minimal
  const IC_SHARE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5.5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="18.5" r="2.6"/><path d="M8.3 10.8l7.4-4M8.3 13.2l7.4 4"/></svg>';
  const IC_SAVE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5v10.5M7.8 10l4.2 4.2 4.2-4.2"/><path d="M4 14.5v2.8A3.2 3.2 0 0 0 7.2 20.5h9.6a3.2 3.2 0 0 0 3.2-3.2v-2.8"/></svg>';
  const shareIcons = (a, b) => `<div class="icshare"><button class="icb" ${a} aria-label="Bagikan">${IC_SHARE}</button><button class="icb" ${b} aria-label="Simpan gambar">${IC_SAVE}</button></div>`;
  /* ---------- Gambar story 1080×1920 untuk dibagikan (WA/IG/TikTok) ---------- */
  const cssV = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#0f5c4e';
  const rgba = (hex, a) => { const m = hex.replace('#', ''); const h = m.length === 3 ? m.split('').map(x => x + x).join('') : m; return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`; };
  const FONT = 'system-ui,-apple-system,"Segoe UI",Roboto,"Noto Color Emoji",sans-serif';
  function storyBase() {
    const c = document.createElement('canvas'); c.width = 1080; c.height = 1920; const g = c.getContext('2d');
    g.fillStyle = '#0b0b12'; g.fillRect(0, 0, 1080, 1920);
    const blob = (x, y, r, col, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(0, 0, 1080, 1920); };
    const b1 = cssV('--brand'), b2 = cssV('--brand2');
    blob(160, 260, 760, b2.startsWith('#') ? b2 : '#4fb49c', .6); blob(980, 1720, 700, '#ff5fa2', .38); blob(760, 980, 560, b1.startsWith('#') ? b1 : '#0f5c4e', .45);
    g.textBaseline = 'alphabetic';
    return { c, g };
  }
  function wrap(g, text, x, y, maxW, lh, align) {
    g.textAlign = align || 'left';
    const words = String(text).split(' '); let line = '', yy = y;
    for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { g.fillText(line, x, yy); line = w; yy += lh; } else line = t; }
    if (line) { g.fillText(line, x, yy); yy += lh; }
    return yy;
  }
  function rrect(g, x, y, w, h, r, fill, stroke) { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } }
  function storyFooter(g) { g.textAlign = 'center'; g.font = `600 32px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.55)'; g.fillText('🐰 Dompetku · catat duit, glow up finansial', 540, 1850); }
  function shareCanvas(c, name, share) {
    c.toBlob(b => { if (b) { deliver(b, name, 'image/png', share, true); if (!S.flags.share) { S.flags.share = true; save(); setTimeout(checkProgress, 1500); } } else toast('Gagal membuat gambar'); }, 'image/png');
  }
  function roastStory(r, mode) {
    const { c, g } = storyBase();
    g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `200px ${FONT}`; g.fillText(mode === 'roast' ? '🌶️' : '💖', 540, 520);
    g.font = `800 44px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText(mode === 'roast' ? 'ROAST MY WALLET' : 'HYPE MY WALLET', 540, 640);
    g.font = `600 40px ${FONT}`; const lw = g.measureText(r.label).width + 70;
    rrect(g, 540 - lw / 2, 690, lw, 76, 38, 'rgba(255,255,255,.14)', 'rgba(255,255,255,.25)'); g.fillStyle = '#fff'; g.fillText(r.label, 540, 742);
    rrect(g, 80, 840, 920, 620, 56, 'rgba(255,255,255,.09)', 'rgba(255,255,255,.18)');
    g.fillStyle = '#fff'; g.font = `800 62px ${FONT}`;
    const endY = wrap(g, `“${r.text}”`, 540, 960, 800, 82, 'center');
    g.font = `500 36px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.7)'; g.fillText(`— untuk ${S.ui.name || 'kamu'} · ${periodName()}`, 540, Math.min(1420, endY + 50));
    g.font = `700 44px ${FONT}`; g.fillStyle = '#fff'; g.fillText(mode === 'roast' ? 'Berani di-roast juga? 🔥' : 'Kamu juga layak di-hype ✨', 540, 1620);
    storyFooter(g); return c;
  }
  function recapStory(R0) {
    const { c, g } = storyBase();
    g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.8)'; g.font = `800 40px ${FONT}`; g.fillText('MY MONEY RECAP', 90, 190);
    g.fillStyle = '#fff'; g.font = `900 104px ${FONT}`; g.fillText(periodName(), 90, 310);
    g.font = `500 40px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillText(`${S.ui.name || 'Aku'} · persona ${R0.persona[0]}`, 90, 380);
    const card = (x, y, w, h, label, val, sub, emoji) => {
      rrect(g, x, y, w, h, 40, 'rgba(255,255,255,.09)', 'rgba(255,255,255,.16)');
      g.textAlign = 'left'; g.fillStyle = 'rgba(255,255,255,.7)'; g.font = `600 32px ${FONT}`; g.fillText(label, x + 40, y + 62);
      if (emoji) { g.fillStyle = '#fff'; g.font = `80px ${FONT}`; g.textAlign = 'right'; g.fillText(emoji, x + w - 36, y + 100); g.textAlign = 'left'; }
      g.fillStyle = '#fff'; g.font = `900 ${val.length > 13 ? 58 : 70}px ${FONT}`; g.fillText(val, x + 40, y + 150);
      if (sub) { g.fillStyle = 'rgba(255,255,255,.7)'; g.font = `500 32px ${FONT}`; g.fillText(sub, x + 40, y + 200); }
    };
    card(80, 450, 920, 240, 'Total keluar', fmt(R0.T.spend), R0.delta, '💸');
    card(80, 720, 920, 240, 'Kategori terbesar', R0.top ? R0.top.c.name : '—', R0.top ? `${fmt(R0.top.amt)} · ${pct(R0.top.amt, R0.T.spend)}%` : '', R0.top ? R0.top.c.icon : '');
    card(80, 990, 445, 240, 'Nabung', fmtShort(Math.max(0, R0.T.savedNet)), R0.T.inc ? `${R0.sr}% pemasukan` : '', '');
    card(555, 990, 445, 240, 'Hari paling boros', R0.worst ? fmtDay(R0.worst[0]).split(', ')[1] : '—', R0.worst ? fmtShort(R0.worst[1]) : '', '');
    // vibe tri
    const vib = [['🏠', 'Primer', R0.T.primer], ['🎉', 'Nongkrong', R0.T.hang], ['🛍️', 'Belanja', R0.T.want]];
    vib.forEach(([e, l, v], k) => { const x = 80 + k * 313; rrect(g, x, 1260, 294, 220, 36, 'rgba(255,255,255,.09)', 'rgba(255,255,255,.16)'); g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `64px ${FONT}`; g.fillText(e, x + 147, 1345); g.fillStyle = '#fff'; g.font = `800 46px ${FONT}`; g.fillText(fmtShort(v), x + 147, 1410); g.fillStyle = 'rgba(255,255,255,.7)'; g.font = `500 28px ${FONT}`; g.fillText(l, x + 147, 1452); g.fillStyle = '#fff'; });
    // persona
    rrect(g, 80, 1510, 920, 260, 40, 'rgba(255,255,255,.12)', 'rgba(255,255,255,.22)');
    g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = `120px ${FONT}`; g.fillText(R0.persona[1], 120, 1690);
    g.fillStyle = 'rgba(255,255,255,.7)'; g.font = `600 30px ${FONT}`; g.fillText('PERSONA', 290, 1585);
    g.fillStyle = '#fff'; g.font = `900 60px ${FONT}`; g.fillText(R0.persona[0], 290, 1652);
    g.fillStyle = 'rgba(255,255,255,.75)'; g.font = `500 30px ${FONT}`; wrap(g, R0.persona[2], 290, 1702, 670, 38);
    storyFooter(g); return c;
  }

  /* ---------- Recap ala "Wrapped" ---------- */
  function recap() {
    const D = calc(), { T, PT, spendCats } = D;
    if (!D.list.length) return toast('Belum ada data buat di-recap');
    const byDay = new Map(); D.outs.forEach(t => byDay.set(t.date, (byDay.get(t.date) || 0) + t.amount));
    const worst = [...byDay.entries()].sort((a, b) => b[1] - a[1])[0];
    const top = spendCats[0], sr = T.inc ? pct(Math.max(0, T.savedNet), T.inc) : 0;
    const persona = sr >= 25 ? ['The Saver', SI(), 'Kamu tipe yang mikir masa depan. Tabunganmu adalah love language-mu.']
      : T.hang >= T.want && T.hang > T.spend * .15 ? ['The Social Butterfly', '🦋', 'Nongkrong is your cardio. Asal tetap dalam budget ya!']
      : T.want > T.spend * .2 ? ['The Explorer', '🧳', 'Hidupmu penuh petualangan & checkout. Seimbangkan dengan Dana Liburan.']
      : top && ['makan', 'minum', 'jajan'].includes(top.cat) ? ['The Foodie', '🍜', 'Perutmu bahagia, dompetmu sabar. Food is life.']
      : ['The Balancer', '⚖️', 'Pengeluaranmu seimbang. Calm, cool, and budgeted.'];
    const slides = [
      `<small>Recap</small><h1>${esc(periodName())}</h1><p>${esc(S.ui.name || 'Kamu')}, ini rangkuman duitmu ✨</p>`,
      `<small>Total keluar</small><h1 class="num">${fmt(T.spend)}</h1><p>${PT && PT.spend ? `${T.spend > PT.spend ? '▲' : '▼'} ${Math.abs(Math.round((T.spend - PT.spend) / PT.spend * 100))}% dibanding ${esc(prevLabel())}` : `${D.outs.length} transaksi pengeluaran`}</p>`,
      top ? `<small>Kategori terbesar</small><div class="big-e">${top.c.icon}</div><h1>${esc(top.c.name)}</h1><p class="num">${fmt(top.amt)} · ${pct(top.amt, T.spend)}% pengeluaran</p>` : '',
      worst ? `<small>Hari paling boros</small><h1>${fmtDay(worst[0])}</h1><p class="num">${fmt(worst[1])} dalam sehari 😮‍💨</p>` : '',
      `<small>Vibe belanjamu</small><div class="tri"><div><span>🏠</span><b class="num">${fmtShort(T.primer)}</b><em>Primer</em></div><div><span>🎉</span><b class="num">${fmtShort(T.hang)}</b><em>Nongkrong</em></div><div><span>🛍️</span><b class="num">${fmtShort(T.want)}</b><em>Belanja & Liburan</em></div></div>`,
      `<small>Kamu nabung</small><h1 class="num">${fmt(Math.max(0, T.savedNet))}</h1><p>${T.inc ? `${sr}% dari pemasukan ${sr >= 20 ? '🔥' : '🌱'}` : ''}</p>`,
      `<small>Persona ${esc(periodName())}</small><div class="big-e">${persona[1]}</div><h1>${persona[0]}</h1><p>${persona[2]}</p>`
    ].filter(Boolean);
    const R0 = { T, top, worst, sr, persona, delta: PT && PT.spend ? `${T.spend > PT.spend ? '▲' : '▼'} ${Math.abs(Math.round((T.spend - PT.spend) / PT.spend * 100))}% vs ${prevLabel()}` : `${D.outs.length} transaksi` };
    
    let i = 0;
    const el = document.createElement('div'); el.className = 'recap';
    const draw = () => {
      el.innerHTML = `<div class="rc-bars">${slides.map((_, k) => `<i class="${k < i ? 'done' : k === i ? 'on' : ''}"></i>`).join('')}</div>
        <button class="rc-x" aria-label="Tutup">✕</button><div class="rc-slide s${i % 4}">${slides[i]}</div>
        ${i < slides.length - 1 ? '<div class="rc-hint">Tap kanan buat lanjut →</div>' : shareIcons('data-rshare', 'data-rsave').replace('icshare', 'icshare rc-ic')}`;
      $('.rc-x', el).onclick = e => { e.stopPropagation(); el.remove(); };
      const fn = `Dompetku-Recap-${periodName().replace(/\s+/g, '-')}.png`;
      const sh = $('[data-rshare]', el); if (sh) sh.onclick = e => { e.stopPropagation(); shareCanvas(recapStory(R0), fn, true); };
      const sv = $('[data-rsave]', el); if (sv) sv.onclick = e => { e.stopPropagation(); shareCanvas(recapStory(R0), fn, false); };
    };
    el.onclick = e => { const x = e.clientX / innerWidth; if (x < .3 && i > 0) i--; else if (i < slides.length - 1) i++; else return el.remove(); draw(); };
    draw(); document.body.appendChild(el);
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
    const pi = paceInfo();
    // Budget total sudah tampil di kartu saldo ("Aman dipakai"/"Budget habis"); di sini cukup budget per kategori
    pi.items = pi.items.filter(it => it.key !== 'spend');
    if (!pi.items.length) return '';
    const m = pi.items[0], rem = m.target - m.spent;
    const head = m.key === 'spend' ? (m.L === 3 ? `Budget bulan ini jebol ${Math.round(m.r * 100)}% 🫠` : `Budget bulan ini ${Math.round(m.r * 100)}% kepake 😬`) : `Budget ${m.label} ${Math.round(m.r * 100)}% ${m.L === 3 ? '🫠' : '😬'}`;
    const sub = m.L === 3 ? `Lewat ${fmtShort(-rem)} · bulan masih ${pi.left} hari` : `Sisa ${fmtShort(rem)} · aman ${fmtShort(rem / pi.left)}/hari · ${pi.left} hari lagi`;
    return `<div class="card pace L${m.L}">
      <div class="ph"><span>${esc(head)}</span>${m.cat ? `<button class="link" data-gocat="${m.cat}">Lihat →</button>` : ''}</div>
      <div class="pbar"><i style="width:${Math.min(100, m.r * 100)}%"></i>${m.key === 'spend' ? `<em style="left:${pi.elapsed * 100}%" title="Posisi hari ini"></em>` : ''}</div>
      <div class="pleg num"><span>${sub}</span>${pi.items.length > 1 ? `<button class="link" data-info="${esc(pi.items.slice(1).map(it => `${it.label}: ${Math.round(it.r * 100)}% (${fmtShort(it.spent)}/${fmtShort(it.target)})`).join(' · '))}">+${pi.items.length - 1} peringatan lain</button>` : ''}</div></div>`;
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
    const topOf = k => { const m = new Map(); list.forEach(t => { if (t.type === 'out' && !isSaving(t) && natureOf(t) === k) m.set(t.cat, (m.get(t.cat) || 0) + t.amount); });
      return [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => catById('out', c).icon).join(''); };
    const wantAll = T.hang + T.want, sv = Math.max(0, T.savedNet);
    const chk = (v, lim, le) => (le ? v <= lim : v >= lim) ? '<i class="ok">✓</i>' : '<i class="no">!</i>';
    return `<div class="card">
      <div class="card-head"><h2>Pola belanja 🧠</h2><b class="num tot">${fmtShort(T.spend)}</b></div>
      <div class="stack">${NKEYS.filter(k => T[k]).map(k => `<span style="flex:${T[k]};background:${NATURE[k].col}"></span>`).join('')}</div>
      <div class="nat3">${NKEYS.map(k => `<button class="n3" data-nat="${k}"><i style="background:${NATURE[k].col}"></i><small>${NATURE[k].icon} ${NATURE[k].label}</small><b class="num">${fmtShort(T[k])}</b><em>${pct(T[k], T.spend)}% · ${topOf(k)}</em></button>`).join('')}</div>
      ${T.inc > 0 ? `<div class="g503"><span data-info="Pola 50/30/20 dari pemasukan: kebutuhan maks 50%, keinginan maks 30%, tabungan min 20%.">50/30/20 ⓘ</span>
        <b data-info="Kebutuhan (primer) ${pct(T.primer, T.inc)}% dari pemasukan · ideal maks 50%">🏠 Kebutuhan ${pct(T.primer, T.inc)}%${chk(pct(T.primer, T.inc), 50, true)}</b>
        <b data-info="Keinginan (nongkrong + belanja & liburan) ${pct(wantAll, T.inc)}% dari pemasukan · ideal maks 30%">🎉 Keinginan ${pct(wantAll, T.inc)}%${chk(pct(wantAll, T.inc), 30, true)}</b>
        <b data-info="Tabungan bersih ${pct(sv, T.inc)}% dari pemasukan · ideal min 20%">${SI()} Nabung ${pct(sv, T.inc)}%${chk(pct(sv, T.inc), 20, false)}</b></div>` : ''}
    </div>`;
  }
  function targetBlock(kind, actual) {
    const target = (S.targets[kind] || 0) * targetMult();
    const name = kind === 'save' ? '🎯 Nabung' : '🧾 Budget';
    if (!target) return `<button class="tg empty" data-tg="${kind}">${name}<span>+ Set target</span></button>`;
    const r = actual / target, p = Math.round(r * 100);
    const cls = kind === 'save' ? (r >= 1 ? 'done' : '') : (r > 1 ? 'over' : r >= .8 ? 'warn' : '');
    const st = kind === 'save' ? (r >= 1 ? 'Tercapai ✓' : '') : (r > 1 ? `${p}% ⚠` : '');
    return `<button class="tg ${cls}" data-tg="${kind}">
      <div class="tgh"><span>${name}</span><b class="num">${st || p + '%'}</b></div>
      <div class="tgbar"><i style="width:${Math.min(100, Math.max(0, r * 100))}%"></i></div>
      <div class="tgf num"><span>${fmtShort(actual)}/${fmtShort(target)}</span></div>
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
        <div class="mid"><div class="c">🏁 ${esc(c.name)}</div><div class="s">Saldo awal</div></div>
        <div class="a num">${fmt(t.amount).replace('Rp ', 'Rp')}</div></li>`;
    }
    const amtS = a => fmt(a).replace('Rp ', 'Rp');
    if (t.type === 'tf') {
      const a = walletOf(t.wallet), b = walletOf(t.to);
      return `<li class="tx" data-id="${t.id}"><div class="ic">⇄</div>
        <div class="mid"><div class="c">${a.icon} ${esc(a.name)} → ${b.icon} ${esc(b.name)}</div><div class="s">${esc([t.note, t.fee ? 'admin ' + fmtShort(t.fee) : ''].filter(Boolean).join(' · ') || 'Pindah saldo')}</div></div>
        <div class="a num">⇄ ${amtS(t.amount)}</div></li>`;
    }
    if (t.type === 'debt') {
      const d = debtOf(t.debt) || { person: '?', dir: 'lend' }, L = d.dir === 'lend';
      const lab = t.kind === 'open' ? (L ? `Pinjamin ${d.person}` : `Pinjam dari ${d.person}`) : (L ? `${d.person} bayar utang` : `Bayar utang ke ${d.person}`);
      return `<li class="tx" data-id="${t.id}"><div class="ic">🤝</div>
        <div class="mid"><div class="c">${esc(lab)}</div><div class="s">${esc([d.note, t.noFlow ? 'di luar dompet' : walletOf(t.wallet).name].filter(Boolean).join(' · '))}</div></div>
        <div class="a num ${t.dir > 0 ? 'in' : ''}">${t.noFlow ? '' : t.dir > 0 ? '+' : '−'}${amtS(t.amount)}</div></li>`;
    }
    if (t.type === 'adj') {
      const w = walletOf(t.wallet);
      return `<li class="tx" data-id="${t.id}"><div class="ic">🎚️</div>
        <div class="mid"><div class="c">Koreksi saldo ${esc(w.name)}</div><div class="s">Penyesuaian dengan saldo asli</div></div>
        <div class="a num ${t.dir > 0 ? 'in' : ''}">${t.dir > 0 ? '+' : '−'}${amtS(t.amount)}</div></li>`;
    }
    if (t.type === 'wd') {
      const p = catById('out', t.cat);
      const sub = [t.source, t.note].filter(Boolean).join(' · ');
      return `<li class="tx" data-id="${t.id}"><div class="ic">↩️</div>
        <div class="mid"><div class="c">${esc(p.name)}</div><div class="s">${esc(sub || 'Dipindah ke saldo harian')}</div></div>
        <div class="a num">↺ ${fmt(t.amount).replace('Rp ', 'Rp')}</div></li>`;
    }
    const c = catById(t.type, t.cat);
    const fromS = t.type === 'out' && t.fromSav ? `dari ${catById('out', t.fromSav).icon} ${catById('out', t.fromSav).name}` : '';
    const nt = t.type === 'out' && !c.saving ? natureOf(t) : null;
    const natTag = nt && nt !== 'primer' ? `${NATURE[nt].icon} ${NATURE[nt].label}` : '';
    const sub = [natTag, fromS, t.source, t.fromSav ? '' : t.wallet ? walletOf(t.wallet).name : t.method, t.note].filter(Boolean).join(' · ');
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
    if (f.wallet) list = list.filter(t => walletFlow(t).some(([w]) => w === f.wallet));
    if (f.q) {
      const q = f.q.toLowerCase();
      list = list.filter(t => [catById(t.type, t.cat).name, t.source, t.note, t.method, t.wallet && walletOf(t.wallet).name, t.type === 'debt' && (debtOf(t.debt) || {}).person, String(t.amount)].join(' ').toLowerCase().includes(q));
    }
    list.sort(sortTx);
    const T = totals(list);
    const cct = f.type === 'in' ? 'in' : 'out';
    const T0 = T;
    const catChip = f.cat ? `<button class="chip on" data-clearcat>${catById(cct, f.cat).icon} ${esc(catById(cct, f.cat).name)} ✕</button>` : '';
    let html = `
      <div class="toolbar"><input type="search" id="hq" placeholder="🔍 Cari…" value="${esc(f.q)}"></div>
      <div class="chips">
        ${f.wallet ? `<button class="chip on" data-clearw>${walletOf(f.wallet).icon} ${esc(walletOf(f.wallet).name)} ✕</button>` : ''}
        <button class="chip ${f.type === 'all' ? 'on' : ''}" data-ft="all">Semua</button>
        <button class="chip ${f.type === 'in' ? 'on' : ''}" data-ft="in">💰 Masuk</button>
        <button class="chip ${f.type === 'out' ? 'on' : ''}" data-ft="out">💸 Keluar</button>
        <button class="chip ${f.type === 'primer' ? 'on' : ''}" data-ft="primer">🏠 Primer</button>
        <button class="chip ${f.type === 'hang' ? 'on' : ''}" data-ft="hang">🎉 Nongkrong</button>
        <button class="chip ${f.type === 'want' ? 'on' : ''}" data-ft="want">🛍️ Belanja & Liburan</button>
        <button class="chip ${f.type === 'sav' ? 'on' : ''}" data-ft="sav">${SI()} Tabungan</button>
        ${catChip}
      </div>
      <div class="sumrow num"><span>${list.length} transaksi</span><span>${NATURE[f.type] ? `Total ${fmt(T.spend)}` : `Masuk ${fmtShort(T.inc)} · Keluar ${fmtShort(T.spend)}`}</span></div>`;
    if (!list.length) return html + `<div class="empty">${f.q || f.cat || f.wallet || f.type !== 'all' ? 'Nggak ketemu 🤔' : 'Masih kosong 🌱'}</div>`;
    let cur = '', dayTotal = {};
    list.forEach(t => { if (t.type === 'out' && !isSaving(t)) dayTotal[t.date] = (dayTotal[t.date] || 0) + t.amount; });
    html += '<ul class="txlist">';
    for (const t of list) {
      if (t.date !== cur) {
        cur = t.date; const d = new Date(t.date + 'T00:00');
        const lab = t.date === today() ? 'Hari ini' : `${HARI[d.getDay()]}, ${d.getDate()} ${BLN[d.getMonth()]} ${d.getFullYear()}`;
        html += `<li class="daygrp"><span>${lab}</span><span class="num">${dayTotal[cur] ? '−' + fmtShort(dayTotal[cur]) : ''}</span></li>`;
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
      if (totB > totS) daysLeft = ` · aman ${fmtShort((totB - totS) / left)}/hari`;
    }
    const row = c => {
      const b = S.budgets[c.id] || 0, s = spent.get(c.id) || 0, r = b ? s / b : 0;
      const cls = r > 1 ? 'over' : r >= .8 ? 'warn' : '';
      const status = !b ? '' : r > 1 ? `<span class="over">⚠ Lewat ${fmtShort(s - b)}</span>` : r >= .8 ? `<span class="warn">● Sisa ${fmtShort(b - s)}</span>` : `<span>Sisa ${fmtShort(b - s)}</span>`;
      return `<li class="click" data-bcat="${c.id}">
        <div class="ic">${c.icon}</div><div class="nm">${esc(c.name)}</div>
        <div class="am num">${b ? `${fmtShort(s)} / ${fmtShort(b)}` : `<span style="color:var(--muted);font-weight:500;font-size:12px">${s ? fmtShort(s) + ' · ' : ''}Set</span>`}</div>
        ${b ? `<div class="prog ${cls}"><b style="width:${Math.min(100, r * 100)}%"></b></div><div class="bstat">${status}<span>${Math.round(r * 100)}%</span></div>` : ''}
      </li>`;
    };
    return `
      <div class="card hero st-${S.ui.hero || 'gradient'}">
        <div class="lab">Budget · ${mo}</div>
        <div class="big num">${totB ? fmt(totB - totS) : 'Belum diset'}</div>
        <div class="cmp">${totB ? `Terpakai ${fmtShort(totS)} dari ${fmtShort(totB)} (${pct(totS, totB)}%)${daysLeft}` : 'Tap kategori buat set batas per bulan 👇'}</div>
      </div>
      <div class="card">
        <h2>Budget per kategori 🎛️</h2>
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
        <h2>Fitur ✨</h2>
        <ul class="menu">
          <li data-act="wallets"><div class="mi">👛</div><div class="mt"><b>Dompet & e-wallet</b><small>${S.wallets.map(w => w.icon).join(' ')}</small></div>›</li>
          <li data-act="debt"><div class="mi">🤝</div><div class="mt"><b>Utang & split bill</b><small>${(() => { const DT = debtTotals(); return DT.lend || DT.borrow ? `Piutang ${fmtShort(DT.lend)} · Utang ${fmtShort(DT.borrow)}` : 'Bagi tagihan, catat pinjaman'; })()}</small></div>›</li>
          <li data-act="chal"><div class="mi">🏆</div><div class="mt"><b>Challenge & badge</b><small>${BADGES.filter(b => S.badges[b[0]]).length}/${BADGES.length} badge</small></div>›</li>
        </ul>
      </div>
      <div class="card">
        <div class="card-head"><h2>Data 📦</h2><span class="hint0">${n} transaksi · ${(size / 1024).toFixed(0)} KB</span></div>
        ${(() => { const lb = S.lastBackup, d = lb ? Math.round((new Date(today()) - new Date(lb)) / 864e5) : null;
          return `<div class="safe-row" data-info="${esc('Datamu tersimpan di HP (bukan di internet) dan aman saat aplikasi di-update. Ada salinan cadangan otomatis + snapshot 7 hari terakhir. File backup tetap disarankan untuk jaga-jaga kalau ganti HP atau hapus data Chrome.')}">
            <span>🛡️</span><div><b>Data aman saat update</b><small>Auto-cadangan aktif · backup file ${d === null ? 'belum pernah' : d === 0 ? 'hari ini' : d + ' hari lalu'}</small></div><i class="${d === null || d > 30 ? 'warn' : 'ok'}"></i></div>`; })()}
        <ul class="menu">
          <li data-act="excel"><div class="mi">📗</div><div class="mt"><b>Ekspor Excel</b><small>File .xlsx siap analisa</small></div>›</li>
          <li data-act="backup"><div class="mi">💾</div><div class="mt"><b>Backup</b><small>Simpan cadangan (.json)</small></div>›</li>
          <li data-act="restore"><div class="mi">📂</div><div class="mt"><b>Restore</b><small>Pulihkan dari cadangan</small></div>›</li>
        </ul>
      </div>
      <div class="card">
        <h2>Pengaturan ⚙️</h2>
        <ul class="menu">
          <li data-act="cat-out"><div class="mi">🧾</div><div class="mt"><b>Kategori pengeluaran</b><small>${S.cats.out.length} kategori</small></div>›</li>
          <li data-act="cat-in"><div class="mi">💰</div><div class="mt"><b>Kategori pemasukan</b><small>${S.cats.in.length} kategori</small></div>›</li>
          <li data-act="theme"><div class="mi">🎨</div><div class="mt"><b>Tema & tampilan</b><small>${S.ui.style === 'klasik' ? '🤍 Klasik' : '🌌 Aurora'}${S.ui.seasonal ? ' · ' + curSeason().e : ''}${S.ui.name ? ' · ' + esc(S.ui.name) : ''}</small></div>›</li>
          <li data-act="init"><div class="mi">🏁</div><div class="mt"><b>Saldo awal</b><small>${(() => { const ii = S.tx.filter(t => t.type === 'init'); return ii.length ? `${fmt(ii.reduce((a, t) => a + t.amount, 0))} · per ${ii[0].date.split('-').reverse().join('/')}` : 'Belum diisi'; })()}</small></div>›</li>
          <li data-act="reminder"><div class="mi">🔔</div><div class="mt"><b>Notifikasi & pengingat</b><small>${S.reminder.on ? `⏰ Pengingat ${S.reminder.time}` : 'Pengingat mati'}${S.reminder.budgetAlert === false ? '' : ' · ⚠️ Peringatan budget aktif'}</small></div>›</li>
          <li data-act="demo"><div class="mi">🧪</div><div class="mt"><b>Data contoh</b><small>Buat nyobain tampilan</small></div>›</li>
          <li data-act="wipe" class="danger"><div class="mi">🗑️</div><div class="mt"><b>Hapus semua data</b><small>Permanen, nggak bisa dibatalkan</small></div>›</li>
        </ul>
      </div>
      <div class="card"><h2>Tentang</h2><p class="hint" style="margin:6px 0 0;line-height:1.6">
        🔒 100% offline · data cuma tersimpan di HP ini<br>💾 Rajin backup ya, biar aman
        ${storageOk ? '' : '<br><b style="color:var(--crit)">⚠ Penyimpanan lokal nggak tersedia</b>'}</p></div>`;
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
    $('#catLbl').textContent = isWd ? 'Buat apa?' : 'Kategori';
    $('#catGrid').innerHTML = cats.map(c => `<button type="button" class="cat ${c.id === F.cat ? 'on' : ''}" data-c="${c.id}"><span class="e">${c.icon}</span>${esc(c.name)}</button>`).join('');
    $$('#catGrid .cat').forEach(b => b.onclick = () => { F.cat = b.dataset.c; F.nature = F.cat === MOVE ? null : defaultNature(F.cat); $$('#catGrid .cat').forEach(x => x.classList.toggle('on', x === b)); $('#txErr').textContent = ''; drawWallet(); drawNature(); });
    $('#quickAmt').innerHTML = QUICK[isWd ? 'out' : F.type].map(v => `<button type="button" data-q="${v}">${fmtShort(v)}</button>`).join('');
    drawWallet();
    $('#wdInfo').classList.toggle('hidden', !isWd);
    drawPots(); drawNature();
    $$('#quickAmt button').forEach(b => b.onclick = () => { $('#fAmount').value = (+b.dataset.q).toLocaleString('id-ID'); });
    $('#srcLabel').textContent = F.type === 'in' ? 'Dari siapa? (opsional)' : 'Di mana? (opsional)';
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
      `;
    $$('[data-n]', box).forEach(b => b.onclick = () => { F.nature = b.dataset.n; drawNature(); });
  }
  // Pilihan dompet (Cash, Bank, GoPay, …) di form transaksi
  const lastWallet = () => { const w = safeGet('dompetku-lastWallet'); return S.wallets.some(x => x.id === w) ? w : S.wallets[0].id; };
  function drawWallet() {
    const isWd = F.type === 'wd', hide = isWd && F.cat !== MOVE;
    $('#methodBox').classList.toggle('hidden', hide);
    if (hide) return;
    if (!S.wallets.some(w => w.id === F.wallet)) F.wallet = lastWallet();
    $('#wLbl').textContent = F.type === 'in' || isWd ? 'Masuk ke' : 'Bayar pakai';
    $('#wPick').innerHTML = wPickInner(F.wallet);
    $$('#wPick [data-w]').forEach(b => b.onclick = () => { F.wallet = b.dataset.w; $$('#wPick [data-w]').forEach(x => x.classList.toggle('on', x === b)); });
  }
  // Pilihan pos sumber dana (Tabungan / Investasi / Dana Darurat) untuk tab Tarik Tabungan
  function drawPots() {
    const box = $('#potBox');
    box.classList.toggle('hidden', F.type !== 'wd');
    if (F.type !== 'wd') return;
    const bal = potBalances($('#fDate').value || today(), F.editing && F.editing.id);
    if (!pots().find(c => c.id === F.pot)) F.pot = (pots().slice().sort((a, b) => (bal.get(b.id) || 0) - (bal.get(a.id) || 0))[0] || {}).id || null;
    box.innerHTML = `<label class="lbl">Ambil dari kantong</label><div class="potpick">${pots().map(c => `<button type="button" class="pp ${c.id === F.pot ? 'on' : ''}" data-p="${c.id}"><span class="e">${c.icon}</span><span>${esc(c.name)}</span><b class="num">${fmtShort(bal.get(c.id) || 0)}</b></button>`).join('')}</div>`;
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
    F.wallet = t && !t.fromSav ? txW(t) : lastWallet();
    $('#fAmount').value = t ? t.amount.toLocaleString('id-ID') : '';
    let d = today();
    if (!t && P.mode !== 'all') { const [ra, rb] = periodRange(); if (d < ra || d > rb) d = ra; }
    $('#fDate').value = t ? t.date : (presetDate || d);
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
    const wal = { wallet: F.wallet, method: walletOf(F.wallet).name };
    const rec = !isWd ? Object.assign(base, { type: F.type, cat: F.cat }, wal)
      : F.cat === MOVE ? Object.assign(base, { type: 'wd', cat: F.pot }, wal)
      : Object.assign(base, { type: 'out', cat: F.cat, fromSav: F.pot, method: '' });
    if (F.editing) { delete F.editing.fromSav; delete F.editing.nature; Object.assign(F.editing, rec, { updated: Date.now() }); }
    else S.tx.push(Object.assign({ id: uid(), created: Date.now() }, rec));
    if (rec.wallet) safeSet('dompetku-lastWallet', rec.wallet);
    save();
    if (rec.type === 'out') checkPaceNotify();
    if (rec.type === 'out' || rec.type === 'wd') setTimeout(checkFlameLevelUp, 400);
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
  $('#addBtn').onclick = null;

  /* ================= DOMPET & E-WALLET ================= */
  const walletOf = id => S.wallets.find(w => w.id === id) || S.wallets[0];
  const txW = t => (t.wallet && S.wallets.some(w => w.id === t.wallet)) ? t.wallet : S.wallets[0].id;
  // Efek tiap transaksi ke saldo dompet: [[idDompet, ±jumlah], …]. Total semua dompet = saldo utama.
  function walletFlow(t) {
    const a = t.amount;
    switch (t.type) {
      case 'init': return t.cat === 'cash' ? [[txW(t), a]] : [];
      case 'in': return [[txW(t), a]];
      case 'out': return t.fromSav ? [] : [[txW(t), -a]];
      case 'wd': return [[txW(t), a]];
      case 'tf': return [[txW(t), -a], [S.wallets.some(w => w.id === t.to) ? t.to : S.wallets[0].id, a]];
      case 'debt': return t.noFlow ? [] : [[txW(t), t.dir * a]];
      case 'adj': return [[txW(t), t.dir * a]];
    }
    return [];
  }
  function walletBalances(upto = '9999-12-31') {
    const m = new Map(S.wallets.map(w => [w.id, 0]));
    for (const t of S.tx) { if (t.date > upto) continue; for (const [w, d] of walletFlow(t)) m.set(w, (m.get(w) || 0) + d); }
    return m;
  }
  const signShort = b => `${b < 0 ? '−' : ''}${fmtShort(Math.abs(b))}`;
  const wPickInner = (sel, attr = 'data-w') => S.wallets.map(w => `<button type="button" class="${w.id === sel ? 'on' : ''}" ${attr}="${w.id}"><span>${w.icon}</span>${esc(w.name)}</button>`).join('');
  const wPick = (sel, attr) => `<div class="wpick">${wPickInner(sel, attr)}</div>`;
  const bindPick = (box, attr, cb) => $$(`[${attr}]`, box).forEach(x => x.onclick = () => { $$(`[${attr}]`, box).forEach(y => y.classList.toggle('on', y === x)); cb(x.getAttribute(attr)); });
  // Buka transaksi apa pun sesuai jenisnya
  function openAny(t) {
    if (!t) return;
    if (t.type === 'init') initDialog();
    else if (t.type === 'tf') tfDialog(t);
    else if (t.type === 'debt') debtDetail(t.debt);
    else if (t.type === 'adj') confirmDlg('Hapus koreksi saldo?', `Koreksi ${t.dir > 0 ? '+' : '−'}${fmt(t.amount)} di ${walletOf(t.wallet).name} akan dihapus.`, 'Hapus', () => { S.tx = S.tx.filter(x => x.id !== t.id); save(); render(); toast('Koreksi dihapus'); });
    else if (t.tfId && S.tx.some(x => x.id === t.tfId)) tfDialog(S.tx.find(x => x.id === t.tfId));
    else openTx(t);
  }
  function walletStrip(upto) {
    const bal = walletBalances(upto), used = new Set();
    S.tx.forEach(t => walletFlow(t).forEach(([w]) => used.add(w)));
    const list = S.wallets.filter((w, i) => i === 0 || used.has(w.id) || bal.get(w.id));
    return `<div class="slab"><span>👛 Dompet</span><button class="link" id="wEdit">Atur</button></div>
      <div class="potstrip wstrip">${list.map(w => { const b = bal.get(w.id) || 0; return `<button class="pchip wchip" data-wal="${w.id}"><span>${w.icon}</span><small>${esc(w.name)}</small><b class="num ${b < 0 ? 'neg' : ''}">${signShort(b)}</b></button>`; }).join('')}
      <button class="pchip act" id="tfBtn"><span>⇄</span><small>Pindah</small><b>Saldo</b></button></div>`;
  }
  function walletDialog(id) {
    const w = walletOf(id), b = walletBalances().get(id) || 0;
    const rel = S.tx.filter(t => walletFlow(t).some(([x]) => x === id)).sort(sortTx).slice(0, 5);
    dialog(`<div class="wd-head"><span>${w.icon}</span><div><small>Saldo ${esc(w.name)}</small><b class="num ${b < 0 ? 'neg' : ''}">${b < 0 ? '−' : ''}${fmt(Math.abs(b))}</b></div></div>
      <ul class="txlist">${rel.map(txRow).join('') || '<div class="empty">Belum ada transaksi</div>'}</ul>
      <div class="actions"><button class="btn ghost" data-adj>🎚️ Sesuaikan</button><button class="btn ghost" data-hist>Riwayat</button><button class="btn primary" data-tf>⇄ Pindah</button></div>`, bx => {
      $('[data-tf]', bx).onclick = () => tfDialog(null, id);
      $('[data-adj]', bx).onclick = () => adjDialog(id);
      $('[data-hist]', bx).onclick = () => { closeSheet('#dlg'); histFilter = { type: 'all', cat: null, q: '', wallet: id }; go('history'); };
      $$('.tx', bx).forEach(el => el.onclick = () => { closeSheet('#dlg'); openAny(S.tx.find(x => x.id === el.dataset.id)); });
    });
  }
  function tfDialog(t, from) {
    let A = t ? txW(t) : (from || lastWallet()), B = t ? t.to : (S.wallets.find(w => w.id !== A) || {}).id;
    dialog(`<h3>⇄ Pindah saldo</h3><p class="hint">Top up e-wallet, tarik tunai, transfer antar rekening. Nggak dihitung pengeluaran.</p>
      <label class="lbl">Jumlah</label><input id="tfAmt" class="num" inputmode="numeric" placeholder="0" value="${t ? t.amount.toLocaleString('id-ID') : ''}">
      <label class="lbl">Dari</label>${wPick(A, 'data-wa')}
      <label class="lbl">Ke</label>${wPick(B, 'data-wb')}
      <div class="row2"><div><label class="lbl">Biaya admin</label><input id="tfFee" class="num" inputmode="numeric" placeholder="0" value="${t && t.fee ? t.fee.toLocaleString('id-ID') : ''}"></div>
        <div><label class="lbl">Tanggal</label><input type="date" id="tfDate" value="${t ? t.date : today()}"></div></div>
      <label class="lbl">Catatan</label><input id="tfNote" maxlength="60" placeholder="opsional" value="${esc(t && t.note || '')}">
      <div class="err" id="tfErr"></div>
      <div class="actions">${t ? '<button class="btn ghost danger" data-del>Hapus</button>' : '<button class="btn ghost" data-x>Batal</button>'}<button class="btn primary" data-ok>Simpan</button></div>`, bx => {
      moneyInput($('#tfAmt', bx)); moneyInput($('#tfFee', bx));
      bindPick(bx, 'data-wa', v => A = v); bindPick(bx, 'data-wb', v => B = v);
      const x = $('[data-x]', bx); if (x) x.onclick = () => closeSheet('#dlg');
      const dl = $('[data-del]', bx); if (dl) dl.onclick = () => { S.tx = S.tx.filter(y => y.id !== t.id && y.tfId !== t.id); save(); closeSheet('#dlg'); render(); toast('Pindah saldo dihapus'); };
      $('[data-ok]', bx).onclick = () => {
        const amt = parseMoney($('#tfAmt', bx).value), fee = parseMoney($('#tfFee', bx).value), date = $('#tfDate', bx).value || today(), note = $('#tfNote', bx).value.trim();
        if (!amt) { $('#tfErr', bx).textContent = 'Isi jumlahnya dulu.'; return; }
        if (A === B) { $('#tfErr', bx).textContent = 'Dompet asal & tujuan harus beda.'; return; }
        const rec = t || { id: uid(), created: Date.now(), type: 'tf' };
        Object.assign(rec, { amount: amt, wallet: A, to: B, date, note, fee, cat: 'tf', source: '' });
        if (!t) S.tx.push(rec);
        S.tx = S.tx.filter(y => y.tfId !== rec.id);
        if (fee) S.tx.push({ id: uid(), created: Date.now() + 1, type: 'out', cat: 'admin', amount: fee, date, wallet: A, method: walletOf(A).name, source: `Admin ${walletOf(A).name} → ${walletOf(B).name}`, note: '', nature: 'primer', tfId: rec.id });
        save(); closeSheet('#dlg'); render(); toast(`${fmt(amt)} dipindah ke ${walletOf(B).name}`);
      };
    });
  }
  function adjDialog(id) {
    const w = walletOf(id), cur = walletBalances().get(id) || 0;
    dialog(`<h3>🎚️ Sesuaikan saldo ${esc(w.name)}</h3><p class="hint">Isi saldo asli di ${esc(w.name)} sekarang. Selisihnya dicatat sebagai koreksi, nggak dihitung pemasukan/pengeluaran.</p>
      <div class="adj-now"><small>Menurut aplikasi</small><b class="num">${cur < 0 ? '−' : ''}${fmt(Math.abs(cur))}</b></div>
      <label class="lbl">Saldo asli</label><input id="adjV" class="num" inputmode="numeric" placeholder="0">
      <div class="err" id="adjErr"></div>
      <div class="actions"><button class="btn ghost" data-x>Batal</button><button class="btn primary" data-ok>Simpan</button></div>`, bx => {
      moneyInput($('#adjV', bx)); $('[data-x]', bx).onclick = () => closeSheet('#dlg');
      $('[data-ok]', bx).onclick = () => {
        if (!$('#adjV', bx).value.trim()) { $('#adjErr', bx).textContent = 'Isi saldo asli dulu (boleh 0).'; return; }
        const real = parseMoney($('#adjV', bx).value), d = real - cur;
        closeSheet('#dlg');
        if (!d) return toast('Saldonya sudah pas 👌');
        S.tx.push({ id: uid(), created: Date.now(), type: 'adj', cat: 'adj', wallet: id, dir: d > 0 ? 1 : -1, amount: Math.abs(d), date: today(), source: '', note: '' });
        save(); render(); toast(`Saldo ${w.name} sekarang ${fmt(real)}`);
      };
    });
  }
  function editWallets() {
    const bal = walletBalances();
    dialog(`<h3>👛 Dompet & e-wallet</h3><p class="hint">Saldo tiap dompet dihitung otomatis dari transaksi.</p>
      <ul class="edit-list">${S.wallets.map(w => `<li><span class="e">${w.icon}</span><span class="n">${esc(w.name)} <small class="num" style="color:var(--muted)">· ${signShort(bal.get(w.id) || 0)}</small></span>
        <button data-ren="${w.id}">Ubah</button>${S.wallets.length > 1 ? `<button data-del="${w.id}" style="color:var(--crit)">Hapus</button>` : ''}</li>`).join('')}</ul>
      <div class="actions"><button class="btn ghost" data-x>Tutup</button><button class="btn primary" data-add>+ Tambah</button></div>`, bx => {
      $('[data-x]', bx).onclick = () => { closeSheet('#dlg'); render(); };
      $('[data-add]', bx).onclick = () => walletForm(null);
      $$('[data-ren]', bx).forEach(x => x.onclick = () => walletForm(walletOf(x.dataset.ren)));
      $$('[data-del]', bx).forEach(x => x.onclick = () => {
        const w = walletOf(x.dataset.del), b = bal.get(w.id) || 0, others = S.wallets.filter(y => y.id !== w.id), to = others[0];
        confirmDlg(`Hapus ${w.name}?`, b ? `Saldo ${fmt(b)} & semua transaksinya dipindah ke ${to.name}.` : `Transaksinya (kalau ada) dipindah ke ${to.name}.`, 'Hapus', () => {
          S.tx.forEach(t => { if (t.wallet === w.id) t.wallet = to.id; if (t.to === w.id) t.to = to.id; });
          const gone = S.tx.filter(t => t.type === 'tf' && t.wallet === t.to).map(t => t.id);
          S.tx = S.tx.filter(t => !gone.includes(t.id) && !gone.includes(t.tfId));
          S.wallets = others; save(); render(); editWallets();
        });
      });
    });
  }
  function walletForm(w) {
    let icon = w ? w.icon : '👛';
    dialog(`<h3>${w ? 'Ubah dompet' : 'Dompet baru'}</h3>
      <label class="lbl">Nama</label><input id="wfN" maxlength="20" placeholder="mis. Jago, SeaBank, Kartu Kredit" value="${esc(w ? w.name : '')}">
      <label class="lbl">Ikon</label><div class="iconpick">${WALLET_ICONS.map(e => `<button type="button" data-i="${e}" class="${icon === e ? 'on' : ''}">${e}</button>`).join('')}</div>
      <div class="actions"><button class="btn ghost" data-x>Batal</button><button class="btn primary" data-ok>Simpan</button></div>`, bx => {
      bindPick(bx, 'data-i', v => icon = v);
      $('[data-x]', bx).onclick = editWallets;
      $('[data-ok]', bx).onclick = () => {
        const n = $('#wfN', bx).value.trim(); if (!n) return toast('Isi nama dompet dulu');
        if (w) Object.assign(w, { name: n, icon }); else S.wallets.push({ id: 'w' + uid().slice(-6), name: n, icon });
        save(); editWallets();
      };
    });
  }

  /* ================= UTANG-PIUTANG & SPLIT BILL ================= */
  const debtOf = id => (S.debts || []).find(d => d.id === id);
  const initial = s => esc((String(s).trim()[0] || '?').toUpperCase());
  function debtState(d) {
    let open = 0, paid = 0; const txs = [];
    for (const t of S.tx) if (t.type === 'debt' && t.debt === d.id) { txs.push(t); if (t.kind === 'open') open += t.amount; else paid += t.amount; }
    return { open, paid, rem: Math.max(0, open - paid), txs: txs.sort(sortTx), done: open > 0 && paid >= open };
  }
  function debtTotals() {
    let lend = 0, borrow = 0; const pl = new Set(), pb = new Set();
    for (const d of S.debts) { const s = debtState(d); if (s.rem > 0) { if (d.dir === 'lend') { lend += s.rem; pl.add(d.person.toLowerCase()); } else { borrow += s.rem; pb.add(d.person.toLowerCase()); } } }
    return { lend, borrow, nL: pl.size, nB: pb.size };
  }
  let debtTab = 'on';
  function renderDebt() {
    const DT = debtTotals();
    const list = S.debts.map(d => ({ d, s: debtState(d) })).filter(x => debtTab === 'on' ? x.s.rem > 0 : x.s.rem <= 0)
      .sort((a, b) => debtTab === 'on' ? ((a.d.due || '9999') .localeCompare(b.d.due || '9999') || b.s.rem - a.s.rem) : (b.d.created || 0) - (a.d.created || 0));
    return `<div class="pghead"><button class="ib back" data-back aria-label="Kembali">←</button><h1>🤝 Utang & Split</h1></div>
      <div class="grid2">
        <div class="card dsum lend" data-info="Total uang temanmu yang belum balik ke kamu"><small>📤 Piutang</small><b class="num">${fmtShort(DT.lend)}</b><em>${DT.nL ? `${DT.nL} orang utang ke kamu` : 'Nggak ada'}</em></div>
        <div class="card dsum borrow" data-info="Total utangmu yang belum dibayar"><small>📥 Utang</small><b class="num">${fmtShort(DT.borrow)}</b><em>${DT.nB ? `ke ${DT.nB} orang` : 'Bebas utang 🕊️'}</em></div>
      </div>
      <div class="dact">
        <button class="card funb" data-split><span>🍕</span><b>Split bill</b></button>
        <button class="card funb" data-newdebt="lend"><span>📤</span><b>Pinjamin</b></button>
        <button class="card funb" data-newdebt="borrow"><span>📥</span><b>Pinjam</b></button>
      </div>
      <div class="card">
        <div class="seg" id="dtab"><button data-dt="on" class="${debtTab === 'on' ? 'on' : ''}">Belum lunas</button><button data-dt="done" class="${debtTab === 'done' ? 'on' : ''}">Lunas</button></div>
        <ul class="dlist">${list.map(debtRow).join('') || `<div class="empty">${debtTab === 'on' ? 'Bebas utang-piutang 🕊️' : 'Belum ada yang lunas'}</div>`}</ul>
      </div>`;
  }
  function debtRow({ d, s }) {
    const over = d.due && s.rem > 0 && d.due < today();
    return `<li data-debt="${d.id}"><div class="av ${d.dir}">${initial(d.person)}</div>
      <div class="mid"><b>${esc(d.person)}</b><small>${d.dir === 'lend' ? 'utang ke kamu' : 'kamu utang'}${d.note ? ' · ' + esc(d.note) : ''}${d.due && s.rem > 0 ? ` · <span class="${over ? 'over' : ''}">${over ? 'lewat ' : 's/d '}${shortDate(d.due)}</span>` : ''}</small>
      ${s.paid > 0 && s.rem > 0 ? `<div class="dbar"><i style="width:${pct(s.paid, s.open)}%"></i></div>` : ''}</div>
      <div class="amt num ${d.dir}">${s.rem > 0 ? fmtShort(s.rem) : '✓'}</div></li>`;
  }
  const people = () => [...new Set(S.debts.map(d => d.person))];
  function debtForm(dir, d0) {
    let W = lastWallet();
    const L = dir === 'lend';
    dialog(`<h3>${d0 ? `+ Tambah pinjaman ${esc(d0.person)}` : L ? '📤 Pinjamin uang' : '📥 Pinjam uang'}</h3>
      ${d0 ? '' : `<label class="lbl">${L ? 'Siapa yang pinjam?' : 'Pinjam dari siapa?'}</label><input id="dfP" maxlength="30" list="dfPL" placeholder="Nama"><datalist id="dfPL">${people().map(p => `<option value="${esc(p)}">`).join('')}</datalist>`}
      <label class="lbl">Jumlah</label><input id="dfA" class="num" inputmode="numeric" placeholder="0">
      ${d0 ? '' : `<label class="lbl">Buat apa? (opsional)</label><input id="dfN" maxlength="50" placeholder="mis. bayar kos, tiket konser">`}
      <div class="row2"><div><label class="lbl">Tanggal</label><input type="date" id="dfD" value="${today()}"></div>${d0 ? '' : `<div><label class="lbl">Jatuh tempo</label><input type="date" id="dfDue"></div>`}</div>
      ${d0 || !L ? '' : `<label class="lbl">No. WhatsApp (opsional, buat nagih)</label><input id="dfWa" inputmode="tel" maxlength="16" placeholder="08xxxxxxxxxx">`}
      <div id="dfWbox"><label class="lbl">${L ? 'Uangnya keluar dari' : 'Uangnya masuk ke'}</label>${wPick(W, 'data-w')}</div>
      <label class="tgl"><input type="checkbox" id="dfNo"><span>Catatan lama, jangan ubah saldo dompet</span></label>
      <div class="err" id="dfE"></div>
      <div class="actions"><button class="btn ghost" data-x>Batal</button><button class="btn primary" data-ok>Simpan</button></div>`, bx => {
      moneyInput($('#dfA', bx)); bindPick(bx, 'data-w', v => W = v);
      $('#dfNo', bx).onchange = e => $('#dfWbox', bx).classList.toggle('hidden', e.target.checked);
      $('[data-x]', bx).onclick = () => d0 ? debtDetail(d0.id) : closeSheet('#dlg');
      $('[data-ok]', bx).onclick = () => {
        const amt = parseMoney($('#dfA', bx).value), person = d0 ? d0.person : capName($('#dfP', bx).value.trim());
        if (!person) { $('#dfE', bx).textContent = 'Isi namanya dulu.'; return; }
        if (!amt) { $('#dfE', bx).textContent = 'Isi jumlahnya dulu.'; return; }
        const d = d0 || { id: uid(), dir, person, note: $('#dfN', bx).value.trim(), due: $('#dfDue', bx).value || '', wa: L ? $('#dfWa', bx).value.trim() : '', created: Date.now() };
        if (!d0) S.debts.push(d);
        const noFlow = $('#dfNo', bx).checked;
        S.tx.push(Object.assign({ id: uid(), created: Date.now(), type: 'debt', cat: 'debt', debt: d.id, kind: 'open', dir: L ? -1 : 1, amount: amt, date: $('#dfD', bx).value || today(), source: '', note: '' }, noFlow ? { noFlow: true } : { wallet: W }));
        save(); closeSheet('#dlg'); render(); toast(L ? `Piutang ${person} ${fmt(amt)} dicatat` : `Utang ke ${person} ${fmt(amt)} dicatat`);
      };
    });
  }
  function waTagih(d, rem) {
    const msg = `Hai ${d.person}! 👋 Mau ngingetin${d.note ? ` soal ${d.note}` : ''} yang ${fmt(rem)} ya. Kalau udah ada, boleh transfer kapan aja 🙏 Makasih banyak!`;
    let ph = (d.wa || '').replace(/\D/g, ''); if (ph.startsWith('0')) ph = '62' + ph.slice(1);
    S.flags.tagih = true; save();
    window.open(`https://wa.me/${ph}?text=${encodeURIComponent(msg)}`, '_blank');
  }
  function debtDetail(id) {
    const d = debtOf(id); if (!d) return;
    const s = debtState(d), L = d.dir === 'lend';
    dialog(`<div class="dd-head"><div class="av big ${d.dir}">${initial(d.person)}</div><div><b>${esc(d.person)}</b><small>${L ? 'utang ke kamu' : 'kamu utang'}${d.note ? ' · ' + esc(d.note) : ''}${d.due ? ' · s/d ' + shortDate(d.due) : ''}</small></div></div>
      <div class="dd-nums"><div><small>Total</small><b class="num">${fmtShort(s.open)}</b></div><div><small>${L ? 'Sudah balik' : 'Sudah dibayar'}</small><b class="num">${fmtShort(s.paid)}</b></div><div><small>Sisa</small><b class="num ${s.rem ? d.dir : ''}">${s.rem ? fmtShort(s.rem) : 'Lunas 🎉'}</b></div></div>
      ${s.open ? `<div class="dbar big"><i style="width:${pct(Math.min(s.paid, s.open), s.open)}%"></i></div>` : ''}
      <ul class="dhist">${s.txs.map(t => `<li><span>${t.kind === 'open' ? '📝 Pinjam' : L ? '💸 Dibayar' : '✅ Kamu bayar'}</span><small>${shortDate(t.date)}${t.noFlow ? '' : ' · ' + walletOf(t.wallet).icon + ' ' + esc(walletOf(t.wallet).name)}</small><b class="num">${fmtShort(t.amount)}</b><button data-dtx="${t.id}" aria-label="Hapus catatan ini">✕</button></li>`).join('')}</ul>
      <div class="dd-act">
        ${s.rem > 0 && L ? `<button class="icb wa" data-wa aria-label="Tagih via WhatsApp">${IC_WA}</button>` : ''}
        <button class="btn ghost" data-more>+ Pinjaman</button>
        ${s.rem > 0 ? `<button class="btn primary" data-pay>${L ? 'Catat dibayar' : 'Bayar'}</button>` : ''}
      </div>
      <button class="link danger dd-del" data-del>Hapus catatan ${esc(d.person)}</button>`, bx => {
      const wa = $('[data-wa]', bx); if (wa) wa.onclick = () => waTagih(d, s.rem);
      $('[data-more]', bx).onclick = () => debtForm(d.dir, d);
      const pb = $('[data-pay]', bx); if (pb) pb.onclick = () => payDialog(d, s);
      $$('[data-dtx]', bx).forEach(x => x.onclick = () => { S.tx = S.tx.filter(t => t.id !== x.dataset.dtx); save(); render(); debtDetail(id); });
      $('[data-del]', bx).onclick = () => confirmDlg(`Hapus catatan ${d.person}?`, 'Semua riwayat pinjam & bayarnya ikut dihapus, saldo dompet kembali seperti sebelum dicatat.', 'Hapus', () => {
        S.tx = S.tx.filter(t => !(t.type === 'debt' && t.debt === d.id)); S.debts = S.debts.filter(x => x.id !== d.id); save(); render(); toast('Catatan dihapus');
      });
    });
  }
  function payDialog(d, s) {
    let W = lastWallet(); const L = d.dir === 'lend';
    dialog(`<h3>${L ? `💸 ${esc(d.person)} bayar` : `✅ Bayar ke ${esc(d.person)}`}</h3>
      <label class="lbl">Jumlah</label><input id="pyA" class="num" inputmode="numeric" value="${s.rem.toLocaleString('id-ID')}">
      <div class="chips"><button type="button" class="chip" data-full>Lunas ${fmtShort(s.rem)}</button><button type="button" class="chip" data-half>Setengah</button></div>
      <label class="lbl">${L ? 'Masuk ke' : 'Bayar pakai'}</label>${wPick(W, 'data-w')}
      <label class="lbl">Tanggal</label><input type="date" id="pyD" value="${today()}">
      <div class="err" id="pyE"></div>
      <div class="actions"><button class="btn ghost" data-x>Batal</button><button class="btn primary" data-ok>Simpan</button></div>`, bx => {
      moneyInput($('#pyA', bx)); bindPick(bx, 'data-w', v => W = v);
      $('[data-full]', bx).onclick = () => $('#pyA', bx).value = s.rem.toLocaleString('id-ID');
      $('[data-half]', bx).onclick = () => $('#pyA', bx).value = Math.round(s.rem / 2).toLocaleString('id-ID');
      $('[data-x]', bx).onclick = () => debtDetail(d.id);
      $('[data-ok]', bx).onclick = () => {
        const amt = parseMoney($('#pyA', bx).value);
        if (!amt) { $('#pyE', bx).textContent = 'Isi jumlahnya dulu.'; return; }
        if (amt > s.rem) { $('#pyE', bx).textContent = `Maksimal sisa ${fmt(s.rem)}.`; return; }
        S.tx.push({ id: uid(), created: Date.now(), type: 'debt', cat: 'debt', debt: d.id, kind: 'pay', dir: L ? 1 : -1, amount: amt, date: $('#pyD', bx).value || today(), wallet: W, source: '', note: '' });
        save(); render();
        if (amt === s.rem) { closeSheet('#dlg'); toast(L ? `🎉 ${d.person} lunas!` : `🕊️ Utang ke ${d.person} lunas!`, 3000); }
        else debtDetail(d.id);
      };
    });
  }
  // Split bill: bagi tagihan rame-rame → pengeluaranmu + piutang/utang otomatis
  function splitDialog() {
    const SP = { names: [], payer: 'me', mode: 'eq', W: lastWallet(), cat: 'makan' };
    const outCats = S.cats.out.filter(c => !c.saving);
    dialog(`<h3>🍕 Split bill</h3>
      <label class="lbl">Nama tagihan</label><input id="spT" maxlength="40" placeholder="mis. Nongkrong di Kopi Senja">
      <label class="lbl">Total tagihan</label><input id="spA" class="num" inputmode="numeric" placeholder="0">
      <label class="lbl">Kategori</label><select id="spC">${outCats.map(c => `<option value="${c.id}" ${c.id === SP.cat ? 'selected' : ''}>${c.icon} ${esc(c.name)}</option>`).join('')}</select>
      <label class="lbl">Bareng siapa aja?</label>
      <div class="sp-add"><input id="spN" maxlength="24" list="spNL" placeholder="Nama teman" enterkeyhint="done"><datalist id="spNL">${people().map(p => `<option value="${esc(p)}">`).join('')}</datalist><button type="button" class="btn primary" data-addn>+</button></div>
      <div class="chips" id="spNames"></div>
      <label class="lbl">Yang bayar duluan</label><div class="chips" id="spPay"></div>
      <div id="spWbox"><label class="lbl">Bayar pakai</label>${wPick(SP.W, 'data-w')}</div>
      <label class="lbl">Cara bagi</label><div class="seg" id="spMode"><button type="button" data-m="eq" class="on">⚖️ Rata</button><button type="button" data-m="cu">✏️ Atur sendiri</button></div>
      <div id="spPrev" class="sp-prev"></div>
      <div class="err" id="spE"></div>
      <div class="actions"><button class="btn ghost" data-x>Batal</button><button class="btn primary" data-ok>Simpan</button></div>`, bx => {
      const inpA = $('#spA', bx); moneyInput(inpA);
      bindPick(bx, 'data-w', v => SP.W = v);
      $('#spC', bx).onchange = e => SP.cat = e.target.value;
      const parts = () => ['Kamu', ...SP.names];
      const custom = {};
      const shares = () => {
        const total = parseMoney(inpA.value), P0 = parts();
        if (SP.mode === 'cu') return P0.map(p => parseMoney(custom[p] || ''));
        const base = Math.floor(total / P0.length / 100) * 100, rest = total - base * P0.length;
        const payerIdx = SP.payer === 'me' ? 0 : P0.indexOf(SP.payer);
        return P0.map((p, i) => base + (i === Math.max(0, payerIdx) ? rest : 0));
      };
      const drawNames = () => {
        $('#spNames', bx).innerHTML = SP.names.map(n => `<button type="button" class="chip on" data-rm="${esc(n)}">${esc(n)} ✕</button>`).join('') || '<span class="hint">Tambah minimal 1 teman</span>';
        $$('[data-rm]', bx).forEach(x => x.onclick = () => { SP.names = SP.names.filter(n => n !== x.dataset.rm); if (SP.payer === x.dataset.rm) SP.payer = 'me'; drawNames(); });
        $('#spPay', bx).innerHTML = ['me', ...SP.names].map(n => `<button type="button" class="chip ${SP.payer === n ? 'on' : ''}" data-py="${esc(n)}">${n === 'me' ? '🙋 Aku' : esc(n)}</button>`).join('');
        $$('[data-py]', bx).forEach(x => x.onclick = () => { SP.payer = x.dataset.py; drawNames(); });
        $('#spWbox', bx).classList.toggle('hidden', SP.payer !== 'me');
        drawPrev();
      };
      const drawPrev = () => {
        const total = parseMoney(inpA.value), sh = shares(), P0 = parts(), sum = sh.reduce((a, b) => a + b, 0);
        const payer = SP.payer === 'me' ? 'Kamu' : SP.payer;
        $('#spPrev', bx).innerHTML = (total && SP.names.length ? P0.map((p, i) => `<div class="sp-row"><span class="av sm ${i ? 'lend' : ''}">${initial(p)}</span><b>${esc(p)}</b>
          ${SP.mode === 'cu' ? `<input class="num" inputmode="numeric" data-cu="${esc(p)}" value="${custom[p] || ''}" placeholder="0">` : `<em class="num">${fmt(sh[i])}</em>`}
          <small>${p === payer ? 'bayar duluan' : SP.payer === 'me' ? 'utang ke kamu' : p === 'Kamu' ? `utang ke ${esc(payer)}` : ''}</small></div>`).join('')
          + (SP.mode === 'cu' ? `<div class="sp-sum ${sum === total ? 'ok' : ''}">${sum === total ? '✅ Pas' : sum < total ? `Kurang ${fmt(total - sum)}` : `Lebih ${fmt(sum - total)}`}</div>` : '') : '');
        $$('[data-cu]', bx).forEach(x => { moneyInput(x); x.oninput = () => { custom[x.dataset.cu] = x.value; const s2 = shares().reduce((a, b) => a + b, 0), el = $('.sp-sum', bx); if (el) { el.className = 'sp-sum' + (s2 === total ? ' ok' : ''); el.textContent = s2 === total ? '✅ Pas' : s2 < total ? `Kurang ${fmt(total - s2)}` : `Lebih ${fmt(s2 - total)}`; } }; });
      };
      const addName = () => {
        const n = capName($('#spN', bx).value.trim()); if (!n) return;
        if (n.toLowerCase() === 'kamu' || SP.names.some(x => x.toLowerCase() === n.toLowerCase())) { $('#spN', bx).value = ''; return; }
        SP.names.push(n); $('#spN', bx).value = ''; drawNames(); $('#spN', bx).focus();
      };
      $('[data-addn]', bx).onclick = addName;
      $('#spN', bx).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addName(); } };
      inpA.addEventListener('input', drawPrev);
      $$('#spMode [data-m]', bx).forEach(x => x.onclick = () => { SP.mode = x.dataset.m; $$('#spMode [data-m]', bx).forEach(y => y.classList.toggle('on', y === x)); drawPrev(); });
      $('[data-x]', bx).onclick = () => closeSheet('#dlg');
      drawNames();
      $('[data-ok]', bx).onclick = () => {
        const err = m => { $('#spE', bx).textContent = m; };
        const title = $('#spT', bx).value.trim() || 'Split bill', total = parseMoney(inpA.value);
        const pendingName = $('#spN', bx).value.trim(); if (pendingName) addName();
        if (!total) return err('Isi total tagihannya dulu.');
        if (!SP.names.length) return err('Tambah minimal 1 teman.');
        const sh = shares(), P0 = parts();
        if (sh.reduce((a, b) => a + b, 0) !== total) return err('Jumlah bagian belum pas sama total.');
        const splitId = uid(), date = today(), mine = sh[0], now = Date.now();
        const W = SP.payer === 'me' ? SP.W : lastWallet();
        if (mine) S.tx.push({ id: uid(), created: now, type: 'out', cat: SP.cat, amount: mine, date, wallet: W, method: walletOf(W).name, source: title, note: `Split ${P0.length} orang`, nature: defaultNature(SP.cat), splitId });
        const mk = (dir, person, amt, k) => {
          const d = { id: uid(), dir, person, note: title, due: '', wa: '', created: now + k, splitId };
          S.debts.push(d);
          S.tx.push({ id: uid(), created: now + k, type: 'debt', cat: 'debt', debt: d.id, kind: 'open', dir: dir === 'lend' ? -1 : 1, amount: amt, date, wallet: W, source: '', note: '', splitId });
        };
        if (SP.payer === 'me') P0.forEach((p, i) => { if (i && sh[i]) mk('lend', p, sh[i], i); });
        else if (mine) mk('borrow', SP.payer, mine, 1);
        save(); closeSheet('#dlg'); render();
        toast(SP.payer === 'me' ? `🍕 Beres! ${SP.names.length} teman utang ke kamu total ${fmtShort(total - mine)}` : `🍕 Beres! Kamu utang ${fmtShort(mine)} ke ${SP.payer}`, 3500);
      };
    });
  }

  /* ================= CHALLENGE & BADGE ================= */
  const IC_WA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.4-4.2A8.5 8.5 0 1 1 20.5 11.6z"/><path d="M9 9.2c.3 2.4 2.4 4.6 5 5.2l1.2-1.3 1.7.8"/></svg>';
  const isSpendTx = t => t.type === 'out' && !isSaving(t);
  const monthEnd = d => { const [y, m] = d.split('-').map(Number); return ymd(new Date(y, m, 0)); };
  const CHAL = {
    nojajan: { e: '🍩', name: 'Detox Jajan', days: 7, desc: '7 hari tanpa jajan & minuman kekinian', bad: t => isSpendTx(t) && ['jajan', 'minum'].includes(t.cat) },
    noojol: { e: '🚶', name: 'Jalan Kaki Era', days: 7, desc: '7 hari tanpa ojek online', bad: t => isSpendTx(t) && t.cat === 'ojol' },
    nohang: { e: '🛋️', name: 'Anak Rumahan', days: 14, desc: '14 hari tanpa pengeluaran nongkrong', bad: t => isSpendTx(t) && natureOf(t) === 'hang' },
    nocheckout: { e: '🛒', name: 'Anti Checkout', days: 14, desc: '14 hari tanpa belanja keinginan', bad: t => isSpendTx(t) && natureOf(t) === 'want' },
    kopi: { e: '☕', name: 'Kopi Seperlunya', days: 28, desc: 'Maks. 2× beli minuman per minggu, selama 4 minggu', week: 2, match: t => isSpendTx(t) && t.cat === 'minum' },
    catat: { e: '✍️', name: '21 Hari Kebiasaan', days: 21, desc: 'Catat keuangan 21 hari tanpa bolong', daily: true },
    hemat: { e: '📉', name: 'Hemat 20%', desc: 'Pengeluaran bulan ini maks. 80% dari bulan lalu', month: true },
    nabung52: { e: '🗓️', name: 'Nabung 52 Minggu', days: 364, desc: 'Minggu ke-n setor n × nominal pilihanmu', s52: true }
  };
  function evalChal(c) {
    const T = CHAL[c.tpl], td = today(), n = daysBetween(c.start, c.end);
    const day = Math.min(n, Math.max(1, daysBetween(c.start, td))), prog = Math.min(1, (day - 1) / n);
    const inWin = t => t.date >= c.start && t.date <= c.end && t.date <= td && !(t.date === c.start && (t.created || 0) < c.created);
    if (T.bad) {
      const v = S.tx.filter(t => inWin(t) && T.bad(t)).sort((a, b) => a.date.localeCompare(b.date))[0];
      if (v) return { st: 'fail', prog, why: `${catById('out', v.cat).name} ${fmtShort(v.amount)} (${shortDate(v.date)})` };
      if (td > c.end) return { st: 'done', prog: 1 };
      return { st: 'on', prog, label: `Hari ${day} dari ${n} · tahan ya 💪` };
    }
    if (T.week) {
      const hits = S.tx.filter(t => inWin(t) && T.match(t));
      for (let w = 0; w < 4; w++) { const a = addD(c.start, w * 7), b = addD(a, 6), k = hits.filter(t => t.date >= a && t.date <= b).length; if (k > T.week) return { st: 'fail', prog, why: `${k}× di minggu ke-${w + 1}` }; }
      if (td > c.end) return { st: 'done', prog: 1 };
      const wk = Math.min(3, Math.floor((day - 1) / 7)), a = addD(c.start, wk * 7), used = hits.filter(t => t.date >= a && t.date <= addD(a, 6)).length;
      return { st: 'on', prog, label: `Minggu ${wk + 1}/4 · jatah ${T.week - used}× lagi` };
    }
    if (T.daily) {
      let got = 0;
      for (let d = c.start; d <= c.end && d <= td; d = addD(d, 1)) { if (recorded(d)) got++; else if (d < td) return { st: 'fail', prog, why: `${shortDate(d)} bolong` }; }
      if (got >= n) return { st: 'done', prog: 1 };
      if (td > c.end) return { st: 'fail', prog, why: 'ada hari bolong' };
      return { st: 'on', prog: got / n, label: `${got}/${n} hari tercatat${recorded(td) ? ' · hari ini ✅' : ' · hari ini belum'}` };
    }
    if (T.month) {
      const spent = S.tx.filter(t => isSpendTx(t) && t.date >= c.start.slice(0, 8) + '01' && t.date <= c.end).reduce((a, t) => a + t.amount, 0);
      if (spent > c.limit) return { st: 'fail', prog, why: `keluar ${fmtShort(spent)}, jatah ${fmtShort(c.limit)}` };
      if (td > c.end) return { st: 'done', prog: 1 };
      return { st: 'on', prog: spent / c.limit, label: `Sisa jatah ${fmtShort(c.limit - spent)} · ${daysBetween(td, c.end)} hari lagi`, bar: 'spend' };
    }
    if (T.s52) {
      const saved = S.tx.filter(t => isSaving(t) && t.date >= c.start).reduce((a, t) => a + t.amount, 0), target = c.unit * 1378;
      const k = Math.min(52, Math.floor((daysBetween(c.start, td) - 1) / 7) + 1), need = c.unit * k * (k + 1) / 2;
      if (saved >= target) return { st: 'done', prog: 1 };
      if (td > c.end) return { st: 'fail', prog: saved / target, why: `terkumpul ${fmtShort(saved)} dari ${fmtShort(target)}` };
      return { st: 'on', prog: saved / target, label: `Minggu ${k}/52 · ${saved >= need ? '✅ on track' : `kurang ${fmtShort(need - saved)}`} · setor ${fmtShort(k * c.unit)} minggu ini` };
    }
    return { st: 'on', prog: 0, label: '' };
  }

  // Badge otomatis + badge dari challenge
  const cntTx = () => S.tx.filter(t => t.type !== 'init').length;
  const potTotal = () => [...potBalances().values()].reduce((a, b) => a + b, 0);
  const chalDone = k => S.chal.filter(c => c.status === 'done' && (!k || c.tpl === k)).length;
  function prevMonthUnderBudget() {
    const lim = S.targets && S.targets.spend; if (!(lim > 0)) return false;
    const d = new Date(); const a = ymd(new Date(d.getFullYear(), d.getMonth() - 1, 1)), b = ymd(new Date(d.getFullYear(), d.getMonth(), 0));
    const ls = S.tx.filter(t => t.date >= a && t.date <= b); if (ls.filter(isSpendTx).length < 5) return false;
    return ls.filter(isSpendTx).reduce((x, t) => x + t.amount, 0) <= lim;
  }
  const BADGES = [
    ['first', '🌱', 'Langkah Pertama', 'Catat transaksi pertamamu', () => cntTx() >= 1],
    ['tx100', '📒', 'Pencatat Sejati', '100 catatan keuangan', () => cntTx() >= 100],
    ['tx500', '🧮', 'Akuntan Dadakan', '500 catatan keuangan', () => cntTx() >= 500],
    ['streak7', '🔥', 'Seminggu Nyala', 'Api streak 7 hari', () => flameInfo().n >= 7],
    ['streak30', '☄️', 'Sebulan Konsisten', 'Api streak 30 hari', () => flameInfo().n >= 30],
    ['streak100', '👑', 'Streak Royalty', 'Api streak 100 hari', () => flameInfo().n >= 100],
    ['save1', '🐰', 'Nabung Pertama', 'Setor ke tabungan pertama kali', () => S.tx.some(isSaving)],
    ['save1m', '💎', 'Sejuta Pertama', 'Total tabungan tembus Rp1 juta', () => potTotal() >= 1e6],
    ['save10m', '🏆', 'Sultan Muda', 'Total tabungan tembus Rp10 juta', () => potTotal() >= 1e7],
    ['invest', '📈', 'Investor Muda', 'Mulai investasi', () => S.tx.some(t => isSaving(t) && t.cat === 'investasi')],
    ['family', '🤲', 'Anak Berbakti', 'Kirim uang ke orang tua', () => S.tx.some(t => t.type === 'out' && t.cat === 'ortu')],
    ['ninja', '🥷', 'Budget Ninja', 'Sebulan penuh di bawah target budget', prevMonthUnderBudget],
    ['wallet', '👛', 'Multi-Dompet', 'Pindah saldo antar dompet', () => S.tx.some(t => t.type === 'tf')],
    ['split', '🍕', 'Bendahara Tongkrongan', 'Split bill pertama', () => S.tx.some(t => t.splitId)],
    ['tagih', '💌', 'Penagih Elegan', 'Tagih piutang via WhatsApp', () => !!S.flags.tagih],
    ['balik', '🪃', 'Duit Balik', 'Piutangmu dilunasi teman', () => S.debts.some(d => d.dir === 'lend' && debtState(d).done)],
    ['bebas', '🕊️', 'Bebas Utang', 'Lunasi utangmu', () => S.debts.some(d => d.dir === 'borrow' && debtState(d).done)],
    ['kreator', '📸', 'Kreator Konten', 'Bagikan gambar ke story', () => !!S.flags.share],
    ['chal1', '🏅', 'Challenger', 'Selesaikan 1 challenge', () => chalDone() >= 1],
    ['chal5', '🎖️', 'Challenge Addict', 'Selesaikan 5 challenge', () => chalDone() >= 5]
  ].concat(Object.entries(CHAL).map(([k, T]) => ['ch_' + k, T.e, T.name, `Challenge: ${T.desc}`, () => chalDone(k) >= 1]));
  const badgeOf = id => BADGES.find(b => b[0] === id);

  // Cek progress challenge & badge (dipanggil saat render). Hasil baru dirayakan satu per satu.
  const celebQ = [];
  let progBusy = false;
  function checkProgress() {
    if (progBusy || !S.tx.length) return; progBusy = true;
    let changed = false; const fails = [];
    for (const c of S.chal) {
      if (c.status !== 'on' || !CHAL[c.tpl]) continue;
      const r = evalChal(c);
      if (r.st !== 'on') { c.status = r.st; c.at = today(); changed = true; if (r.st === 'fail') fails.push([c, r]); }
    }
    const fresh = [];
    for (const b of BADGES) { if (S.badges[b[0]]) continue; let ok = false; try { ok = b[4](); } catch (e) { } if (ok) { S.badges[b[0]] = today(); fresh.push(b); changed = true; } }
    if (!S.flags.badgeInit) {
      S.flags.badgeInit = true; changed = true;
      if (fresh.length) setTimeout(() => toast(`🏆 Kamu sudah punya ${fresh.length} badge! Cek di Challenge`, 3500), 1200);
    } else if (fresh.length > 2) {
      celebQ.push(fresh[0]);
      setTimeout(() => toast(`🏆 +${fresh.length - 1} badge lainnya! Cek di Challenge`, 3500), 2500);
    } else fresh.forEach(b => celebQ.push(b));
    if (changed) save();
    fails.forEach(([c, r]) => setTimeout(() => toast(`😮‍💨 ${CHAL[c.tpl].name} gagal: ${r.why}. Coba lagi yuk!`, 4500), 900));
    progBusy = false;
    if (celebQ.length && !document.querySelector('.bcel')) setTimeout(nextCeleb, 700);
  }
  function nextCeleb() { const b = celebQ.shift(); if (b) showBadge(b, true); }
  function showBadge(b, isNew) {
    document.querySelectorAll('.bcel').forEach(x => x.remove());
    const got = S.badges[b[0]];
    const el = document.createElement('div'); el.className = 'appr bcel';
    el.innerHTML = `<div class="ap-card bc-card"><div class="bc-ring ${got ? '' : 'off'}"><span>${b[1]}</span></div>
      <small class="bc-k">${isNew ? 'BADGE UNLOCKED' : got ? 'BADGE' : 'BELUM KEBUKA 🔒'}</small><b>${esc(b[2])}</b><p>${esc(b[3])}</p>
      ${got ? `<small class="bc-d">Didapat ${shortDate(got, true)}</small>${shareIcons('data-bsh', 'data-bsv')}` : ''}</div>${isNew ? '<i></i>'.repeat(18) : ''}`;
    document.body.appendChild(el);
    if (isNew && navigator.vibrate) navigator.vibrate([30, 40, 30]);
    const close = () => { el.classList.add('out'); setTimeout(() => { el.remove(); nextCeleb(); }, 300); };
    el.onclick = e => {
      const fn = `Dompetku-Badge-${b[2].replace(/\s+/g, '-')}.png`;
      if (e.target.closest('[data-bsh]')) return shareCanvas(badgeStory(b), fn, true);
      if (e.target.closest('[data-bsv]')) return shareCanvas(badgeStory(b), fn, false);
      close();
    };
  }
  function badgeStory(b) {
    const { c, g } = storyBase();
    const gr = g.createRadialGradient(540, 760, 40, 540, 760, 330); gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 300, 1080, 900);
    g.beginPath(); g.arc(540, 760, 230, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,.10)'; g.fill(); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,.45)'; g.stroke();
    g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = `230px ${FONT}`; g.fillText(b[1], 540, 840);
    g.font = `800 44px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText('BADGE UNLOCKED', 540, 1130);
    g.font = `900 96px ${FONT}`; g.fillStyle = '#fff'; wrap(g, b[2], 540, 1250, 900, 104, 'center');
    g.font = `500 40px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.75)'; wrap(g, b[3], 540, 1420, 820, 52, 'center');
    g.font = `600 36px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText(`${S.ui.name || 'Aku'} · ${shortDate(S.badges[b[0]] || today(), true)}`, 540, 1600);
    storyFooter(g); return c;
  }

  function renderChal() {
    const act = S.chal.filter(c => c.status === 'on'), hist = S.chal.filter(c => c.status !== 'on');
    const earned = BADGES.filter(b => S.badges[b[0]]).length;
    return `<div class="pghead"><button class="ib back" data-back aria-label="Kembali">←</button><h1>🏆 Challenge</h1></div>
      ${act.length ? `<div class="card"><div class="card-head"><h2>Lagi jalan 🔥</h2></div>${act.map(chalCard).join('')}</div>` : ''}
      <div class="card"><div class="card-head"><h2>Tantang dirimu</h2></div>
        <div class="chgrid">${Object.entries(CHAL).filter(([k]) => !act.some(c => c.tpl === k)).map(([k, T]) => `<button class="chopt" data-chal="${k}"><span>${T.e}</span><b>${esc(T.name)}</b><small>${esc(T.desc)}</small><em>${T.month ? 's/d akhir bulan' : T.s52 ? '1 tahun' : T.days + ' hari'}</em></button>`).join('')}</div></div>
      <div class="card"><div class="card-head"><h2>Badge 🎖️</h2><span class="hint0">${earned}/${BADGES.length}</span></div>
        <div class="bgrid">${BADGES.map(b => `<button class="bdg ${S.badges[b[0]] ? 'on' : ''}" data-badge="${b[0]}"><span>${b[1]}</span><small>${esc(b[2])}</small></button>`).join('')}</div></div>
      ${hist.length ? `<div class="card"><div class="card-head"><h2>Riwayat</h2><span class="hint0">✅ ${hist.filter(c => c.status === 'done').length} · ❌ ${hist.filter(c => c.status === 'fail').length}</span></div>
        <ul class="chist">${hist.slice(-8).reverse().map(c => `<li><span>${CHAL[c.tpl] ? CHAL[c.tpl].e : '🏁'}</span><div><b>${esc(CHAL[c.tpl] ? CHAL[c.tpl].name : c.tpl)}</b><small>${shortDate(c.start)} – ${shortDate(c.at || c.end)}</small></div><em>${c.status === 'done' ? '✅' : c.status === 'quit' ? '🏳️' : '❌'}</em></li>`).join('')}</ul></div>` : ''}`;
  }
  function chalCard(c) {
    const T = CHAL[c.tpl], r = evalChal(c);
    return `<div class="chcard"><span class="e">${T.e}</span><div class="mid"><b>${esc(T.name)}</b><small>${esc(r.label || '')}</small>
      <div class="dbar ${r.bar === 'spend' ? 'warnbar' : ''}"><i style="width:${Math.max(3, Math.round(r.prog * 100))}%"></i></div></div>
      <button class="quit" data-quit="${c.id}" aria-label="Menyerah">✕</button></div>`;
  }
  function startChal(k) {
    const T = CHAL[k]; let unit = 5000;
    let lim = 0;
    if (T.month) {
      const d = new Date(), a = ymd(new Date(d.getFullYear(), d.getMonth() - 1, 1)), b = ymd(new Date(d.getFullYear(), d.getMonth(), 0));
      const prev = S.tx.filter(t => isSpendTx(t) && t.date >= a && t.date <= b).reduce((x, t) => x + t.amount, 0);
      if (!prev) return toast('Butuh data pengeluaran bulan lalu dulu 📅', 3000);
      lim = Math.round(prev * .8 / 1000) * 1000;
    }
    dialog(`<div class="ch-intro"><span>${T.e}</span><h3>${esc(T.name)}</h3><p>${esc(T.desc)}</p></div>
      ${T.s52 ? `<label class="lbl">Nominal dasar per minggu</label><div class="chips" id="u52">${[1000, 2000, 5000, 10000, 20000].map(u => `<button type="button" class="chip ${u === unit ? 'on' : ''}" data-u="${u}">${fmtShort(u)}</button>`).join('')}</div>
        <p class="hint" id="u52t"></p>` : ''}
      ${T.month ? `<p class="hint">Jatah pengeluaran bulan ini: <b class="num">${fmt(lim)}</b> (80% bulan lalu)</p>` : ''}
      ${T.bad || T.week ? '<p class="hint">Pengeluaran yang sudah dicatat sebelum mulai nggak dihitung kok 😉</p>' : ''}
      <div class="actions"><button class="btn ghost" data-x>Nanti</button><button class="btn primary" data-ok>Gas mulai! 🚀</button></div>`, bx => {
      const u52 = () => { const t = $('#u52t', bx); if (t) t.innerHTML = `Minggu 1 setor ${fmt(unit)}, minggu 52 setor ${fmt(unit * 52)}. Total setahun <b>${fmt(unit * 1378)}</b> 🎯`; };
      u52(); bindPick(bx, 'data-u', v => { unit = +v; u52(); });
      $('[data-x]', bx).onclick = () => closeSheet('#dlg');
      $('[data-ok]', bx).onclick = () => {
        const st = today();
        S.chal.push({ id: uid(), tpl: k, start: st, end: T.month ? monthEnd(st) : addD(st, (T.days || 7) - 1), created: Date.now(), status: 'on', unit: T.s52 ? unit : undefined, limit: T.month ? lim : undefined });
        save(); closeSheet('#dlg'); render(); toast(`${T.e} ${T.name} dimulai. Semangat!`);
      };
    });
  }


  /* ================= CATAT PAKAI SUARA / KALIMAT ================= */
  const IC_MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>';
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let VQ = [], vRec = null;
  function vParse(text) {
    if (!window.VOICE) return { items: [] };
    return VOICE.parse(text, { cats: S.cats, wallets: S.wallets, today: today(), defWallet: lastWallet(), mem: S.vmem || {} });
  }
  function openVoice(autoStart = true) {
    VQ = [];
    dialog(`<div class="vc">
      <h3>🎙️ Ngomong aja</h3>
      <button type="button" class="vmic" id="vMic" aria-label="Mulai rekam">${IC_MIC}</button>
      <div class="vlive" id="vLive">${SR ? 'Tap mic, terus sebut pengeluaranmu' : 'Ketik kayak lagi chat 👇'}</div>
      <div class="vex" id="vEx">"Makan bakso 15 ribu sama es teh 5 ribu pakai GoPay"</div>
      <div class="vtype"><input id="vTxt" placeholder="…atau ketik di sini" enterkeyhint="send" autocomplete="off"><button type="button" id="vGo" aria-label="Proses">→</button></div>
      <div id="vRes"></div>
    </div>`, bx => {
      $('#vMic', bx).onclick = () => vRec ? vRec.stop() : startRec();
      const go = () => { const t = $('#vTxt', bx).value.trim(); if (!t) return; $('#vTxt', bx).value = ''; handleVoiceText(t); };
      $('#vGo', bx).onclick = go;
      $('#vTxt', bx).onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go(); } };
      if (!SR) $('#vMic', bx).classList.add('off');
      if (autoStart && SR && navigator.onLine) setTimeout(startRec, 250);
      else if (SR && !navigator.onLine) vNote('Rekam suara butuh internet. Ketik aja, atau pakai 🎤 di keyboard HP-mu');
    });
    // berhenti merekam kalau lembar ditutup
    const bg = $('#dlg'); const obs = new MutationObserver(() => { if (!bg.classList.contains('show')) { obs.disconnect(); if (vRec) try { vRec.abort(); } catch (e) { } } }); obs.observe(bg, { attributes: true, attributeFilter: ['class'] });
  }
  const vNote = (m, cls) => { const el = $('#vLive'); if (el) { el.textContent = m; el.className = 'vlive' + (cls ? ' ' + cls : ''); } };
  function startRec() {
    if (!SR) return vNote('HP ini belum dukung rekam suara di aplikasi. Ketik aja ya 👇');
    if (!navigator.onLine) return vNote('Rekam suara butuh internet. Ketik aja, atau pakai 🎤 di keyboard HP-mu');
    let finalTxt = '', gotAny = false;
    try {
      vRec = new SR(); vRec.lang = 'id-ID'; vRec.interimResults = true; vRec.continuous = false; vRec.maxAlternatives = 1;
    } catch (e) { vRec = null; return vNote('Mic nggak bisa dipakai. Ketik aja ya 👇'); }
    const mic = $('#vMic'); if (mic) mic.classList.add('on');
    vNote('Dengerin… 👂', 'listen'); const ex = $('#vEx'); if (ex) ex.classList.add('hidden');
    vRec.onresult = e => {
      let txt = ''; finalTxt = '';
      for (let i = 0; i < e.results.length; i++) { txt += e.results[i][0].transcript; if (e.results[i].isFinal) finalTxt += e.results[i][0].transcript; }
      gotAny = true; vNote(`“${txt}”`, 'heard');
    };
    vRec.onerror = e => {
      const m = { 'not-allowed': 'Izin mic ditolak. Aktifkan izin mikrofon buat Dompetku di pengaturan HP', 'service-not-allowed': 'Izin mic ditolak. Aktifkan izin mikrofon buat Dompetku di pengaturan HP', network: 'Butuh internet buat dengerin suara. Ketik aja ya 👇', 'no-speech': 'Nggak kedengeran apa-apa 🤔 Tap mic & coba lagi', 'audio-capture': 'Mic nggak ketemu. Ketik aja ya 👇' }[e.error];
      if (m) vNote(m, 'warn');
    };
    vRec.onend = () => {
      vRec = null; const mc = $('#vMic'); if (mc) mc.classList.remove('on');
      const t = (finalTxt || ($('#vLive') && gotAny ? $('#vLive').textContent.replace(/[“”]/g, '') : '')).trim();
      if (t) handleVoiceText(t);
      else if ($('#vLive') && $('#vLive').classList.contains('listen')) vNote('Tap mic & sebut pengeluaranmu');
    };
    try { vRec.start(); } catch (e) { vRec = null; vNote('Mic lagi sibuk, coba lagi ya'); }
  }
  function handleVoiceText(t) {
    const r = vParse(t);
    if (!r.items.length) { vNote(`“${t}” — nominalnya belum ketangkep 🤔 Coba: "kopi 20 ribu"`, 'warn'); return; }
    r.items.forEach(it => { it.k = uid(); it.sug = it.cat; VQ.push(it); });
    vNote(`“${t}”`, 'heard');
    drawVQ();
  }
  function drawVQ() {
    const box = $('#vRes'); if (!box) return;
    if (!VQ.length) { box.innerHTML = ''; return; }
    const dates = [...new Set(VQ.map(x => x.date))], date = dates.length === 1 ? dates[0] : today();
    const catOpts = (type, sel) => S.cats[type].map(c => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${c.icon} ${esc(c.name)}</option>`).join('');
    const wOpts = sel => S.wallets.map(w => `<option value="${w.id}" ${w.id === sel ? 'selected' : ''}>${w.icon} ${esc(w.name)}</option>`).join('');
    box.innerHTML = `<div class="vq-head"><b>${VQ.length} catatan</b><label class="vdate">${dates.length > 1 ? 'Semua:' : '📅'} <input type="date" id="vDate" value="${date}"></label></div>
      ${VQ.map(it => {
        const c = it.type === 'tf' ? { icon: '⇄', name: 'Pindah saldo' } : it.type === 'wd' ? { icon: '↩️', name: 'Tarik ' + catById('out', it.cat).name } : catById(it.type, it.cat);
        const pot = it.fromSav ? catById('out', it.fromSav) : null;
        return `<div class="vi ${it.type}" data-k="${it.k}">
          <div class="vi-top"><span class="vi-ic">${c.icon}</span>
            <input class="vi-src" value="${esc(it.source)}" placeholder="${esc(c.name)}" maxlength="40">
            <input class="vi-amt num" inputmode="numeric" value="${it.amount.toLocaleString('id-ID')}">
            <button type="button" class="vi-x" aria-label="Hapus">✕</button></div>
          <div class="vi-bot">${it.type === 'tf'
            ? `<select class="vi-w">${wOpts(it.wallet)}</select><span class="vi-arrow">→</span><select class="vi-to">${wOpts(it.to)}</select>`
            : it.type === 'wd' ? `<span class="vi-tag in">↩️ ${esc(catById('out', it.cat).name)}</span><span class="vi-arrow">→</span><select class="vi-w">${wOpts(it.wallet)}</select>`
            : pot ? `<span class="vi-tag">💸 Keluar</span><select class="vi-c">${catOpts('out', it.cat)}</select><button type="button" class="vi-pot" data-unpot>dari ${pot.icon} ${esc(pot.name)} ✕</button>`
            : `<span class="vi-tag ${it.type}">${it.type === 'in' ? '💰 Masuk' : '💸 Keluar'}</span><select class="vi-c">${catOpts(it.type, it.cat)}</select><select class="vi-w">${wOpts(it.wallet)}</select>`}</div>
          ${dates.length > 1 || it.date !== today() ? `<label class="vi-day">📅 ${esc(it.date === today() ? 'Hari ini' : it.date === addD(today(), -1) ? 'Kemarin' : fmtDay(it.date))}<input type="date" class="vi-dt" value="${it.date}"></label>` : ''}
        </div>`; }).join('')}
      <div class="actions"><button type="button" class="btn ghost" data-vmore>${SR ? '🎙️ Tambah' : '✕ Kosongkan'}</button><button type="button" class="btn primary" data-vsave>Simpan ${VQ.length > 1 ? 'semua ' : ''}✓</button></div>`;
    const find = el => VQ.find(x => x.k === el.closest('.vi').dataset.k);
    $$('.vi-src', box).forEach(el => el.oninput = () => { find(el).source = el.value; });
    $$('.vi-amt', box).forEach(el => { moneyInput(el); el.addEventListener('input', () => { find(el).amount = parseMoney(el.value); }); });
    $$('.vi-c', box).forEach(el => el.onchange = () => { const it = find(el); it.cat = el.value; it.nature = null; $('.vi-ic', el.closest('.vi')).textContent = catById(it.type, it.cat).icon; });
    $$('.vi-w', box).forEach(el => el.onchange = () => { find(el).wallet = el.value; });
    $$('.vi-to', box).forEach(el => el.onchange = () => { find(el).to = el.value; });
    $$('[data-unpot]', box).forEach(el => el.onclick = () => { delete find(el).fromSav; drawVQ(); });
    $$('.vi-tag', box).forEach(el => el.onclick = () => { const it = find(el); if (it.type === 'wd' || it.fromSav) return; it.type = it.type === 'in' ? 'out' : 'in'; it.cat = it.type === 'in' ? 'lain-in' : 'lain-out'; if (!S.cats[it.type].some(c => c.id === it.cat)) it.cat = S.cats[it.type][0].id; it.nature = null; drawVQ(); });
    $$('.vi-x', box).forEach(el => el.onclick = () => { VQ = VQ.filter(x => x !== find(el)); drawVQ(); });
    $('#vDate', box).onchange = e => { VQ.forEach(it => it.date = e.target.value || today()); drawVQ(); };
    $$('.vi-dt', box).forEach(el => el.onchange = () => { find(el).date = el.value || today(); drawVQ(); });
    $('[data-vmore]', box).onclick = () => { if (SR) startRec(); else { VQ = []; drawVQ(); } };
    $('[data-vsave]', box).onclick = saveVQ;
  }
  function saveVQ() {
    const ok = VQ.filter(it => it.amount > 0 && (it.type !== 'tf' || it.wallet !== it.to));
    if (!ok.length) return toast('Belum ada yang bisa disimpan');
    const now = Date.now(); S.vmem = S.vmem || {};
    ok.forEach((it, i) => {
      if (it.type === 'wd') { S.tx.push({ id: uid(), created: now + i, type: 'wd', cat: it.cat, amount: it.amount, date: it.date, wallet: it.wallet, method: walletOf(it.wallet).name, source: it.source || '', note: '', voice: true }); return; }
      if (it.type === 'tf') { S.tx.push({ id: uid(), created: now + i, type: 'tf', cat: 'tf', amount: it.amount, wallet: it.wallet, to: it.to, date: it.date, note: it.source || '', fee: 0, source: '', voice: true }); return; }
      const rec = { id: uid(), created: now + i, type: it.type, cat: it.cat, amount: it.amount, date: it.date, wallet: it.wallet, method: walletOf(it.wallet).name, source: it.source || '', note: '', voice: true };
      if (it.type === 'out' && !catById('out', it.cat).saving) rec.nature = it.nature || defaultNature(it.cat);
      if (it.type === 'out' && it.fromSav && !catById('out', it.cat).saving) { rec.fromSav = it.fromSav; delete rec.wallet; rec.method = ''; }
      S.tx.push(rec);
      // belajar dari koreksi kategori: kata di keterangan → kategori pilihan pengguna
      if (it.cat !== it.sug && it.source) it.source.toLowerCase().split(/\s+/).filter(w => w.length > 2).forEach(w => S.vmem[w] = it.type + ':' + it.cat);
    });
    const keys = Object.keys(S.vmem); if (keys.length > 300) keys.slice(0, keys.length - 300).forEach(k => delete S.vmem[k]);
    safeSet('dompetku-lastWallet', ok[ok.length - 1].wallet);
    save(); closeSheet('#dlg'); render();
    if (ok.some(it => it.type === 'out')) checkPaceNotify();
    setTimeout(checkFlameLevelUp, 400);
    const outSum = ok.filter(x => x.type === 'out').reduce((a, x) => a + x.amount, 0);
    toast(`✅ ${ok.length} catatan tersimpan${outSum ? ` · keluar ${fmtShort(outSum)}` : ''}`, 3000);
  }

  /* ---------- Ekspor Excel ---------- */
  function exportDialog() {
    dialog(`<h3>📗 Ekspor ke Excel</h3><p>Pilih rentang data yang ingin diekspor.</p>
      <div class="seg" id="exSeg">
        <button type="button" data-r="cur" class="on">${esc(periodName())}</button>
        <button type="button" data-r="all">Semua data</button>
      </div>
      <p style="font-size:12px;color:var(--muted)">Isi file: sheet <b>Transaksi</b>, <b>Per Kategori</b>, <b>Bulanan</b>, <b>Saldo Tabungan</b>, <b>Anggaran</b>, <b>Dompet</b>, dan <b>Utang-Piutang</b>. Angka tersimpan sebagai angka sehingga bisa langsung dijumlah, difilter, atau dibuat PivotTable.</p>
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
      const c = catById(t.type, t.cat), dO = t.type === 'debt' ? (debtOf(t.debt) || { person: '?', dir: 'lend', note: '' }) : null;
      const flow = walletFlow(t);
      return {
        'Tanggal': toDate(t.date), 'Bulan': t.date.slice(0, 7),
        'Jenis': t.type === 'init' ? 'Saldo Awal' : t.type === 'in' ? 'Pemasukan' : t.type === 'wd' ? 'Tarik Tabungan' : t.type === 'tf' ? 'Pindah Saldo' : t.type === 'adj' ? 'Koreksi Saldo'
          : dO ? (dO.dir === 'lend' ? (t.kind === 'open' ? 'Piutang (pinjamin)' : 'Piutang dibayar') : (t.kind === 'open' ? 'Utang (pinjam)' : 'Bayar utang')) : (c.saving ? 'Setor Tabungan' : 'Pengeluaran'),
        'Kategori': t.type === 'wd' ? catById('out', t.cat).name : t.type === 'tf' ? `${walletOf(t.wallet).name} → ${walletOf(t.to).name}` : dO ? dO.person + (dO.note ? ' · ' + dO.note : '') : c.name,
        'Sifat': t.type === 'out' && !c.saving ? NATURE[natureOf(t)].label : '',
        'Dibayar pakai': t.type === 'out' && !c.saving ? (t.fromSav ? 'Tabungan: ' + catById('out', t.fromSav).name : 'Uang harian') : '',
        'Sumber / Keterangan': t.source || '', 'Dompet': t.type === 'tf' ? '' : flow.length ? walletOf(flow[0][0]).name : '',
        'Jumlah': t.amount,
        'Efek ke sisa uang': flow.reduce((a, f) => a + f[1], 0),
        'Efek ke tabungan': t.type === 'init' ? (t.cat === 'cash' ? 0 : t.amount) : ['tf', 'debt', 'adj'].includes(t.type) ? 0 : isSaving(t) ? t.amount : -wdAmt(t),
        'Catatan': t.note || ''
      };
    });
    const ws1 = XLSX.utils.json_to_sheet(rows, { cellDates: true, header: ['Tanggal', 'Bulan', 'Jenis', 'Kategori', 'Sifat', 'Dibayar pakai', 'Sumber / Keterangan', 'Dompet', 'Jumlah', 'Efek ke sisa uang', 'Efek ke tabungan', 'Catatan'] });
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

    // 6. Dompet & 7. Utang-piutang
    const wb2 = walletBalances(range[1] < '9999' ? range[1] : '9999-12-31');
    const ws6 = XLSX.utils.aoa_to_sheet([['Dompet', 'Saldo'], ...S.wallets.map(w => [w.name, wb2.get(w.id) || 0]), ['Total', [...wb2.values()].reduce((a, b) => a + b, 0)]]);
    for (let i = 2; i <= S.wallets.length + 2; i++) if (ws6['B' + i]) ws6['B' + i].z = NUM;
    ws6['!cols'] = [{ wch: 18 }, { wch: 16 }];
    XLSX.utils.book_append_sheet(wb, ws6, 'Dompet');
    if (S.debts.length) {
      const ws7 = XLSX.utils.aoa_to_sheet([['Nama', 'Jenis', 'Keperluan', 'Total', 'Sudah dibayar', 'Sisa', 'Jatuh tempo', 'Status'],
        ...S.debts.map(d => { const st = debtState(d); return [d.person, d.dir === 'lend' ? 'Piutang (dia utang ke kamu)' : 'Utang (kamu utang)', d.note || '', st.open, st.paid, st.rem, d.due || '', st.rem > 0 ? 'Belum lunas' : 'Lunas']; })]);
      for (let i = 2; i <= S.debts.length + 1; i++) for (const col of 'DEF') if (ws7[col + i]) ws7[col + i].z = NUM;
      ws7['!cols'] = [{ wch: 16 }, { wch: 26 }, { wch: 22 }, { wch: 12 }, { wch: 14 }, { wch: 12 }, { wch: 12 }, { wch: 12 }];
      XLSX.utils.book_append_sheet(wb, ws7, 'Utang-Piutang');
    }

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
  async function deliver(blob, name, mime, share, keep) {
    if (share) {
      try {
        const file = new File([blob], name, { type: mime });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title: name });
          if (!keep) closeSheet('#dlg'); return;
        }
      } catch (e) { if (e.name === 'AbortError') return; }
      toast('Berbagi tidak didukung, file diunduh');
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    if (!keep) closeSheet('#dlg');
    toast(`${name} disimpan ke folder Download`);
  }

  /* ---------- Cadangan ---------- */
  function backup() {
    const blob = new Blob([JSON.stringify({ app: 'dompetku', exported: new Date().toISOString(), data: S })], { type: 'application/json' });
    dialog(`<h3>💾 Cadangkan data</h3><p>${S.tx.length} transaksi akan disimpan sebagai satu file .json. Simpan di Google Drive / kirim ke diri sendiri agar aman.</p>
      <div class="actions"><button class="btn ghost" data-share>Bagikan…</button><button class="btn primary" data-dl>Unduh</button></div>`, b => {
      const name = `Dompetku_cadangan_${today()}.json`;
      const mark = () => { S.lastBackup = today(); save(); if (view === 'more') setTimeout(render, 600); };
      $('[data-dl]', b).onclick = () => { mark(); deliver(blob, name, 'application/json', false); };
      $('[data-share]', b).onclick = () => { mark(); deliver(blob, name, 'application/json', true); };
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
        S = Object.assign(freshState(), d); S.migr = d.migr || 0; if (!d.wallets) S.wallets = []; migrate(); save(); render(); toast('Data berhasil dipulihkan');
      });
    } catch (err) { toast('File cadangan tidak valid'); }
  });

  /* ---------- Data contoh ---------- */
  function demo() {
    const rnd = (a, b) => Math.round((a + Math.random() * (b - a)) / 500) * 500;
    const pick = a => a[Math.floor(Math.random() * a.length)];
    const hangSrc = /Kopi Kenangan|Janji Jiwa|Martabak|Bioskop|Konser|Cafe|Kafe|Sushi|Bar/;
    const WM = { 'Tunai': 'cash', 'QRIS': 'gopay', 'E-Wallet': 'gopay', 'Rekening Bank': 'bank', 'Kartu Kredit': 'bank' };
    const has = id => S.wallets.some(w => w.id === id) ? id : S.wallets[0].id;
    const add = (type, cat, amount, date, source, method) => S.tx.push(Object.assign({ id: uid(), created: Date.now() + S.tx.length, type, cat, amount, date, source, method, note: '', wallet: has(WM[method] || 'cash') },
      type === 'out' && !catById('out', cat).saving ? { nature: ['fashion', 'tiket', 'liburan'].includes(cat) ? 'want' : cat === 'hiburan' || hangSrc.test(source) || (cat === 'ojol' && Math.random() > .5) ? 'hang' : 'primer' } : {}));
    for (let k = 5; k >= 0; k--) {
      const base = new Date(now.getFullYear(), now.getMonth() - k, 1);
      const y = base.getFullYear(), m = base.getMonth();
      const last = k === 0 ? now.getDate() : new Date(y, m + 1, 0).getDate();
      const d = n => ymd(new Date(y, m, Math.min(n, last)));
      const i0 = S.tx.length;
      add('in', 'gaji', 11000000, d(1), 'PT Maju Jaya', 'Rekening Bank');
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
      // top up e-wallet & tarik tunai dari bank tiap awal bulan
      for (const w of ['gopay', 'cash']) {
        const need = S.tx.slice(i0).filter(t => t.type === 'out' && t.wallet === has(w)).reduce((a, t) => a + t.amount, 0);
        if (need && has(w) !== has('bank')) S.tx.push({ id: uid(), created: Date.now() + S.tx.length, type: 'tf', cat: 'tf', wallet: has('bank'), to: has(w), amount: Math.ceil(need / 100000) * 100000, date: d(1), note: w === 'cash' ? 'Tarik tunai ATM' : 'Top up', fee: 0, source: '' });
      }
    }
    // contoh piutang dari split bill
    const sd = ymd(new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - 3)));
    ['Raka', 'Nadia'].forEach((p, i) => { const id = uid(); S.debts.push({ id, dir: 'lend', person: p, note: 'Nongkrong Kopi Senja', due: '', wa: '', created: Date.now() + i, splitId: 'demo' });
      S.tx.push({ id: uid(), created: Date.now() + 9000 + i, type: 'debt', cat: 'debt', debt: id, kind: 'open', dir: -1, amount: 85000, date: sd, wallet: has('gopay'), source: '', note: '', splitId: 'demo' }); });
    S.tx.push({ id: uid(), created: Date.now() + 8999, type: 'out', cat: 'makan', amount: 85000, date: sd, wallet: has('gopay'), method: 'GoPay', source: 'Nongkrong Kopi Senja', note: 'Split 3 orang', nature: 'hang', splitId: 'demo' });
    const dd = ymd(new Date(now.getFullYear(), now.getMonth(), Math.max(1, now.getDate() - 1)));
    S.tx.push({ id: uid(), created: Date.now() + 9999, type: 'out', cat: 'servis', amount: 350000, date: dd, source: 'Ganti ban motor', method: 'Tunai', note: '', fromSav: 'tabungan' });
    S.tx.push({ id: uid(), created: Date.now() + 10000, type: 'wd', cat: 'tabungan', amount: 200000, date: today(), source: 'Biaya hidup akhir bulan', method: '', note: '', wallet: has('cash') });
    if (!S.targets.save && !S.targets.spend) S.targets = { save: 2500000, spend: 9000000 };
    if (!Object.keys(S.budgets).length) Object.assign(S.budgets, { makan: 1000000, minum: 400000, jajan: 250000, transport: 250000, hiburan: 200000 });
    save(); go('home'); toast('Data contoh ditambahkan');
  }

  /* ---------- Binding per tampilan ---------- */
  function bindView() {
    const v = $('#view');
    $$('.tx', v).forEach(el => el.onclick = () => openAny(S.tx.find(x => x.id === el.dataset.id)));
    $$('[data-go]', v).forEach(el => el.onclick = () => { histFilter = { type: el.dataset.type || 'all', cat: null, q: '' }; go(el.dataset.go); });
    $$('.rank li[data-cat]', v).forEach(el => el.onclick = () => { histFilter = { type: el.dataset.type, cat: el.dataset.cat, q: '' }; go('history'); });
    if (view === 'home' || view === 'stats') {
      $$('[data-st]', v).forEach(el => el.onclick = () => { statsTab = el.dataset.st; render(); });
      $$('[data-bcat]', v).forEach(el => el.onclick = () => editBudget(el.dataset.bcat));
      const rb = $('#recapBtn'); if (rb) rb.onclick = recap;
      const sb = $('#streakBtn');
      if (sb) {
        let lpT = null, lpFired = false;
        sb.addEventListener('pointerdown', () => { lpFired = false; sb.classList.add('pressing'); lpT = setTimeout(() => { lpFired = true; sb.classList.remove('pressing'); if (navigator.vibrate) navigator.vibrate(25); streakDialog(); }, 550); });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => sb.addEventListener(ev, () => { clearTimeout(lpT); sb.classList.remove('pressing'); }));
        sb.addEventListener('contextmenu', e => e.preventDefault());
        sb.addEventListener('click', e => { e.stopPropagation(); if (!lpFired) appreciate(); });
      }
      $$('.pleg2 [data-vcat]', v).forEach(el => el.onclick = () => { histFilter = { type: 'out', cat: el.dataset.vcat, q: '' }; go('history'); });
      $$('[data-cv]', v).forEach(el => el.onclick = () => { S.ui.chartType = el.dataset.cv; save(); render(); });
      const ro = $('#roastBtn'); if (ro) ro.onclick = () => roastDialog('roast');
      const cb = $('#chalBtn'); if (cb) cb.onclick = () => go('chal');
      $$('[data-day]', v).forEach(el => el.onclick = () => { daySel = el.dataset.day; render(); });
      $$('[data-addday]', v).forEach(el => el.onclick = () => openTx(null, 'out', el.dataset.addday));
      const db = $('#debtBtn'); if (db) db.onclick = () => go('debt');
      $$('[data-wal]', v).forEach(el => el.onclick = () => walletDialog(el.dataset.wal));
      const tb = $('#tfBtn'); if (tb) tb.onclick = () => tfDialog(null);
      const we = $('#wEdit'); if (we) we.onclick = editWallets;
      $$('[data-gocat]', v).forEach(el => el.onclick = () => { histFilter = { type: 'out', cat: el.dataset.gocat, q: '' }; go('history'); });
      $$('[data-catat]', v).forEach(el => el.onclick = () => openTx(null, 'out', el.dataset.catat));
      $$('[data-nospend]', v).forEach(el => el.onclick = () => { if (!S.noSpend.includes(el.dataset.nospend)) S.noSpend.push(el.dataset.nospend); S.noSpend = S.noSpend.filter(d => d >= addDays(today(), -60)); save(); render(); toast('Ditandai: tidak ada pengeluaran'); setTimeout(checkFlameLevelUp, 300); });
      $$('[data-tg]', v).forEach(el => el.onclick = () => editTarget(el.dataset.tg));
      $$('[data-nat]', v).forEach(el => el.onclick = () => { histFilter = { type: el.dataset.nat, cat: null, q: '' }; go('history'); });
      const wb = $('#wdBtn'); if (wb) wb.onclick = () => openTx(null, 'wd');
      $$('[data-pot]', v).forEach(el => el.onclick = () => { histFilter = { type: 'sav', cat: el.dataset.pot, q: '' }; go('history'); });
      drawHomeCharts(); const mc = $('#moreCats'); if (mc) mc.onclick = () => { showAllCats = !showAllCats; render(); }; }
    const bk = $('[data-back]', v); if (bk) bk.onclick = () => go('home');
    if (view === 'debt') {
      $$('[data-dt]', v).forEach(b => b.onclick = () => { debtTab = b.dataset.dt; render(); });
      $$('[data-debt]', v).forEach(el => el.onclick = () => debtDetail(el.dataset.debt));
      $$('[data-newdebt]', v).forEach(el => el.onclick = () => debtForm(el.dataset.newdebt));
      const sp = $('[data-split]', v); if (sp) sp.onclick = splitDialog;
    }
    if (view === 'chal') {
      $$('[data-chal]', v).forEach(el => el.onclick = () => startChal(el.dataset.chal));
      $$('[data-badge]', v).forEach(el => el.onclick = () => showBadge(badgeOf(el.dataset.badge), false));
      $$('[data-quit]', v).forEach(el => el.onclick = () => { const c = S.chal.find(x => x.id === el.dataset.quit); confirmDlg('Menyerah?', `${CHAL[c.tpl].name} bakal dihentikan. Kamu bisa mulai lagi kapan aja.`, 'Menyerah', () => { c.status = 'quit'; c.at = today(); save(); render(); }); });
    }
    if (view === 'history') {
      const q = $('#hq');
      q.oninput = () => { histFilter.q = q.value; const pos = q.selectionStart; render(); const n = $('#hq'); n.focus(); n.setSelectionRange(pos, pos); };
      $$('[data-ft]', v).forEach(b => b.onclick = () => { histFilter.type = b.dataset.ft; histFilter.cat = null; render(); });
      const cc = $('[data-clearcat]', v); if (cc) cc.onclick = () => { histFilter.cat = null; render(); };
      const cw = $('[data-clearw]', v); if (cw) cw.onclick = () => { histFilter.wallet = null; render(); };
    }
    if (view === 'more') $$('[data-act]', v).forEach(el => el.onclick = () => {
      const a = el.dataset.act;
      if (a === 'excel') exportDialog();
      else if (a === 'backup') backup();
      else if (a === 'restore') $('#fileIn').click();
      else if (a === 'cat-out') editCats('out');
      else if (a === 'cat-in') editCats('in');
      else if (a === 'methods' || a === 'wallets') editWallets();
      else if (a === 'debt') go('debt');
      else if (a === 'chal') go('chal');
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
    $('#netText').textContent = on ? '' : 'Offline';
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
    if (location.hash === '#suara') { history.replaceState(history.state, '', location.pathname); setTimeout(() => openVoice(), 150); }
  }
  addEventListener('hashchange', handleHash);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (view === 'home') render(); scheduleReminder(); } });
  let persisted = false;
  if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(p => p || navigator.storage.persist()).then(p => { persisted = !!p; }).catch(() => { });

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
  // Tombol +: tap = form biasa, tahan = catat pakai suara
  (() => {
    const ab = $('#addBtn'); let t = null, fired = false;
    ab.addEventListener('pointerdown', () => { fired = false; t = setTimeout(() => { fired = true; if (navigator.vibrate) navigator.vibrate(25); openVoice(); }, 500); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => ab.addEventListener(ev, () => clearTimeout(t)));
    ab.addEventListener('contextmenu', e => e.preventDefault());
    ab.addEventListener('click', () => { if (!fired) openTx(null); });
    $('#vOpen').innerHTML = IC_MIC;
    $('#vOpen').onclick = () => { closeSheet('#txSheet'); openVoice(); };
  })();
  load(); applyTheme(); net(); render(); syncReminder(); loadBg();
  autoRecover(hadLocal).then(() => mirrorNow());
  if (!S.onboarded) { if (S.tx.length) { S.onboarded = true; save(); } else onboarding(); }
  splash();
  // Ganti tema musiman otomatis saat tanggal berganti (aplikasi dibiarkan terbuka)
  let lastDay = today(); setInterval(() => { if (today() !== lastDay) { lastDay = today(); applyTheme(); render(); } }, 60000);
  if (startHash === '#catat') setTimeout(() => openTx(null, 'out', reminderTarget()), 150);
  if (startHash === '#suara') setTimeout(() => openVoice(), 300);
  // kenalkan fitur suara sekali saja
  if (S.onboarded && S.tx.length && !S.flags.voiceHint) setTimeout(() => { S.flags.voiceHint = true; save(); toast('🎙️ Baru! Tahan tombol + buat catat pakai suara', 4500); }, 2500);
  if (!storageOk) toast('Penyimpanan lokal tidak tersedia — data hanya sementara');
})();
