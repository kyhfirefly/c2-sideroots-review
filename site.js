/* Native video controls and details work without JavaScript. */
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const demonstrations = [...document.querySelectorAll('video.demonstration')];
  const userPaused = new WeakSet();
  const inView = new WeakSet();
  const play = video => {
    if (document.hidden || reducedMotion.matches || userPaused.has(video)) return;
    video.play().catch(() => { /* Native controls remain available. */ });
  };
  demonstrations.forEach(video => {
    // Only explicit control interaction changes the user's playback preference.
    video.addEventListener('pointerdown', () => {
      if (video.paused) userPaused.delete(video); else userPaused.add(video);
    });
    video.addEventListener('keydown', event => {
      if (event.code === 'Space' || event.key === 'k') {
        if (video.paused) userPaused.delete(video); else userPaused.add(video);
      }
    });
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) { inView.add(entry.target); play(entry.target); }
        else { inView.delete(entry.target); entry.target.pause(); }
      }
    }, {threshold:.3});
    demonstrations.forEach(video => observer.observe(video));
  }
  document.addEventListener('visibilitychange', () => {
    demonstrations.forEach(video => {
      if (document.hidden) video.pause();
      else if (inView.has(video)) play(video);
    });
  });
  reducedMotion.addEventListener('change', () => {
    demonstrations.forEach(video => {
      if (reducedMotion.matches) video.pause();
      else if (inView.has(video)) play(video);
    });
  });
})();
