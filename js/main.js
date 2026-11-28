const $ = (s, r = document) => r.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a);
const hero = $('.hero'), nav = $('#nav'), root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches, k = reduce ? .05 : 1;
let P = 0, opened = false;
const setP = v => { P = v; hero.style.setProperty('--p', v.toFixed(4)); };
history.scrollRestoration = 'manual'; scrollTo(0, 0);

/* ==========================================================
   CẤU HÌNH ƯU ĐÃI: sửa nội dung ở đây
   ========================================================== */
const PROMO = {
  tiers: [5, 10],                 /* các mức giảm trong bao lì xì (mở ngẫu nhiên) */
  desc: 'Mức giảm này được gắn vào bàn bạn đặt. Nhân viên Morico sẽ xác nhận khi bạn đến quán.',
  terms: 'Áp dụng tại các chi nhánh Morico. Mỗi bàn đặt dùng một lì xì. Chi tiết điều kiện sẽ được nhân viên xác nhận khi gọi lại.',
  url: 'morico.vn/tetyen'
};

const toastEl = $('#toast'); let toastT;
const toast = msg => { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on'), 2400); };

/* ==========================================================
   BƯỚC 1 · hoàng hôn phố Tết → bỏ đồng xu vào bốt điện thoại
   ========================================================== */
$('#bokeh').innerHTML = Array.from({ length: 16 }, () =>
  `<i style="left:${rnd(0, 100)}%;top:${rnd(0, 100)}%;width:${rnd(20, 80)}px;height:${rnd(20, 80)}px;--t:${rnd(1.5, 3.5)}s"></i>`).join('');
$('#lanterns').innerHTML = Array.from({ length: 9 }, (_, i) =>
  `<div class="ln" style="left:${6 + i * 11 + rnd(-2, 2)}%;--h:${rnd(30, 150)}px;--w:${rnd(42, 76)}px;--s:${rnd(1.8, 3.2)}s;animation-delay:-${rnd(0, 3)}s"><b></b></div>`).join('');
$('#crowd').innerHTML = Array.from({ length: 14 }, () =>
  `<i style="--w:${rnd(34, 70)}px;--h:${rnd(80, 200)}px"></i>`).join('');

const blooms = (n, cols, x, y, rx, ry) => Array.from({ length: n }, () => {
  const a = rnd(0, 6.28), d = Math.sqrt(Math.random());
  return `<circle cx="${(x + Math.cos(a) * rx * d).toFixed(0)}" cy="${(y + Math.sin(a) * ry * d).toFixed(0)}" r="${rnd(8, 22).toFixed(0)}" fill="${cols[Math.floor(rnd(0, cols.length))]}" opacity="${rnd(.55, .95).toFixed(2)}"/>`;
}).join('');
const tree = (cls, cols) => `<svg class="tr ${cls}" viewBox="0 0 400 600">
  <g fill="none" stroke="#2a1f2e" stroke-linecap="round"><path d="M60 600C90 480 70 400 150 320 200 270 250 250 330 150" stroke-width="16"/><path d="M120 380C170 360 190 300 260 290" stroke-width="8"/><path d="M150 320C130 260 170 200 230 180" stroke-width="7"/><path d="M250 250C300 240 340 260 380 230" stroke-width="6"/></g>
  ${blooms(24, cols, 250, 190, 170, 110)}${blooms(8, cols, 150, 330, 90, 60)}${blooms(6, cols, 340, 230, 50, 40)}</svg>`;
$('#trees').innerHTML =
  tree('tl', ['#f7c6d2', '#f2a9bd', '#fde3e8', '#fff4f0']) +
  tree('trr', ['#f0c24a', '#e8b84a', '#ffd980', '#f7e3a0']);

const coin = $('#coin'), booth = $('.booth');
function tween(d, fn, done) {
  const t0 = performance.now();
  (function s(t) {
    const x = Math.min(1, (t - t0) / d);
    fn(x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    x < 1 ? requestAnimationFrame(s) : done && done();
  })(t0);
}
function openDoor() {
  if (opened) return; opened = true;
  hero.classList.add('go');
  window.Music && Music.start && Music.start();
  const c = coin.getBoundingClientRect(), b = booth.getBoundingClientRect();
  const dx = b.left + b.width / 2 - (c.left + c.width / 2), dy = b.top + b.height * .4 - (c.top + c.height / 2);
  coin.animate([
    { transform: 'translate(0,0) scale(1) rotateY(0)', opacity: 1 },
    { transform: `translate(${dx * .1}px,${dy * .15 - 50}px) scale(1.15) rotateY(360deg)`, opacity: 1, offset: .3 },
    { transform: `translate(${dx}px,${dy}px) scale(.3) rotateY(1080deg)`, opacity: .15 }
  ], { duration: 900 * k, easing: 'ease-in', fill: 'forwards' }).onfinish = () => {
    coin.style.visibility = 'hidden';
    hero.classList.add('lit');
    window.Music && Music.chime && Music.chime();
    setTimeout(() => tween(1400 * k, setP, () => {
      root.classList.remove('lock'); nav.classList.add('solid');
      /* xong màn chào mừng thì tự trượt xuống phần thiệp (đổi 900 thành 0 nếu muốn bỏ qua màn chào) */
      setTimeout(() => $('#thiep').scrollIntoView({ behavior: 'smooth' }), 900 * k);
    }), 150 * k);
  };
}
coin.addEventListener('click', openDoor);
document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', e => { if (!opened) { e.preventDefault(); openDoor(); } }));

/* hiện dần khi cuộn tới */
const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: .12 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

/* cánh hoa: nhịp nhàng ở phố, chậm rãi bên trong */
const cv = $('#petals'), cx = cv.getContext('2d');
let W, H; const resize = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
addEventListener('resize', resize); resize();
const pcols = ['#f7d9dc', '#fff4f0', '#f2b8c0', '#e8b84a'];
const petals = Array.from({ length: innerWidth < 700 ? 16 : 30 }, () => ({
  x: rnd(0, W), y: rnd(-H, H), r: rnd(5, 11), c: pcols[Math.floor(rnd(0, 4))],
  vy: rnd(.5, 1.2), ph: rnd(0, 6.28), rot: rnd(0, 6.28), vr: rnd(-.02, .02)
}));
let tm = 0;
(function loop() {
  cx.clearRect(0, 0, W, H); tm += .01;
  const calm = Math.max(0, (P - .6) / .4), speed = 2 - 1.2 * calm;
  petals.forEach(p => {
    p.y += p.vy * speed; p.x += Math.sin(tm * 2 + p.ph) * (1.2 - calm) + .3 * speed; p.rot += p.vr * speed;
    if (p.y > H + 20) { p.y = -20; p.x = rnd(0, W); } if (p.x > W + 20) p.x = -20;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.globalAlpha = .85; cx.fillStyle = p.c;
    cx.beginPath(); cx.ellipse(0, 0, p.r, p.r * .55, 0, 0, 6.28); cx.fill(); cx.restore();
  });
  requestAnimationFrame(loop);
})();

/* ==========================================================
   BƯỚC 2 · chọn bao lì xì Đồng Yên + lời chúc (canvas 1080×1920, tải về)
   ========================================================== */
const WISHES = [
  'Tết này, mong bạn được ngồi yên một chút.',
  'Chúc bạn một năm bình an, ấm áp và đủ đầy.',
  'Giữa muôn vàn náo nhiệt, chúc bạn luôn giữ được một miền an yên.',
  'Gửi bạn một đồng yên, giữ một lòng yên.',
  'Năm mới, vội ít đi một chút, thương nhau nhiều hơn một chút.'
];

const LOGO = new Image();
LOGO.onload = () => renderAll();
LOGO.src = window.MORICO_LOGO || 'img/morico-logo.png';

const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

function flower(c, x, y, r, col, cen, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col;
  for (let i = 0; i < 5; i++) { c.rotate(Math.PI * 2 / 5); c.beginPath(); c.arc(0, -r * .55, r * .5, 0, 7); c.fill(); }
  c.fillStyle = cen; c.beginPath(); c.arc(0, 0, r * .2, 0, 7); c.fill(); c.restore();
}
function branch(c, R, t, x0, y0, cx1, cy1, x1, y1, n) {
  c.save(); c.strokeStyle = t.wood; c.lineWidth = 14; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx1, cy1, x1, y1); c.stroke(); c.restore();
  for (let i = 1; i <= n; i++) {
    const u = i / n, x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx1 + u * u * x1, y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy1 + u * u * y1;
    flower(c, x + (R() - .5) * 50, y + (R() - .5) * 50, 32 + R() * 26, t.flower[Math.floor(R() * t.flower.length)], t.center, R() * 6);
  }
}
function lantern(c, x, len, w) {
  c.strokeStyle = '#c9a96a'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, len); c.stroke();
  const g = c.createRadialGradient(x, len + w * .5, 4, x, len + w * .6, w);
  g.addColorStop(0, '#fff3cf'); g.addColorStop(.6, '#f2c46d'); g.addColorStop(1, '#b9812f');
  c.save(); c.shadowColor = 'rgba(255,205,120,.7)'; c.shadowBlur = 50; c.fillStyle = g;
  c.beginPath(); c.ellipse(x, len + w * .6, w * .8, w * .92, 0, 0, 7); c.fill(); c.restore();
}
const branches = (c, R, t) => { branch(c, R, t, -20, 40, 120, 40, 360, 250, 7); branch(c, R, t, 1100, 40, 960, 40, 720, 250, 7); };

/* out: chữ ngoài bao · ink/sec: chữ trên bao · line: viền vàng của bao */
const TPL = [
  { name: 'Đỏ may mắn', seed: 11, bg: ['#2a0a14', '#5a1020', '#1b2146'], env: ['#c8281e', '#a3151f'], flap: '#8a1426', out: '#e3c37a', ink: '#f6efe0', sec: '#e3c37a', line: '#e3c37a', glow: [255, 214, 120], wood: '#3a1a10', flower: ['#e8b84a', '#f0c24a', '#ffd980'], center: '#b8741a', deco: branches },
  { name: 'Hồng anh đào', seed: 23, bg: ['#fff1e6', '#f2b8c0'], env: ['#f7c6d2', '#ee9db2'], flap: '#e58aa1', out: '#a77c2e', ink: '#5a1020', sec: '#8a6420', line: '#a77c2e', glow: [255, 255, 255], wood: '#6b4a32', flower: ['#f7c6d2', '#f2a9bd', '#fde3e8'], center: '#d96b82', deco: branches },
  {
    name: 'Xanh đêm', seed: 37, bg: ['#1b2146', '#4f4380', '#b98aa8'], env: ['#2f5d62', '#1d3a40'], flap: '#173238', out: '#e3c37a', ink: '#f6efe0', sec: '#e3c37a', line: '#e3c37a', glow: [255, 230, 170], wood: '#2a1f2e', flower: ['#f7d9dc', '#fff4f0'], center: '#d96b82',
    deco(c) {
      const g = c.createRadialGradient(880, 250, 10, 880, 250, 170); g.addColorStop(0, 'rgba(255,244,210,.9)'); g.addColorStop(1, 'rgba(255,244,210,0)');
      c.fillStyle = g; c.fillRect(600, 0, 480, 480); c.fillStyle = '#fffdf2'; c.beginPath(); c.arc(880, 220, 56, 0, 7); c.fill();
      lantern(c, 130, 150, 56); lantern(c, 230, 80, 42); lantern(c, 980, 110, 44);
    }
  },
  { name: 'Vàng hoa mai', seed: 53, bg: ['#5a1020', '#a3151f'], env: ['#f0d58c', '#d9b25f'], flap: '#c9a050', out: '#e3c37a', ink: '#5a1020', sec: '#8a1426', line: '#8a1426', glow: [255, 214, 120], wood: '#3a1a10', flower: ['#e8b84a', '#f0c24a', '#ffd980'], center: '#b8741a', deco: branches }
];

function wrap(c, text, max) {
  const out = [];
  text.split('\n').forEach(par => {
    let line = '';
    par.trim().split(/\s+/).forEach(w => { const x = line ? line + ' ' + w : w; if (c.measureText(x).width > max && line) { out.push(line); line = w; } else line = x; });
    out.push(line);
  });
  return out;
}
const ls = (c, v) => { if ('letterSpacing' in c) c.letterSpacing = v + 'px'; };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); };

function draw(c, t, S, k) {
  c.save(); c.setTransform(k, 0, 0, k, 0, 0);
  const W = 1080, H = 1920, R = mulberry(t.seed);
  const g = c.createLinearGradient(0, 0, 0, H); t.bg.forEach((col, i) => g.addColorStop(i / (t.bg.length - 1), col));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  const [r, gg, b] = t.glow, gl = c.createRadialGradient(540, 800, 40, 540, 800, 700);
  gl.addColorStop(0, `rgba(${r},${gg},${b},.45)`); gl.addColorStop(1, `rgba(${r},${gg},${b},0)`);
  c.fillStyle = gl; c.fillRect(0, 0, W, H);
  t.deco(c, R, t);
  c.globalAlpha = .35;
  for (let i = 0; i < 22; i++) flower(c, R() * W, R() * H, 14 + R() * 12, t.flower[Math.floor(R() * t.flower.length)], t.center, R() * 6);
  c.globalAlpha = 1;

  c.strokeStyle = t.out; c.lineWidth = 3; c.globalAlpha = .8; rr(c, 44, 44, W - 88, H - 88, 40); c.stroke(); c.globalAlpha = 1;
  c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  c.fillStyle = t.out; c.font = '300 30px "Be Vietnam Pro", sans-serif'; ls(c, 8); c.fillText('XUÂN ĐINH MÙI 2027', 544, 150); ls(c, 0);
  c.font = '500 44px "Shippori Mincho", serif'; ls(c, 18); c.fillText('静かな春', 549, 245); ls(c, 0);

  /* bao lì xì */
  const ex = 160, ey = 330, ew = 760, eh = 1180;
  c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 70; c.shadowOffsetY = 30;
  const eg = c.createLinearGradient(0, ey, 0, ey + eh); eg.addColorStop(0, t.env[0]); eg.addColorStop(1, t.env[1]);
  c.fillStyle = eg; rr(c, ex, ey, ew, eh, 36); c.fill(); c.restore();
  c.save(); rr(c, ex, ey, ew, eh, 36); c.clip();
  c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 30; c.shadowOffsetY = 12;
  c.fillStyle = t.flap; c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex + ew, ey); c.lineTo(540, 780); c.closePath(); c.fill();
  c.shadowColor = 'transparent'; c.strokeStyle = t.line; c.lineWidth = 3; c.globalAlpha = .8;
  c.beginPath(); c.moveTo(ex, ey); c.lineTo(540, 780); c.lineTo(ex + ew, ey); c.stroke(); c.restore();
  c.globalAlpha = .6; c.strokeStyle = t.line; c.lineWidth = 3; rr(c, ex + 26, ey + 26, ew - 52, eh - 52, 22); c.stroke(); c.globalAlpha = 1;

  /* đồng xu Morico làm dấu niêm */
  c.save(); c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = 40; c.shadowOffsetY = 14;
  const cg = c.createRadialGradient(500, 730, 10, 540, 770, 130); cg.addColorStop(0, '#fff6d6'); cg.addColorStop(.55, '#e3c37a'); cg.addColorStop(1, '#a77c2e');
  c.fillStyle = cg; c.beginPath(); c.arc(540, 770, 118, 0, 7); c.fill(); c.restore();
  c.strokeStyle = 'rgba(167,124,46,.8)'; c.lineWidth = 4; c.beginPath(); c.arc(540, 770, 102, 0, 7); c.stroke();
  if (LOGO.complete && LOGO.naturalWidth) c.drawImage(LOGO, 540 - 84, 770 - 86, 168, 173);

  /* chữ trên bao */
  c.fillStyle = t.ink; c.font = '600 88px "Cormorant Garamond", "Shippori Mincho", serif'; c.fillText('Đồng Yên', 540, 1010);
  let top = 1040;
  if (S.to) { c.fillStyle = t.sec; c.font = 'italic 400 42px "Cormorant Garamond", serif'; c.fillText('Gửi ' + S.to + ',', 540, 1072); top = 1100; }
  const text = S.wish || WISHES[0], bottom = 1360;
  let fs = 60, lines = [];
  for (; fs >= 38; fs -= 2) { c.font = `italic 400 ${fs}px "Cormorant Garamond", "Shippori Mincho", serif`; lines = wrap(c, text, 580); if (lines.length * fs * 1.25 <= bottom - top - (S.from ? 50 : 0)) break; }
  const lh = fs * 1.25, bh = lines.length * lh, y0 = top + (bottom - top - bh - (S.from ? 50 : 0)) / 2 + fs * .85;
  c.fillStyle = t.ink; lines.forEach((l, i) => c.fillText(l, 540, y0 + i * lh));
  if (S.from) { c.fillStyle = t.sec; c.font = 'italic 400 44px "Cormorant Garamond", serif'; c.fillText('— ' + S.from, 540, y0 + bh + 30); }
  c.fillStyle = t.sec; c.font = 'italic 400 30px "Cormorant Garamond", serif';
  wrap(c, 'Tết yên · Giữ một đồng yên, giữ một lòng yên', 560).forEach((l, i) => c.fillText(l, 540, 1420 + i * 38));

  /* chân thiệp */
  c.fillStyle = t.out; c.font = '600 64px "Cormorant Garamond", serif'; ls(c, 12); c.fillText('MORICO', 546, 1680); ls(c, 0);
  c.font = '300 30px "Be Vietnam Pro", sans-serif'; c.fillText(PROMO.url, 540, 1740);
  c.restore();
}

const state = { tpl: 0, wish: WISHES[0], to: '', from: '' };
const card = $('#card'), cc = card.getContext('2d');
const tplBox = $('#tpls'), thumbs = [];
const env = $('#env');
function envColors() { const t = TPL[state.tpl]; env.style.setProperty('--e1', t.env[0]); env.style.setProperty('--e2', t.env[1]); env.style.setProperty('--ef', t.flap); env.style.setProperty('--eb', t.flap); }
TPL.forEach((t, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'tpl' + (i ? '' : ' on');
  const cvs = document.createElement('canvas'); cvs.width = 216; cvs.height = 384;
  b.append(cvs, t.name); b.onclick = () => { state.tpl = i; tplBox.querySelectorAll('.tpl').forEach((x, j) => x.classList.toggle('on', j === i)); envColors(); render(); };
  tplBox.append(b); thumbs.push(cvs);
});
function renderThumbs() { TPL.forEach((t, i) => draw(thumbs[i].getContext('2d'), t, { wish: WISHES[0], to: '', from: '' }, 216 / 1080)); }
function render() { draw(cc, TPL[state.tpl], state, 1); }
function renderAll() { render(); renderThumbs(); }
let raf = 0; const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render); };
envColors();

const wish = $('#wish'), cnt = $('#cnt'), chips = $('#chips');
WISHES.forEach(w => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = w;
  b.onclick = () => { wish.value = w; sync(); }; chips.append(b);
});
function sync() {
  state.wish = wish.value.trim();
  cnt.textContent = wish.value.length + '/90';
  chips.querySelectorAll('.chip').forEach(b => b.classList.toggle('on', b.textContent === wish.value));
  schedule();
}
wish.value = WISHES[0]; sync();
wish.addEventListener('input', sync);
$('#to').addEventListener('input', e => { state.to = e.target.value.trim(); schedule(); });
$('#from').addEventListener('input', e => { state.from = e.target.value.trim(); schedule(); });

const fonts = ['italic 400 40px "Cormorant Garamond"', '600 40px "Cormorant Garamond"', '300 30px "Be Vietnam Pro"', '500 40px "Shippori Mincho"'];
const sample = 'Tết yên đồng Đồng Yên ăâêôơư ạếệ 静かな春';
renderAll();
document.fonts && Promise.all(fonts.map(f => document.fonts.load(f, sample))).then(renderAll).catch(() => { });

const getBlob = () => new Promise((res, rej) => { try { card.toBlob(b => b ? res(b) : rej(new Error('blob')), 'image/png'); } catch (e) { rej(e); } });
$('#dl').addEventListener('click', async () => {
  try {
    render();
    const blob = await getBlob(), a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'morico-li-xi-tet-yen.png'; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Đã tải bao lì xì về máy. Đăng Story nhé!');
  } catch (e) { toast('Chưa tải được ảnh. Bạn thử lại hoặc chụp màn hình nhé.'); }
});
if (navigator.share) $('#share').hidden = false;
$('#share').addEventListener('click', async () => {
  try {
    render();
    const blob = await getBlob(), file = new File([blob], 'morico-li-xi-tet-yen.png', { type: 'image/png' });
    const data = { files: [file], title: 'Lì xì Đồng Yên · Morico', text: 'Tết yên · Giữ một đồng yên, giữ một lòng yên' };
    if (navigator.canShare && navigator.canShare(data)) await navigator.share(data);
    else $('#dl').click();
  } catch (e) { if (e.name !== 'AbortError') toast('Chưa chia sẻ được. Bạn thử nút Tải ảnh về nhé.'); }
});

/* ==========================================================
   THỰC ĐƠN: thêm / sửa món ở đây (demo vài món)
   n: tên món · d: mô tả · p: giá (nghìn đồng) · img: đường dẫn ảnh
   Chưa có ảnh thì ô vuông tự hiện hoa anh đào.
   ========================================================== */
const MENU = {
  food: [
    { n: 'Hotate Roll', d: 'Cuộn sò điệp Nhật nướng sốt cay, thanh cua, bơ.', p: 175, img: 'img/menu/hotate-roll.jpg' },
    { n: 'Deluxe Sake Roll', d: 'Cuộn cá hồi nướng sốt cay, thanh cua, bơ.', p: 205, img: 'img/menu/deluxe-sake-roll.jpg' },
    { n: 'Sashimi Set 1', d: 'Cá ngừ, cá hồi, cá cam Nhật, sò đỏ, sò điệp.', p: 550, img: 'img/menu/sashimi-set-1.jpg' },
    { n: 'Unagi Kabayaki', d: 'Lươn Nhật nướng sốt kabayaki.', p: 295, img: 'img/menu/unagi-kabayaki.jpg' }
  ],
  drink: [
    { n: 'Iced Matcha Shiratama', d: 'Matcha, kem matcha, gạo nếp shiratama.', p: 85, img: 'img/menu/matcha-shiratama.jpg' },
    { n: 'Iced Matcha', d: 'Matcha nguyên chất với đá.', p: 65, img: 'img/menu/iced-matcha.jpg' },
    { n: 'Hot Matcha Latte', d: 'Matcha đánh với sữa tươi nóng.', p: 75, img: 'img/menu/hot-matcha-latte.jpg' },
    { n: 'Iced Matcha Red Bean', d: 'Matcha với sữa, kem matcha, đậu đỏ Nhật.', p: 95, img: 'img/menu/matcha-red-bean.jpg' }
  ]
};
const menuGrid = $('#menuGrid'), mtabs = document.querySelectorAll('.mtab');
function showMenu(key) {
  menuGrid.innerHTML = MENU[key].map(i =>
    `<article class="dish">
      <div class="thumb"><svg class="ph" aria-hidden="true"><use href="#anh"/></svg>${i.img ? `<img src="${i.img}" alt="${i.n}" loading="lazy" onerror="this.remove()">` : ''}</div>
      <div class="info"><h4>${i.n}</h4><p>${i.d}</p></div>
      <span class="price">${i.p}k</span>
    </article>`).join('');
  mtabs.forEach(b => { const on = b.dataset.m === key; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
}
mtabs.forEach(b => b.addEventListener('click', () => showMenu(b.dataset.m)));
showMenu('food');

/* ==========================================================
   BƯỚC 3 · mở bao lì xì → nhận 5% / 10% → đặt bàn kèm ưu đãi
   ========================================================== */
const coupon = $('#coupon'), form = $('#form'), hintEl = $('#envhint');
let deal = null; try { deal = JSON.parse(sessionStorage.getItem('morico_deal')); } catch (e) { }
$('#pdesc').textContent = PROMO.desc; $('#pterms').textContent = PROMO.terms;
function showDeal() {
  $('#pct').innerHTML = `<small>Giảm</small>${deal.pct}%`;
  $('#cpct').textContent = 'Giảm ' + deal.pct + '%';
  $('#fcode').textContent = 'giảm ' + deal.pct + '%';
  hintEl.textContent = 'Chúc mừng! Bạn nhận được ưu đãi giảm ' + deal.pct + '%';
  coupon.hidden = false; form.hidden = false;
}
function openEnv() {
  if (env.classList.contains('open')) return;
  if (!deal) {
    const pct = PROMO.tiers[Math.floor(Math.random() * PROMO.tiers.length)];
    deal = { pct };
    try { sessionStorage.setItem('morico_deal', JSON.stringify(deal)); } catch (e) { }
  }
  env.classList.add('open');
  window.Music && Music.chime && Music.chime();
  setTimeout(() => { showDeal(); coupon.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 1900 * k);
}
env.addEventListener('click', openEnv);
env.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), openEnv()));
if (deal && deal.pct) { env.classList.add('open', 'instant'); showDeal(); requestAnimationFrame(() => requestAnimationFrame(() => env.classList.remove('instant'))); }
else deal = null;

/* form đặt bàn */
const f = form, g = $('#guests'), d = $('#date');
const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
d.min = today.toISOString().slice(0, 10);
f.querySelectorAll('[data-d]').forEach(b => b.onclick = () => g.value = Math.min(20, Math.max(1, +g.value + +b.dataset.d)));
f.addEventListener('submit', e => {
  e.preventDefault();
  const v = Object.fromEntries(new FormData(f)), err = $('#err');
  const bad = !deal ? 'Bạn hãy mở bao lì xì để nhận ưu đãi trước nhé.'
    : !v.name.trim() ? 'Bạn vui lòng nhập họ và tên.'
      : !/^(\+84|0)\d{9}$/.test(v.phone.replace(/[\s.-]/g, '')) ? 'Số điện thoại cần có 10 chữ số, ví dụ 0901 234 567.'
        : !v.branch ? 'Bạn vui lòng chọn chi nhánh.'
          : !v.date ? 'Bạn vui lòng chọn ngày.' : !v.time ? 'Bạn vui lòng chọn giờ.' : '';
  err.textContent = bad; if (bad) return;
  v.discount = deal.pct;
  v.code = 'MR-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  sessionStorage.setItem('morico', JSON.stringify(v));
  document.body.style.transition = 'opacity .8s'; document.body.style.opacity = 0;
  setTimeout(() => location.href = 'confirm.html', 800);
});

/* dropdown tự vẽ cho các ô chọn trong form */
const all = [];
document.querySelectorAll('#form select').forEach(sel => {
  const dd = document.createElement('div'); dd.className = 'dd';
  const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'dd-btn';
  btn.setAttribute('aria-haspopup', 'listbox');
  const ul = document.createElement('ul'); ul.className = 'dd-list'; ul.setAttribute('role', 'listbox');
  sel.classList.add('dd-native'); sel.tabIndex = -1;
  const sync2 = () => {
    btn.textContent = sel.options[sel.selectedIndex].text;
    btn.classList.toggle('ph', !sel.value);
    ul.querySelectorAll('li').forEach(li => li.classList.toggle('sel', +li.dataset.i === sel.selectedIndex));
  };
  const pick = i => { sel.selectedIndex = i; sel.dispatchEvent(new Event('change', { bubbles: true })); sync2(); };
  [...sel.options].forEach(o => {
    if (!o.value) return;
    const li = document.createElement('li'); li.textContent = o.text; li.dataset.i = o.index;
    li.onclick = e => { e.preventDefault(); pick(o.index); dd.classList.remove('open'); };
    ul.append(li);
  });
  btn.onclick = () => { all.forEach(x => x !== dd && x.classList.remove('open')); dd.classList.toggle('open'); };
  btn.onkeydown = e => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    pick(Math.min(sel.options.length - 1, Math.max(1, sel.selectedIndex + (e.key === 'ArrowDown' ? 1 : -1))));
  };
  dd.append(btn, ul); sel.after(dd); all.push(dd); sync2();
  f.addEventListener('reset', () => setTimeout(sync2, 0));
});
document.addEventListener('click', e => all.forEach(x => x.contains(e.target) || x.classList.remove('open')));
document.addEventListener('keydown', e => e.key === 'Escape' && all.forEach(x => x.classList.remove('open')));