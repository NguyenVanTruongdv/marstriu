/* Nhạc nền: phát file MP3 tự host (không dùng YouTube nên không bao giờ hiện video)
   Đặt file nhạc tại: audio/nhac-nen.mp3
   Bắt đầu khi khách bấm đồng xu
*/
(function () {
  const SRC = 'audio/nhac-nen.mp3';
  const VOLUME = 0.6;

  let audio = null;
  let wantPlay = false;
  let muted = false;
  let btn = null;
  let ctx = null;

  function getAudio() {
    if (audio) return audio;
    audio = new Audio(SRC);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = VOLUME;
    audio.muted = muted;
    audio.setAttribute('playsinline', '');
    return audio;
  }

  /* Nút bật / tắt nhạc */
  function addBtn() {
    if (btn) return;

    btn = document.createElement('button');
    btn.className = 'mbtn';
    btn.type = 'button';
    btn.textContent = '♪';
    btn.setAttribute('aria-label', 'Bật hoặc tắt nhạc');

    btn.onclick = function () {
      muted = !muted;
      btn.classList.toggle('off', muted);
      if (audio) audio.muted = muted;
    };

    document.body.appendChild(btn);
  }

  /* Tiếng chuông nhỏ khi bật đèn */
  function chime() {
    if (!ctx || muted) return;

    [880, 1318.5, 1760].forEach(function (f, i) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const t = ctx.currentTime + i * 0.12;

      o.type = 'sine';
      o.frequency.value = f;

      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);

      o.connect(g);
      g.connect(ctx.destination);

      o.start(t);
      o.stop(t + 1.5);
    });
  }

  /* Tạm dừng khi khách chuyển tab / khóa màn hình, quay lại thì phát tiếp */
  document.addEventListener('visibilitychange', function () {
    if (!audio || !wantPlay) return;
    if (document.hidden) audio.pause();
    else audio.play().catch(function () {});
  });

  /* Bắt đầu phát nhạc khi khách bấm đồng xu (phải gọi ngay trong lúc bấm) */
  window.Music = {
    start: function () {
      wantPlay = true;

      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.resume) ctx.resume();
      } catch (e) {}

      getAudio().play().catch(function () {});

      addBtn();
    },

    chime: chime
  };
})();