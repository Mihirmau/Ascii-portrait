(() => {
  'use strict';

  const music = document.querySelector('.music');
  const toggle = document.getElementById('music-toggle');
  const play = document.getElementById('music-play');
  const panel = document.getElementById('music-panel');
  const input = document.getElementById('music-file');
  const audio = document.getElementById('music-audio');
  const help = document.getElementById('music-help');
  let objectUrl = null;
  let selectedName = 'Earrings by Malcolm Todd';
  audio.volume = 0.5;

  async function startMusic() {
    try {
      await audio.play();
    } catch (error) {
      if (error.name === 'NotAllowedError' && !audio.error) {
        play.hidden = false;
        help.textContent = 'Tap Play music to start the song.';
      } else if (error.name !== 'AbortError') {
        showAudioError();
      }
    }
  }

  function showAudioError() {
    play.hidden = true;
    help.textContent = objectUrl
      ? 'This file could not be played. Try an MP3 or WAV file.'
      : 'The song is not available yet. You can choose an audio file below or listen on YouTube.';
  }

  audio.addEventListener('loadedmetadata', () => {
    audio.hidden = false;
  });
  audio.addEventListener('playing', () => {
    play.hidden = true;
    help.textContent = `${selectedName}. Playback loops; use the player to pause or adjust volume.`;
  });
  audio.addEventListener('pause', () => {
    if (!audio.error && audio.readyState > 0) play.hidden = false;
  });
  play.addEventListener('click', startMusic);

  for (const event of ['pointerdown', 'pointermove']) {
    music.addEventListener(event, e => e.stopPropagation());
  }

  function closeMusic() {
    audio.pause();
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.textContent = 'Music · Earrings';
  }

  toggle.addEventListener('click', () => {
    if (!panel.hidden) {
      closeMusic();
      return;
    }
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.textContent = 'Close music';
  });

  input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file) return;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    audio.src = objectUrl;
    audio.hidden = false;
    selectedName = file.name;
    help.textContent = `Loading ${file.name}…`;
    await startMusic();
  });

  audio.addEventListener('error', showAudioError);

  music.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) {
      closeMusic();
      toggle.focus();
    }
  });

  // Put earrings.mp3 beside index.html so visitors can hear the bundled song.
  // Audible autoplay is browser-controlled; keep an explicit gesture fallback.
  audio.src = './earrings.mp3';
  startMusic();
})();
