
/* Nhạc nền: phát YouTube qua IFrame API
   Bắt đầu khi khách bấm đồng xu
*/
(function () {
  const VIDEO_ID = 'sEe0n8lZXcE';

  let player = null;
  let ready = false;
  let wantPlay = false;
  let muted = false;
  let btn = null;
  let ctx = null;

  /* Khung phát YouTube ẩn hoàn toàn */
  const host = document.createElement('div');

  host.setAttribute('aria-hidden', 'true');

  host.style.cssText = `
    position: fixed !important;
    width: 1px !important;
    height: 1px !important;
    overflow: hidden !important;
    opacity: 0 !important;
    pointer-events: none !important;
    z-index: -9999 !important;
    left: 0 !important;
    top: 0 !important;
  `;

  const holder = document.createElement('div');

  holder.style.cssText = `
    width: 1px !important;
    height: 1px !important;
  `;

  host.appendChild(holder);
  document.body.appendChild(host);

  /* Khởi tạo YouTube Player */
  window.onYouTubeIframeAPIReady = function () {
    player = new YT.Player(holder, {
      width: '1',
      height: '1',
      videoId: VIDEO_ID,

      playerVars: {
        autoplay: 0,
        controls: 0,
        loop: 1,
        playlist: VIDEO_ID,
        playsinline: 1,
        rel: 0,
        modestbranding: 1,
        disablekb: 1
      },

      events: {
        onReady: function () {
          ready = true;

          player.setVolume(60);

          if (muted) {
            player.mute();
          }

          if (wantPlay) {
            player.playVideo();
          }
        },

        onStateChange: function (e) {
          if (e.data === YT.PlayerState.ENDED) {
            player.playVideo();
          }
        }
      }
    });
  };

  /* Tải YouTube IFrame API */
  const s = document.createElement('script');

  s.src = 'https://www.youtube.com/iframe_api';
  s.async = true;

  document.head.appendChild(s);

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

      if (player && ready) {
        if (muted) {
          player.mute();
        } else {
          player.unMute();
        }
      }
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

  /* Bắt đầu phát nhạc khi khách bấm đồng xu */
  window.Music = {
    start: function () {
      wantPlay = true;

      try {
        ctx = ctx || new (
          window.AudioContext ||
          window.webkitAudioContext
        )();

        if (ctx.resume) {
          ctx.resume();
        }
      } catch (e) { }

      if (ready && player) {
        player.playVideo();
      }

      addBtn();
    },

    chime: chime
  };

})();
