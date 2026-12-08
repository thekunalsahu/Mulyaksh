(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const stage = document.querySelector('[data-depth-stage]');
  const cube = document.querySelector('[data-depth-cube]');
  const cards = [...new Set(document.querySelectorAll('.depth-card, .client-product, .product-card, .founder-card, .story-detail-grid article, .admin-stats > div, .login-card'))];
  const root = document.documentElement;
  cards.forEach(card => card.classList.add('depth-card'));
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); }
    }), { threshold: .12 });
    cards.forEach(card => observer.observe(card));
  } else cards.forEach(card => card.classList.add('visible'));

  if (finePointer) {
    document.addEventListener('pointermove', event => {
      root.style.setProperty('--pointer-x', `${event.clientX}px`);
      root.style.setProperty('--pointer-y', `${event.clientY}px`);
    }, { passive: true });
  }

  if (!reduceMotion && finePointer) {
    stage?.addEventListener('pointermove', event => {
      const rect = stage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      cube?.style.setProperty('--cube-x', `${-y * 13}deg`);
      cube?.style.setProperty('--cube-y', `${x * 20}deg`);
      stage.querySelectorAll('[data-float]').forEach((item, index) => {
        const depth = index ? -1 : 1;
        item.style.translate = `${x * 10 * depth}px ${y * 8 * depth}px`;
      });
    }, { passive: true });
    stage?.addEventListener('pointerleave', () => {
      cube?.style.setProperty('--cube-x', '0deg');
      cube?.style.setProperty('--cube-y', '0deg');
      stage.querySelectorAll('[data-float]').forEach(item => { item.style.translate = ''; });
    });

    cards.forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.setProperty('--tilt-x', `${-y * 5}deg`);
        card.style.setProperty('--tilt-y', `${x * 7}deg`);
      }, { passive: true });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
      });
    });

    let pending = false;
    const updateScrollDepth = () => {
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        if (stage && cube) {
          const rect = stage.getBoundingClientRect();
          const offset = Math.max(-1, Math.min(1, (innerHeight * .5 - rect.top - rect.height * .5) / innerHeight));
          cube.style.setProperty('--scroll-cube-x', `${offset * 4}deg`);
          cube.style.setProperty('--scroll-cube-y', `${offset * -8}deg`);
          cube.style.setProperty('--cube-z', `${(1 - Math.abs(offset)) * 10}px`);
        }
        cards.forEach(card => {
          const rect = card.getBoundingClientRect();
          const offset = Math.max(-1, Math.min(1, (innerHeight * .5 - rect.top - rect.height * .5) / innerHeight));
          card.style.setProperty('--scroll-tilt-x', `${offset * -1.5}deg`);
          card.style.setProperty('--scroll-tilt-y', `${offset * 2}deg`);
        });
        pending = false;
      });
    };
    addEventListener('scroll', updateScrollDepth, { passive: true });
    addEventListener('resize', updateScrollDepth, { passive: true });
    updateScrollDepth();
  }
})();
