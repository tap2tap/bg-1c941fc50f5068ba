// Shared helpers for every game: storage, sound, service worker.
(function () {
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  let ctx = null;
  const sound = {
    get on() { return store.get('hub-sound', '1') !== '0'; },
    set on(v) { store.set('hub-sound', v ? '1' : '0'); },
    // Short synth beep. iOS only allows audio after a user tap, so the first
    // call must come from a tap handler (the Start button does this).
    tone(freq, dur = 0.09, type = 'sine', vol = 0.08) {
      if (!sound.on) return;
      try {
        ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
        if (ctx.state === 'suspended') ctx.resume();
        const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
        o.type = type; o.frequency.value = freq;
        g.gain.setValueAtTime(vol, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g).connect(ctx.destination);
        o.start(t); o.stop(t + dur + 0.02);
      } catch (e) {}
    }
  };

  // Stop pinch / double-tap zoom from fighting with fast tapping.
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('dblclick', e => e.preventDefault());

  // Register the root service worker (works only over HTTPS, not inside the Claude viewer).
  window.registerSW = function (path) {
    if (!('serviceWorker' in navigator)) return;
    try { navigator.serviceWorker.register(path).catch(() => {}); } catch (e) {}
  };

  window.Hub = { store, sound };
})();
