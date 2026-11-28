/* Dompetku — pengurai kalimat bahasa Indonesia jadi transaksi (offline, tanpa AI server).
   Contoh: "makan bakso 15 ribu sama es teh lima ribu pakai gopay kemarin"
   → [{type:'out', cat:'makan', amount:15000, ...}, {type:'out', cat:'minum', amount:5000, ...}] */
(function (root) {
  'use strict';
  const DIG = { nol: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9 };
  const MULT = { ribu: 1e3, rb: 1e3, k: 1e3, rebu: 1e3, juta: 1e6, jt: 1e6, jeti: 1e6, m: 1e6, miliar: 1e9, milyar: 1e9, perak: 1 };
  const SLANG = { gopek: 500, seceng: 1000, ceceng: 1000, goceng: 5000, ceban: 10000, goban: 50000, sejuta: 1e6, seribu: 1e3, sepuluh: 10, sebelas: 11, seratus: 100 };
  const SEP_WORDS = new Set(['dan', 'sama', 'terus', 'trus', 'trs', 'lalu', 'plus', 'kemudian', 'serta', 'juga']);
  const UNIT_AFTER = /^(hari|porsi|x|kali|orang|jam|menit|bungkus|gelas|pcs|buah|liter|lembar|biji|cup|botol|bulan|minggu|tahun|kg|gram|persen)$/;
  const STOP = new Set(['halo', 'hai', 'hi', 'oke', 'ok', 'okay', 'eh', 'em', 'hmm', 'anu', 'gini', 'jadi', 'nah', 'terus', 'aku', 'saya', 'gue', 'gua', 'gw', 'ane', 'tadi', 'barusan', 'habis', 'abis', 'beli', 'membeli', 'bayar', 'bayarin', 'buat', 'untuk', 'utk', 'pakai', 'pake', 'pakek', 'via', 'lewat', 'di', 'ke', 'yang', 'yg', 'nya', 'sudah', 'udah', 'ini', 'itu', 'rupiah', 'rp', 'harga', 'harganya', 'total', 'totalnya', 'seharga', 'sebesar', 'ada', 'catat', 'catet', 'tolong', 'pengeluaran', 'pemasukan', 'aja', 'saja', 'sih', 'dong', 'deh', 'nih', 'ya', 'kok', 'lho', 'loh', 'tuh', 'kan', 'tu', 'segini', 'sekitar', 'kira', 'kurang', 'lebih', 'keluar', 'keluarin', 'ngeluarin', 'hari', 'kemarin', 'kemaren', 'lusa', 'semalam', 'pagi', 'siang', 'sore', 'malam', 'td', 'pas', 'waktu', 'tanggal', 'lalu', 'yang', 'saldo', 'dapat', 'dapet', 'terima', 'nerima', 'masuk', 'dari', 'dengan', 'dgn', 'per', 'senilai', 'seharga', 'jadi', 'jd', 'kena', 'habisin', 'ngabisin', 'jam', 'porsi', 'bungkus', 'gelas', 'cup', 'botol', 'pcs', 'buah', 'biji', 'kali', 'x']);
  // [kata kunci, kategori] — frasa lebih panjang diutamakan
  const OUT_KW = [
    ['gofood,go food,grabfood,grab food,shopeefood,shopee food,makan,makan siang,makan malam,sarapan,nasi,bakso,mie,mi ayam,mie ayam,soto,warteg,nasi padang,padang,ayam,geprek,ayam geprek,sate,burger,pizza,kfc,mcd,mekdi,mcdonald,nasgor,nasi goreng,seblak,rendang,pecel,lalapan,gado gado,ketoprak,bubur,sushi,ramen,steak,dimsum,pempek,lontong,rawon,indomie,warung makan,catering,katering,richeese,hokben,solaria', 'makan'],
    ['kopi,ngopi,starbucks,janji jiwa,kopi kenangan,kenangan,fore,tomoro,es teh,teh,boba,jus,chatime,mixue,susu,minum,minuman,thai tea,matcha,latte,americano,es kopi,kopi susu,point coffee,haus', 'minum'],
    ['jajan,jajanan,camilan,cemilan,snack,ngemil,gorengan,roti,es krim,cilok,cireng,cimol,donat,kue,keripik,coklat,cokelat,permen,sosis bakar,telur gulung,martabak,batagor,siomay,popcorn,chiki,es,bakpao,pisang goreng,risol', 'jajan'],
    ['belanja,belanja bulanan,belanja dapur,sayur,sayuran,groceries,supermarket,indomaret,alfamart,alfamidi,superindo,hypermart,pasar,lotte,transmart,beras,minyak goreng,telur,sembako', 'belanja'],
    ['krl,commuter,kereta,mrt,lrt,transjakarta,busway,bus,angkot,tol,parkir,parkiran,damri,kapal,ongkos', 'transport'],
    ['gojek,grab,ojol,ojek,maxim,gocar,grabcar,goride,grabbike,taksi,taxi,bluebird,indrive', 'ojol'],
    ['bensin,pertalite,pertamax,solar,spbu,isi bensin,bbm', 'bensin'],
    ['servis,service,bengkel,ganti oli,oli,ban,tambal ban,cuci motor,cuci mobil,sparepart,aki', 'servis'],
    ['tiket,tiket pesawat,pesawat,tiket kereta,travel,tiket bus,traveloka', 'tiket'],
    ['listrik,token,token listrik,pln,pdam,tagihan air,bayar air', 'tagihan'],
    ['pulsa,kuota,paket data,internet,wifi,indihome,biznet', 'pulsa'],
    ['kos,kost,kosan,sewa kamar,kontrakan,sewa rumah,bayar kos', 'kos'],
    ['liburan,hotel,staycation,wisata,villa,penginapan,airbnb', 'liburan'],
    ['obat,dokter,apotek,klinik,rumah sakit,vitamin,bpjs,periksa,cek darah', 'sehat'],
    ['spp,sekolah,kuliah,ukt,buku,fotokopi', 'didik'],
    ['kursus,les,kelas online,bootcamp,udemy,course,sertifikasi,workshop,seminar', 'kursus'],
    ['netflix,spotify,bioskop,nonton,film,game,top up game,langganan,youtube premium,disney,vidio,karaoke,apple music,icloud,google one,chatgpt,konser', 'hiburan'],
    ['baju,celana,sepatu,kaos,kaus,jaket,kemeja,hoodie,skincare,salon,potong rambut,cukur,barbershop,makeup,make up,parfum,tas,sendal,sandal,outfit', 'fashion'],
    ['galon,gas,elpiji,perabot,laundry,sabun,deterjen,tisu,peralatan rumah', 'rumah'],
    ['orang tua,ortu,ibu,bapak,mama,papa,ayah,emak,mamah,bunda,nyokap,bokap', 'ortu'],
    ['adik,adek,kakak,abang', 'saudara'],
    ['kondangan,sumbangan,donasi,sedekah,zakat,infaq,infak,kado,arisan', 'sosial'],
    ['cicilan,paylater,kredit,angsuran,spaylater,kartu kredit', 'cicilan'],
    ['biaya admin,admin,biaya transfer', 'admin'],
    ['nabung,menabung,tabung,tabungan,celengan', 'tabungan'],
    ['investasi,invest,reksa dana,reksadana,saham,emas,crypto,kripto,bitcoin,obligasi,deposito', 'investasi'],
    ['dana darurat', 'darurat'],
    ['dana liburan', 'danalibur']
  ];
  const IN_KW = [
    ['gaji,gajian,salary,upah', 'gaji'],
    ['freelance,proyek,project,projek,klien,client,fee,sampingan', 'freelance'],
    ['bonus,thr,insentif,komisi', 'bonus'],
    ['dividen', 'dividen'],
    ['bunga', 'bunga'],
    ['jual,jualan,laku,terjual,penjualan', 'jual'],
    ['hadiah,angpao,angpau,dikasih,dikasi,uang jajan', 'hadiah'],
    ['refund,cashback,kembalian', 'refund']
  ];
  const IN_TRIGGER = /\b(gaji|gajian|dapat|dapet|terima|nerima|ditransfer|dikirimin|dikasih|dikasi|bonus|thr|cashback|refund|dividen|jualan|laku|terjual|angpao|angpau|komisi|insentif|freelance|pemasukan|masuk)\b/;
  const HANG = /\b(nongkrong|bareng|temen|teman|cafe|kafe|ngopi|date|pacar|hangout|ngedate|bukber|reuni|ngumpul|traktir|nraktir)\b/;
  const WANT = /\b(shopee|tokopedia|tokped|lazada|checkout|co|online shop|olshop|tiktok shop|lucu|pengen|impulsif)\b/;
  const WALLET_ALIAS = {
    cash: ['cash', 'tunai', 'kontan', 'uang tunai', 'cas', 'kes', 'cash aja'],
    bank: ['bank', 'bca', 'bri', 'bni', 'mandiri', 'rekening', 'transfer bank', 'debit', 'atm', 'm banking', 'mbanking', 'livin', 'brimo', 'kartu debit'],
    gopay: ['gopay', 'go pay', 'gopai', 'go-pay'],
    ovo: ['ovo'],
    dana: ['dana'],
    spay: ['shopeepay', 'shopee pay', 'spay']
  };
  const PREP = /(pakai|pake|pakek|via|lewat|dari|ke|saldo|bayar|ewallet|e-wallet|up|topup|isi)\s+$/;
  const SAVSRC = /\b(?:dari|pakai|pake|pakek|ambil|ambil dari|pakai duit|pake duit|pakai uang|pake uang|tarik|narik)\s+(tabungan|celengan|dana darurat|investasi|dana liburan)\b/;
  const POT_OF = { tabungan: 'tabungan', celengan: 'tabungan', 'dana darurat': 'darurat', investasi: 'investasi', 'dana liburan': 'danalibur' };
  const TOPUP = /\b(top ?up|isi saldo|ngisi saldo|isi ulang saldo)\b(?!\s+(game|ml|ff|diamond|steam|genshin|pubg|valorant))/;
  const TARIK = /\b(tarik tunai|ambil uang|ambil duit|narik duit|narik uang|tarik uang|tarik duit|ambil di atm|tarik di atm)\b/;
  const DAYS = { minggu: 0, senin: 1, selasa: 2, rabu: 3, kamis: 4, jumat: 5, "jum'at": 5, sabtu: 6 };

  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  function normalize(text) {
    let t = ' ' + String(text).toLowerCase().replace(/[“”"!?]/g, ' ').replace(/\n/g, ' , ') + ' ';
    t = t.replace(/rp\.?\s*/g, ' rp ').replace(/(\d)[.,]00(?!\d)/g, '$1');
    t = t.replace(/(\d)\s*(rb|ribu|rebu|k|jt|juta|jeti|m)\b/g, '$1 $2');
    t = t.replace(/(\d)([a-z])/g, '$1 $2').replace(/([a-z])(\d)/g, '$1 $2');
    t = t.replace(/(\d)[.,](?=\s|$)/g, '$1 , ');           // titik/koma di akhir angka = tanda baca
    t = t.replace(/([a-z])[.,;:]/g, '$1 , ');               // tanda baca setelah kata
    t = t.replace(/\s+-\s+/g, ' , ').replace(/[&+]/g, ' dan ');
    return t.replace(/\s+/g, ' ').trim();
  }
  // Ubah "1.500.000" / "1,5" (+pengali) jadi angka
  function numTok(s, hasMult) {
    if (/^\d+$/.test(s)) return +s;
    const m = s.match(/^(\d+)[.,](\d+)$/);
    if (m && hasMult && m[2].length <= 2) return +(m[1] + '.' + m[2]);
    if (/^\d{1,3}([.,]\d{3})+$/.test(s)) return +s.replace(/[.,]/g, '');
    if (m) return +(m[1] + '.' + m[2]);
    return NaN;
  }
  // Cari frasa nominal di token[i..]; hasil {val, end, strong}
  function readAmount(tk, i) {
    const w = tk[i];
    if (w === 'rp') { const r = readAmount(tk, i + 1); if (r) { r.start = i; r.strong = true; } return r; }
    if (/^\d/.test(w)) {
      const mul = MULT[tk[i + 1]];
      const half = tk[i + 1] === 'setengah' && MULT[tk[i + 2]];
      let v = numTok(w, !!(mul || half));
      if (isNaN(v)) return null;
      if (half) return { val: Math.round((v + .5) * MULT[tk[i + 2]]), start: i, end: i + 3, strong: true };
      if (mul) {
        const r = { val: Math.round(v * mul), start: i, end: i + 2, strong: true, mul };
        const nx = readAmount(tk, r.end);  // "1 juta 500 ribu"
        if (nx && nx.mul && nx.mul < mul) { r.val += nx.val; r.end = nx.end; }
        return r;
      }
      if (UNIT_AFTER.test(tk[i + 1] || '') || tk[i - 1] === 'jam' || tk[i - 1] === 'tanggal') return null;
      return { val: v, start: i, end: i + 1, strong: v >= 1000 };
    }
    if (SLANG[w] && !(w === 'sepuluh' || w === 'sebelas' || w === 'seratus')) {
      if (w === 'seribu' || w === 'sejuta') { // bisa diikuti "lima ratus" dst
        let r = readWords(tk, i); if (r) return r;
      }
      return { val: SLANG[w], start: i, end: i + 1, strong: true };
    }
    return readWords(tk, i);
  }
  function readWords(tk, i) {
    let total = 0, group = 0, d = 0, frac = 0, j = i, used = false, hasMult = false, afterKoma = false, lastMul = 0;
    for (; j < tk.length; j++) {
      const w = tk[j];
      if (afterKoma) { if (w in DIG) { frac = DIG[w] / 10; afterKoma = false; continue; } break; }
      if (w in DIG) { if (d) { group += d; } d = DIG[w]; used = true; }
      else if (w === 'se') { d = 1; used = true; }
      else if (w === 'belas') { group += (d || 1) + 10; d = 0; used = true; }
      else if (w === 'sebelas') { group += 11; used = true; }
      else if (w === 'sepuluh') { group += 10; used = true; }
      else if (w === 'puluh') { group += (d || 1) * 10; d = 0; used = true; }
      else if (w === 'seratus') { group += 100; used = true; }
      else if (w === 'ratus') { group += (d || 1) * 100; d = 0; used = true; }
      else if (w === 'setengah') { frac = .5; used = true; }
      else if (w === 'koma' && used) { afterKoma = true; }
      else if (w === 'seribu') { total += 1000; used = true; hasMult = true; }
      else if (w === 'sejuta') { total += 1e6; used = true; hasMult = true; }
      else if (MULT[w] && used && w !== 'k' && w !== 'm' && w !== 'perak') { total += ((group + d) || (frac ? 0 : 1)) * MULT[w] + frac * MULT[w]; group = d = frac = 0; hasMult = true; lastMul = MULT[w]; }
      else if (w === 'perak' && used) { j++; break; }
      else break;
    }
    if (!used) return null;
    total += group + d;
    if (!total) return null;
    if (!hasMult && UNIT_AFTER.test(tk[j] || '')) return null;
    return { val: Math.round(total), start: i, end: j, strong: hasMult || total >= 1000, mul: lastMul };
  }

  function buildKw(cats, mem) {
    const out = [], inn = [];
    const known = new Set(cats.out.map(c => c.id)), knownIn = new Set(cats.in.map(c => c.id));
    for (const [str, cat] of OUT_KW) if (known.has(cat)) splitKw(str).forEach(k => out.push([k, cat, 2]));
    for (const [str, cat] of IN_KW) if (knownIn.has(cat)) splitKw(str).forEach(k => inn.push([k, cat, 2]));
    // kata yang pernah dikoreksi pengguna (paling diutamakan)
    Object.entries(mem || {}).forEach(([w, v]) => { const [t, c] = String(v).split(':'); if (t === 'out' && known.has(c)) out.push([w, c, 4]); else if (t === 'in' && knownIn.has(c)) inn.push([w, c, 4]); });
    // nama kategori milik pengguna juga jadi kata kunci
    cats.out.forEach(c => c.name.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 3 && !['lainnya', 'harian', 'umum', 'online'].includes(w)).forEach(w => out.push([w, c.id, 1])));
    cats.in.forEach(c => c.name.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 3 && w !== 'lainnya').forEach(w => inn.push([w, c.id, 1])));
    return { out, inn };
  }
  const splitKw = str => str.split(',');
  function matchKw(text, kws) {
    let best = null;
    for (const [k, cat, w] of kws) {
      const re = new RegExp(`(^|\\s)${esc(k)}(?=\\s|$)`);
      if (re.test(text)) { const sc = k.length * w; if (!best || sc > best.sc) best = { cat, sc, k }; }
    }
    return best;
  }
  function findWallet(text, wallets) {
    let best = null;
    for (const w of wallets) {
      const al = new Set([w.name.toLowerCase(), w.name.toLowerCase().replace(/\s+/g, '')].concat(WALLET_ALIAS[w.id] || []));
      for (const a of al) {
        if (!a) continue;
        const re = new RegExp(`(^|\\s)${esc(a)}(?=\\s|$)`, 'g'); let m;
        while ((m = re.exec(text))) {
          const before = text.slice(0, m.index + m[1].length), after = text.slice(m.index + m[0].length);
          if (a === 'dana' && (!PREP.test(before) || /^\s*(darurat|liburan|pensiun|pendidikan|kantor)/.test(after))) continue;
          if (a === 'transfer bank' || a.length > 2 || PREP.test(before)) { const sc = a.length + (PREP.test(before) ? 5 : 0); if (!best || sc > best.sc) best = { id: w.id, sc, a, idx: m.index + m[1].length }; }
        }
      }
    }
    return best;
  }
  function findDate(text, todayStr) {
    if (/\bkemarin lusa\b|\bkemaren lusa\b/.test(text)) return addDays(todayStr, -2);
    let m = text.match(/\b(\d+|satu|dua|tiga|empat|lima|enam|tujuh)\s+hari\s+(yang\s+)?(lalu|kemarin|yg lalu)\b/);
    if (m) { const n = /^\d+$/.test(m[1]) ? +m[1] : DIG[m[1]]; if (n > 0 && n < 60) return addDays(todayStr, -n); }
    if (/\b(kemarin|kemaren|kmrn|semalam)\b/.test(text)) return addDays(todayStr, -1);
    m = text.match(/\b(hari|pas|waktu)\s+(senin|selasa|rabu|kamis|jumat|jum'at|sabtu|minggu)\b/);
    if (m) { const [y, mo, d] = todayStr.split('-').map(Number), dow = new Date(y, mo - 1, d).getDay(); let back = (dow - DAYS[m[2]] + 7) % 7; if (!back) back = 7; return addDays(todayStr, -back); }
    m = text.match(/\btanggal\s+(\d{1,2})\b/);
    if (m) { const [y, mo, d] = todayStr.split('-').map(Number), n = +m[1]; if (n >= 1 && n <= 31) return n <= d ? `${y}-${pad(mo)}-${pad(n)}` : ymd(new Date(y, mo - 2, n)); }
    return todayStr;
  }
  const cap = s => s.replace(/(^|\s)\S/g, x => x.toUpperCase());

  /* parse(text, {cats, wallets, today, defWallet}) → {items, date, wallet} */
  function parse(text, ctx) {
    const norm = normalize(text);
    const tk = norm.split(' ').filter(Boolean);
    const KW = buildKw(ctx.cats, ctx.mem);
    const date = findDate(norm, ctx.today);
    // 1) cari semua nominal
    const amts = [];
    for (let i = 0; i < tk.length;) { const a = readAmount(tk, i); if (a) { amts.push(a); i = a.end; } else i++; }
    let strong = amts.filter(a => a.strong);
    if (!strong.length && amts.length) strong = amts.map(a => Object.assign(a, { val: a.val < 1000 ? a.val * 1000 : a.val }));   // "kopi 25" → 25 ribu
    // 2) pecah per item: teks sebelum nominal; teks sesudah nominal terakhir menempel
    const isSep = w => w === ',' || SEP_WORDS.has(w);
    const items = [];
    let cursor = 0;
    strong.forEach((a, k) => {
      const from = cursor;
      const pre = tk.slice(from, a.start).filter(w => !isSep(w));
      const nextStart = k + 1 < strong.length ? strong[k + 1].start : tk.length;
      // kata setelah nominal sampai pemisah/nominal berikutnya
      let post = [], j = a.end;
      for (; j < nextStart; j++) { if (isSep(tk[j]) && k + 1 < strong.length) break; post.push(tk[j]); }
      const leading = [];
      items.push({ amount: a.val, pre, post: post.filter(w => !isSep(w)), leading });
      cursor = j;
    });
    // kalau kalimat sebelum nominal pertama dipisah koma, ikut ke item pertama
    // 3) klasifikasi
    const gWallet = findWallet(norm, ctx.wallets);
    const out = items.map(it => {
      let desc = it.pre.length ? it.pre.concat(it.post) : it.post;
      const full = it.leading.concat(it.pre, it.post).join(' ');
      let descStr = desc.join(' ');
      // dibayar pakai uang tabungan / tarik tabungan
      const sv = full.match(SAVSRC), pot = sv && ctx.cats.out.some(c => c.id === POT_OF[sv[1]] && c.saving) ? POT_OF[sv[1]] : null;
      if (pot) { const strip = x => x.replace(SAVSRC, ' ').replace(/\s+/g, ' ').trim(); descStr = strip(descStr); desc = descStr ? descStr.split(' ') : []; }
      const isIn = IN_TRIGGER.test(' ' + full + ' ') && !/\b(bayar|beli|kirim|transfer ke|buat)\b/.test(' ' + it.pre.join(' ') + ' ');
      let type = isIn ? 'in' : 'out';
      const fullK = pot ? full.replace(SAVSRC, ' ') : full;
      let m = matchKw(descStr, type === 'in' ? KW.inn : KW.out) || matchKw(fullK, type === 'in' ? KW.inn : KW.out);
      if (pot && m && ctx.cats.out.some(c => c.id === m.cat && c.saving)) m = null;
      if (type === 'out' && !m && IN_TRIGGER.test(' ' + full + ' ')) { const mi = matchKw(full, KW.inn); if (mi) { type = 'in'; m = mi; } }
      const cat = m ? m.cat : (type === 'in' ? (ctx.cats.in.some(c => c.id === 'lain-in') ? 'lain-in' : ctx.cats.in[ctx.cats.in.length - 1].id) : (ctx.cats.out.some(c => c.id === 'lain-out') ? 'lain-out' : ctx.cats.out[ctx.cats.out.length - 1].id));
      const lw = findWallet(full, ctx.wallets);
      // top up e-wallet / tarik tunai → pindah saldo, bukan pengeluaran
      if (TOPUP.test(full) || TARIK.test(full)) {
        const fromM = full.match(/\bdari\s+(.+)$/), fromW = fromM ? findWallet('dari ' + fromM[1], ctx.wallets) : null;
        const toText = fromM ? full.slice(0, fromM.index) : full, toW = findWallet(toText, ctx.wallets);
        const has = id => ctx.wallets.some(w => w.id === id);
        let to = TARIK.test(full) ? (has('cash') ? 'cash' : ctx.defWallet) : (toW && toW.id);
        let from = fromW ? fromW.id : (has('bank') ? 'bank' : ctx.defWallet);
        if (TARIK.test(full) && toW && toW.id !== to) from = toW.id;
        if (to && from && to !== from) return { type: 'tf', cat: 'tf', amount: it.amount, wallet: from, to, date, source: TARIK.test(full) ? 'Tarik tunai' : 'Top up', nature: null, raw: full.trim(), sure: true };
      }
      const wallet = (lw || gWallet || {}).id || ctx.defWallet;
      // label: buang kata umum, nama dompet, kata tanggal
      const walletWords = new Set(); [lw, gWallet].forEach(x => x && x.a.split(' ').forEach(w => walletWords.add(w)));
      let words = desc.filter((w, ix) => (!STOP.has(w) || (/^(siang|malam|pagi|sore)$/.test(w) && desc[ix - 1] === 'makan')) && !walletWords.has(w) && !/^\d/.test(w) && !(w in DIG) && !MULT[w] && !['puluh', 'ratus', 'belas', 'se', 'setengah', 'koma'].includes(w) && !(w in DAYS));
      if (type === 'in') { const di = desc.indexOf('dari'); if (di >= 0) words = desc.slice(di + 1).filter(w => !STOP.has(w) && !walletWords.has(w) && !/^\d/.test(w)); }
      let source = cap(words.join(' ').trim()).slice(0, 40);
      if (pot && type === 'out') {
        if (!m) return { type: 'wd', cat: pot, amount: it.amount, wallet, date, source: source || 'Tarik tabungan', nature: null, raw: full.trim(), sure: true };
        return { type: 'out', cat, fromSav: pot, amount: it.amount, wallet, date, source, nature: HANG.test(' ' + full + ' ') ? 'hang' : null, raw: full.trim(), sure: true };
      }
      const nature = type === 'out' ? (HANG.test(' ' + full + ' ') ? 'hang' : WANT.test(' ' + full + ' ') ? 'want' : null) : null;
      return { type, cat, amount: it.amount, wallet, date, source, nature, raw: full.trim(), sure: !!m };
    });
    return { items: out.filter(x => x.amount > 0), date, norm };
  }
  root.VOICE = { parse, normalize, _readAmount: readAmount };
  if (typeof module !== 'undefined') module.exports = root.VOICE;
})(typeof window !== 'undefined' ? window : globalThis);
