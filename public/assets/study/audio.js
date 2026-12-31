(() => {
  const button = document.getElementById('sound');
  const player = document.getElementById('player');
  const control = player?.querySelector('.transport button');
  const progress = player?.querySelector('input');
  const elapsed = player?.querySelector('time');
  const song = new Audio();
  song.preload = 'none';
  song.loop = true;
  song.volume = .22;
  song.src = new URL('seotulgo.mp3', document.currentScript.src).href;
  let enabled = true;
  let running = false;

  function playing() {
    return enabled && !song.paused && !song.error;
  }

  function clock(t) {
    return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  }

  function updatePosition() {
    if (!player?.open) return;
    const t = song.currentTime;
    const duration = Number.isFinite(song.duration) ? song.duration : 0;
    progress.disabled = !duration;
    progress.max = duration || 1;
    progress.value = t;
    progress.style.setProperty('--position', (duration ? 100 * t / duration : 0) + '%');
    elapsed.textContent = clock(t);
    progress.setAttribute('aria-valuetext', duration ? clock(t) + ' of ' + clock(duration) : clock(t));
  }

  function sync(event) {
    const on = playing();
    if (!on || event?.type === 'waiting' || event?.type === 'seeking') running = false;
    if (event?.type === 'playing' || event?.type === 'seeked') running = on;
    button.setAttribute('aria-pressed', String(on));
    button.lastElementChild.textContent = on ? 'Music on' : 'Music off';
    if (!player) return;
    player.dataset.playing = String(on);
    player.dataset.running = String(running && player.open);
    control.setAttribute('aria-label', on ? 'Pause' : 'Play');
    player.querySelector('.playback-error').hidden = !song.error;
    updatePosition();
  }

  function start() {
    if (song.error) song.load();
    song.play().then(() => sync(), () => sync());
    sync();
  }

  function toggle() {
    enabled = !playing();
    if (enabled) start();
    else {
      song.pause();
      sync();
    }
    return playing();
  }

  function openPlayer() {
    if (!player) return toggle();
    if (player.open) return;
    const cover = player.querySelector('.album img');
    if (!cover.hasAttribute('src')) cover.src = cover.dataset.cover;
    player.showModal();
    control.focus({preventScroll:true});
    if (!playing()) {
      enabled = true;
      start();
    } else sync();
  }

  if (player) {
    button.setAttribute('aria-haspopup','dialog');
    control.onclick = toggle;
    player.querySelector('.s-close').onclick = () => player.close();
    player.addEventListener('click', event => {
      if (event.target === player) player.close();
    });
    player.addEventListener('close', () => sync());
    progress.oninput = () => {
      if (Number.isFinite(song.duration)) song.currentTime = progress.valueAsNumber;
      updatePosition();
    };
    song.addEventListener('timeupdate', updatePosition);
    song.addEventListener('loadedmetadata', updatePosition);
    // Let a second visit resume the same recording at its current position.
    player.addEventListener('keydown', event => {
      event.stopPropagation();
      if (event.code === 'Space' && event.target.tagName !== 'BUTTON') {
        event.preventDefault();
        if (!event.repeat) toggle();
      }
    });
  }

  function unlock(event) {
    if (player?.open || button.contains(event.target)) return;
    if (enabled && song.paused && !song.error) start();
  }

  for (const type of ['playing', 'pause', 'error', 'waiting', 'seeking', 'seeked']) {
    song.addEventListener(type, sync);
  }
  window.studySound = { get playing() { return playing(); }, toggle, openPlayer };
  button.onclick = openPlayer;
  window.addEventListener('pointerup', unlock);
  window.addEventListener('keydown', unlock);
  start();
})();
