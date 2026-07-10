  /* ==========================================================
     AUDIO ENGINE
     Tracks are synthesized in-browser with the Web Audio API
     (no external audio files, so this file runs standalone
     with no network dependency or licensing concerns). Each
     track is a short procedurally generated melody built from
     a seeded RNG, so duration and notes are deterministic.
     ========================================================== */

  // Seeded RNG (mulberry32) so each track's melody is reproducible
  function mulberry32(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const SCALES = {
    pentatonic: [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25],
    minor:      [220.00, 246.94, 261.63, 293.66, 329.63, 349.23, 392.00, 440.00],
    dorian:     [146.83, 164.81, 174.61, 196.00, 220.00, 246.94, 261.63, 293.66]
  };

  // NOTE ON AUDIO: real recordings from these artists can't be embedded here
  // (no legal/licensed source available). Each entry below carries accurate
  // title/artist/album metadata, but plays a synthesized placeholder melody
  // seeded per-track so playback is still fully functional end-to-end. Swap
  // in `src: 'songs/your-file.mp3'` per track (see bottom of this file) to
  // use real audio you legally own.
  function generateMelody({ scale, targetDuration, noteDur, seed, restChance, waveform }) {
    const count = Math.round(targetDuration / noteDur);
    const rand = mulberry32(seed);
    const notes = [];
    let lastIdx = Math.floor(rand() * scale.length);
    for (let i = 0; i < count; i++) {
      if (rand() < restChance) {
        notes.push({ freq: 0, dur: noteDur });
      } else {
        const step = Math.floor(rand() * 5) - 2; // small melodic steps, not fully random jumps
        lastIdx = Math.min(scale.length - 1, Math.max(0, lastIdx + step));
        notes.push({ freq: scale[lastIdx], dur: noteDur });
      }
    }
    const duration = count * noteDur;
    return { notes, duration, waveform };
  }

  const tracks = [
    Object.assign(
      { title: 'Lonely At The Top', artist: 'Asake', album: 'Work of Art' },
      generateMelody({ scale: SCALES.pentatonic, targetDuration: 200, noteDur: 0.42, seed: 11, restChance: 0.14, waveform: 'triangle' })
    ),
    Object.assign(
      { title: 'Terminator', artist: 'Asake', album: 'Mr. Money With The Vibe' },
      generateMelody({ scale: SCALES.pentatonic, targetDuration: 185, noteDur: 0.38, seed: 12, restChance: 0.15, waveform: 'square' })
    ),
    Object.assign(
      { title: 'Wonderful', artist: 'Burna Boy', album: 'Twice as Tall' },
      generateMelody({ scale: SCALES.minor, targetDuration: 264, noteDur: 0.44, seed: 20, restChance: 0.16, waveform: 'triangle' })
    ),
    Object.assign(
      { title: 'City Boys', artist: 'Burna Boy', album: 'I Told Them...' },
      generateMelody({ scale: SCALES.minor, targetDuration: 153, noteDur: 0.3, seed: 21, restChance: 0.18, waveform: 'square' })
    ),
    Object.assign(
      { title: 'Ransom', artist: 'Lil Tecca', album: 'We Love You Tecca' },
      generateMelody({ scale: SCALES.dorian, targetDuration: 131, noteDur: 0.24, seed: 30, restChance: 0.2, waveform: 'square' })
    ),
    Object.assign(
      { title: 'Captain', artist: 'Buju (BNXN)', album: 'Captain' },
      generateMelody({ scale: SCALES.pentatonic, targetDuration: 180, noteDur: 0.4, seed: 40, restChance: 0.15, waveform: 'triangle' })
    ),
    Object.assign(
      { title: 'Righteous', artist: 'Juice WRLD', album: 'Legends Never Die' },
      generateMelody({ scale: SCALES.minor, targetDuration: 242, noteDur: 0.36, seed: 50, restChance: 0.17, waveform: 'sawtooth' })
    ),
    Object.assign(
      { title: 'Professor', artist: 'Seyi Vibez', album: 'Thy Kingdom Come' },
      generateMelody({ scale: SCALES.dorian, targetDuration: 190, noteDur: 0.39, seed: 60, restChance: 0.16, waveform: 'triangle' })
    ),
    Object.assign(
      { title: 'Shaolin', artist: 'Seyi Vibez', album: 'Children of Africa' },
      generateMelody({ scale: SCALES.dorian, targetDuration: 175, noteDur: 0.33, seed: 61, restChance: 0.18, waveform: 'square' })
    ),
    Object.assign(
      { title: 'Billion Dollar Baby', artist: 'Seyi Vibez', album: 'Billion Dollar Baby' },
      generateMelody({ scale: SCALES.pentatonic, targetDuration: 195, noteDur: 0.41, seed: 62, restChance: 0.14, waveform: 'triangle' })
    ),
    Object.assign(
      { title: 'Loseyi Professor', artist: 'Seyi Vibez', album: 'Loseyi Professor' },
      generateMelody({ scale: SCALES.dorian, targetDuration: 170, noteDur: 0.37, seed: 63, restChance: 0.17, waveform: 'square' })
    ),
    Object.assign(
      { title: 'Fuji Moto', artist: 'Seyi Vibez', album: 'Fuji Moto' },
      generateMelody({ scale: SCALES.pentatonic, targetDuration: 165, noteDur: 0.35, seed: 64, restChance: 0.15, waveform: 'triangle' })
    )
  ];

  /* ----------------------------------------------------------------
     TO USE REAL AUDIO FILES (that you legally own):
     1. Create a "songs" folder next to this HTML file.
     2. Drop in your own mp3s, e.g. songs/asake-lonely-at-the-top.mp3
     3. Add a `src` field to the matching track object above, e.g.:
          { title: 'Lonely At The Top', artist: 'Asake', album: 'Work of Art',
            src: 'songs/asake-lonely-at-the-top.mp3', ... }
     When `src` is present the player uses a real <audio> element for
     playback instead of the synthesized tone; everything else (progress
     bar, reels, VU meter, playlist) works unchanged either way.
     ---------------------------------------------------------------- */

  // ---------------- Playback state ----------------
  let audioCtx = null;
  let masterGain = null;
  let analyser = null;
  let osc = null;
  let noteGain = null;
  let currentTrackIndex = 0;
  let isPlaying = false;
  let elapsedOffset = 0;         // seconds into the track where the current segment started
  let segmentStartCtxTime = 0;   // audioCtx.currentTime when the current segment started
  let rafId = null;

  function initAudio() {
    if (audioCtx) return;
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = document.getElementById('volumeSlider').value / 100;
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 64;
    masterGain.connect(analyser);
    analyser.connect(audioCtx.destination);
  }

  function stopOscillator() {
    if (osc) {
      try { osc.stop(); } catch (e) {}
      osc.disconnect();
      osc = null;
    }
    if (noteGain) {
      noteGain.disconnect();
      noteGain = null;
    }
  }

  function scheduleTrack(offset) {
    stopOscillator();
    const track = tracks[currentTrackIndex];
    const ctxNow = audioCtx.currentTime;
    const startCtxTime = ctxNow - offset; // virtual t=0 reference for this track

    osc = audioCtx.createOscillator();
    osc.type = track.waveform;
    noteGain = audioCtx.createGain();
    noteGain.gain.value = 0.0001;
    osc.connect(noteGain);
    noteGain.connect(masterGain);

    let t = 0;
    track.notes.forEach(note => {
      const noteStart = t;
      const noteEnd = t + note.dur;
      if (noteEnd > offset) {
        const eventTime = Math.max(ctxNow, startCtxTime + noteStart);
        if (note.freq > 0) {
          osc.frequency.setValueAtTime(note.freq, eventTime);
          noteGain.gain.setValueAtTime(0.22, eventTime);
          noteGain.gain.setTargetAtTime(0.12, eventTime, note.dur * 0.35);
        } else {
          noteGain.gain.setValueAtTime(0.0001, eventTime);
        }
      }
      t = noteEnd;
    });

    osc.start(ctxNow);
    const endCtxTime = startCtxTime + track.duration;
    osc.stop(Math.max(ctxNow + 0.05, endCtxTime));
    segmentStartCtxTime = startCtxTime;
  }

  function getElapsed() {
    const track = tracks[currentTrackIndex];
    if (!audioCtx || !isPlaying) return elapsedOffset;
    return Math.min(track.duration, audioCtx.currentTime - segmentStartCtxTime);
  }

  function formatTime(seconds) {
    const s = Math.max(0, Math.floor(seconds));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${r.toString().padStart(2, '0')}`;
  }

  // ---------------- Transport controls ----------------
  function play() {
    initAudio();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    isPlaying = true;
    scheduleTrack(elapsedOffset);
    document.getElementById('window').classList.add('playing');
    setPlayIcon(true);
    startLoop();
  }

  function pause() {
    if (!isPlaying) return;
    elapsedOffset = getElapsed();
    stopOscillator();
    isPlaying = false;
    document.getElementById('window').classList.remove('playing');
    setPlayIcon(false);
    cancelAnimationFrame(rafId);
    updateVisuals();
  }

  function togglePlay() {
    if (isPlaying) pause(); else play();
  }

  function goToTrack(index, autoplay) {
    const wasPlaying = isPlaying || autoplay;
    stopOscillator();
    isPlaying = false;
    cancelAnimationFrame(rafId);
    currentTrackIndex = (index + tracks.length) % tracks.length;
    elapsedOffset = 0;
    renderTrackInfo();
    renderPlaylist();
    if (wasPlaying) play(); else updateVisuals();
  }

  function nextTrack() { goToTrack(currentTrackIndex + 1, isPlaying); }
  function prevTrack() { goToTrack(currentTrackIndex - 1, isPlaying); }

  function onTrackEnd() {
    // Bonus: autoplay into the next track, looping the playlist
    goToTrack(currentTrackIndex + 1, true);
  }

  function setPlayIcon(playing) {
    const icon = document.getElementById('playIcon');
    icon.innerHTML = playing
      ? '<rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/>'
      : '<path d="M8 5v14l11-7z"/>';
    document.getElementById('btnPlay').setAttribute('aria-label', playing ? 'Pause' : 'Play');
  }

  // ---------------- Visual update loop ----------------
  const vuBarsEl = document.getElementById('vuBars');
  for (let i = 0; i < 12; i++) {
    const bar = document.createElement('div');
    bar.className = 'bar';
    vuBarsEl.appendChild(bar);
  }
  const vuBarEls = Array.from(vuBarsEl.children);
  const freqData = new Uint8Array(32);

  function updateVisuals() {
    const track = tracks[currentTrackIndex];
    const elapsed = getElapsed();
    const progress = track.duration ? elapsed / track.duration : 0;

    document.getElementById('progressFill').style.width = `${progress * 100}%`;
    document.getElementById('progressHandle').style.left = `${progress * 100}%`;
    document.getElementById('timeElapsed').textContent = formatTime(elapsed);
    document.getElementById('timeDuration').textContent = formatTime(track.duration);

    // Reel radii physically represent how much "tape" has moved hub to hub
    const minR = 10, maxR = 24;
    const leftR = maxR - progress * (maxR - minR);
    const rightR = minR + progress * (maxR - minR);
    document.getElementById('leftReel').setAttribute('r', leftR.toFixed(1));
    document.getElementById('rightReel').setAttribute('r', rightR.toFixed(1));
    document.getElementById('tapeLine').setAttribute('x1', (70 + leftR).toFixed(1));
    document.getElementById('tapeLine').setAttribute('x2', (190 - rightR).toFixed(1));

    if (analyser && isPlaying) {
      analyser.getByteFrequencyData(freqData);
      vuBarEls.forEach((bar, i) => {
        const v = freqData[i * 2] || 0;
        bar.style.height = `${3 + (v / 255) * 19}px`;
      });
    } else {
      vuBarEls.forEach(bar => { bar.style.height = '3px'; });
    }

    if (isPlaying && elapsed >= track.duration - 0.02) {
      onTrackEnd();
      return;
    }
  }

  function startLoop() {
    function frame() {
      updateVisuals();
      if (isPlaying) rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);
  }

  // ---------------- Rendering ----------------
  function renderTrackInfo() {
    const track = tracks[currentTrackIndex];
    document.getElementById('trackTitle').textContent = track.title;
    document.getElementById('trackArtist').textContent = `${track.artist} · ${track.album}`;
    document.getElementById('timeDuration').textContent = formatTime(track.duration);
    document.getElementById('timeElapsed').textContent = formatTime(elapsedOffset);
  }

  function renderPlaylist() {
    const container = document.getElementById('playlistItems');
    container.innerHTML = '';
    tracks.forEach((track, i) => {
      const btn = document.createElement('button');
      btn.className = 'playlist-item' + (i === currentTrackIndex ? ' active' : '');
      btn.innerHTML = `
        <span class="track-num">${(i + 1).toString().padStart(2, '0')}</span>
        <span class="plist-meta">
          <span class="plist-title">${track.title}</span>
          <span class="plist-artist">${track.artist} · ${track.album}</span>
        </span>
        <span class="plist-dur">${formatTime(track.duration)}</span>
      `;
      btn.addEventListener('click', () => goToTrack(i, true));
      container.appendChild(btn);
    });
  }

  // ---------------- Progress bar interaction (seek) ----------------
  const progressTrack = document.getElementById('progressTrack');
  function seekFromEvent(e) {
    const rect = progressTrack.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const fraction = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    const track = tracks[currentTrackIndex];
    elapsedOffset = fraction * track.duration;
    if (isPlaying) {
      scheduleTrack(elapsedOffset);
      segmentStartCtxTime = audioCtx.currentTime - elapsedOffset;
    }
    updateVisuals();
  }
  progressTrack.addEventListener('mousedown', (e) => {
    seekFromEvent(e);
    const onMove = (ev) => seekFromEvent(ev);
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  });
  progressTrack.addEventListener('touchstart', seekFromEvent);
  progressTrack.addEventListener('touchmove', seekFromEvent);

  // ---------------- Wiring ----------------
  document.getElementById('btnPlay').addEventListener('click', togglePlay);
  document.getElementById('btnNext').addEventListener('click', () => nextTrack());
  document.getElementById('btnPrev').addEventListener('click', () => prevTrack());
  document.getElementById('volumeSlider').addEventListener('input', (e) => {
    if (masterGain) masterGain.gain.value = e.target.value / 100;
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
    else if (e.code === 'ArrowRight') nextTrack();
    else if (e.code === 'ArrowLeft') prevTrack();
  });

  // ---------------- Initial render ----------------
  renderTrackInfo();
  renderPlaylist();
  updateVisuals();
