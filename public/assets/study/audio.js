(() => {
  const button = document.getElementById('sound');
  const song = new Audio();
  song.preload = 'none';
  song.loop = true;
  song.volume = .22;
  song.src = new URL('seotulgo.mp3', document.currentScript.src).href;
  let enabled = true;

  function playing() {
    return enabled && !song.paused && !song.error;
  }

  function sync() {
    const on = playing();
    button.setAttribute('aria-pressed', String(on));
    button.lastElementChild.textContent = on ? 'Music on' : 'Music off';
  }

  function start() {
    // A permission failure leaves the element paused until the first gesture.
    // Read the current state even if an earlier play request was interrupted.
    song.play().then(sync, sync);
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

  function unlock(event) {
    if (enabled && song.paused && !song.error && !button.contains(event.target)) start();
  }

  for (const type of ['playing', 'pause', 'error']) song.addEventListener(type, sync);
  window.studySound = { get playing() { return playing(); }, toggle };
  button.onclick = toggle;
  window.addEventListener('pointerup', unlock);
  window.addEventListener('keydown', unlock);
  start();
})();
