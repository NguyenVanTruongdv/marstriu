const $ = s => document.querySelector(s);
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---- đọc dữ liệu đặt bàn (demo: sessionStorage) ---- */
let v = null;
try { v = JSON.parse(sessionStorage.getItem('morico')); } catch (e) { }
if (!v) {
  $('#title').textContent = 'Chưa có thông tin đặt bàn';
  $('#sub').innerHTML = 'Bạn hãy quay lại để chọn ngày giờ nhé. <a href="index.html#uudai" style="color:var(--red);text-decoration:underline">Mở lì xì & đặt bàn tại Morico</a>';
  $('#env').style.display = 'none';
} else {
  const date = new Date(v.date + 'T00:00:00').toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
  const rows = [['Khách', v.name], ['Điện thoại', v.phone], ['Chi nhánh', v.branch], ['Thời gian', v.time + ', ' + date], ['Số khách', v.guests + ' người']];
  if (v.discount) rows.push(['Ưu đãi lì xì', 'Giảm ' + v.discount + '%']);
  if (v.note && v.note.trim()) rows.push(['Ghi chú', v.note]);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  $('#code').textContent = v.code;
  $('#dl').innerHTML = rows.map(r => `<dt>${r[0]}</dt><dd>${esc(r[1])}</dd>`).join('');
  $('#title').textContent = 'Cảm ơn ' + v.name.trim().split(' ').pop() + ', chỗ ngồi đã được giữ';

  const env = $('#env');
  const open = () => {
    if (env.classList.contains('open')) return;
    env.classList.add('open');
    $('#sub').textContent = 'Lời chúc đầu xuân: bình an, ấm áp và đủ đầy.' + (v.discount ? ' Ưu đãi giảm ' + v.discount + '% đã được gắn vào bàn của bạn, nhớ báo nhân viên khi đến quán nhé.' : '');
    setTimeout(() => $('#detail').classList.add('in'), 100);
    setTimeout(() => $('#detail').scrollIntoView({ behavior: 'smooth', block: 'center' }), 1800);
  };
  env.addEventListener('click', open);
  env.addEventListener('keydown', e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open()));
}

/* ---- cánh hoa rơi chậm ---- */
const cv = $('#petals'), cx = cv.getContext('2d');
let W, H; const resize = () => { W = cv.width = innerWidth; H = cv.height = innerHeight; };
addEventListener('resize', resize); resize();
const cols = ['#f7d9dc', '#fff4f0', '#f2b8c0', '#e8b84a'];
const petals = Array.from({ length: innerWidth < 700 ? 20 : 36 }, () => ({
  x: rnd(0, W), y: rnd(-H, H), r: rnd(5, 10), c: cols[Math.floor(rnd(0, 4))],
  vy: rnd(.3, .8), ph: rnd(0, 6.28), rot: rnd(0, 6.28), vr: rnd(-.015, .015)
}));
let t = 0;
(function loop() {
  cx.clearRect(0, 0, W, H); t += .01;
  petals.forEach(p => {
    p.y += p.vy; p.x += Math.sin(t * 2 + p.ph) * .6 + .2; p.rot += p.vr;
    if (p.y > H + 20) { p.y = -20; p.x = rnd(0, W); }
    if (p.x > W + 20) p.x = -20;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot); cx.globalAlpha = .8; cx.fillStyle = p.c;
    cx.beginPath(); cx.ellipse(0, 0, p.r, p.r * .55, 0, 0, 6.28); cx.fill(); cx.restore();
  });
  requestAnimationFrame(loop);
})();