/* Nhạc nền: phát bài YouTube qua IFrame API (bắt đầu khi khách bấm đồng xu) */
(function () {
  const VIDEO_ID = 'sEe0n8lZXcE';
  let player = null, ready = false, wantPlay = false, muted = false, btn = null, ctx = null;

  /* khung phát ẩn */
  const host = document.createElement('div');
  host.setAttribute('aria-hidden', 'true');
  host.style.cssText = 'position:fixed;left:-9999px;top:0;width:200px;height:200px;opacity:0;pointer-events:none';
  const holder = document.createElement('div');
  host.appendChild(holder);
  document.body.appendChild(host);

  window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player(holder, {
      width: '200', height: '200', videoId: VIDEO_ID,
      playerVars: { autoplay: 0, controls: 0, loop: 1, playlist: VIDEO_ID, playsinline: 1, rel: 0, modestbranding: 1 },
      events: {
        onReady: function () {
          ready = true; player.setVolume(60);
          if (muted) player.mute();
          if (wantPlay) player.playVideo();
        },
        onStateChange: function (e) { if (e.data === YT.PlayerState.ENDED) player.playVideo(); }
      }
    });
  };
  const s = document.createElement('script');
  s.src = 'https://www.youtube.com/iframe_api';
  document.head.appendChild(s);

  /* nút bật/tắt tiếng */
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
      if (player && ready) muted ? player.mute() : player.unMute();
    };
    document.body.appendChild(btn);
  }

  /* tiếng chuông nhỏ khi bốt sáng đèn */
  function chime() {
    if (!ctx || muted) return;
    [880, 1318.5, 1760].forEach(function (f, i) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.12;
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + 1.5);
    });
  }

  window.Music = {
    start: function () {
      wantPlay = true;
      try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume && ctx.resume(); } catch (e) { }
      if (ready && player) player.playVideo();
      addBtn();
    },
    chime: chime
  };
})();