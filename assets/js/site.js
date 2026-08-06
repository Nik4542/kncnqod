(() => {
  const toggle = document.querySelector('[data-nav-toggle]');
  const navigation = document.querySelector('[data-navigation]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const setNavigation = (open, returnFocus = false) => {
    if (!toggle || !navigation) return;

    toggle.setAttribute('aria-expanded', String(open));
    toggle.querySelector('i')?.classList.toggle('ph-list', !open);
    toggle.querySelector('i')?.classList.toggle('ph-x', open);
    toggle.querySelector('.sr-only').textContent = open ? 'Menü schließen' : 'Menü öffnen';
    navigation.dataset.open = String(open);
    document.body.classList.toggle('nav-is-open', open);

    if (open) {
      navigation.querySelector('a')?.focus();
    } else if (returnFocus) {
      toggle.focus();
    }
  };

  if (toggle && navigation) {
    toggle.addEventListener('click', () => {
      setNavigation(toggle.getAttribute('aria-expanded') !== 'true');
    });

    navigation.addEventListener('click', (event) => {
      if (event.target.closest('a')) setNavigation(false);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 820 && toggle.getAttribute('aria-expanded') === 'true') {
        setNavigation(false);
      }
    });

    document.addEventListener('keydown', (event) => {
      if (toggle.getAttribute('aria-expanded') !== 'true') return;

      if (event.key === 'Escape') {
        event.preventDefault();
        setNavigation(false, true);
        return;
      }

      if (event.key !== 'Tab') return;
      const focusable = [toggle, ...navigation.querySelectorAll('a')];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  const revealItems = [...document.querySelectorAll('[data-reveal]')];

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });

    revealItems.forEach((item) => observer.observe(item));
  }

  const photoRails = [...document.querySelectorAll('[data-photo-rail]')];

  photoRails.forEach((rail) => {
    const track = rail.querySelector('.preview-grid__track');
    const loopGroup = track?.querySelector('.preview-grid__group');

    if (!track || !loopGroup) return;

    rail.classList.add('is-interactive');

    let activePointerId = null;
    let pointerStartX = 0;
    let pointerStartY = 0;
    let previousPointerX = 0;
    let gestureAxis = null;
    let suppressClick = false;
    let resumeAfterPointer = false;
    let fallbackPosition = 0;
    let fallbackControlActive = false;

    const getRailAnimation = () => {
      if (reduceMotion || typeof track.getAnimations !== 'function') return null;

      return track.getAnimations().find((animation) => animation.effect?.target === track) || null;
    };

    const getLoopWidth = () => loopGroup.getBoundingClientRect().width;

    const getDuration = (animation) => {
      const effectDuration = Number(animation?.effect?.getComputedTiming?.().duration);
      if (Number.isFinite(effectDuration) && effectDuration > 0) return effectDuration;

      const frame = rail.closest('.preview-grid-frame');
      const rawDuration = getComputedStyle(frame || rail).getPropertyValue('--preview-duration').trim();
      const duration = Number.parseFloat(rawDuration);

      if (!Number.isFinite(duration) || duration <= 0) return 38000;
      return rawDuration.endsWith('ms') ? duration : duration * 1000;
    };

    const normalizeFallbackPosition = (position, loopWidth) => {
      if (loopWidth <= 0) return 0;

      const progress = (((-position) % loopWidth) + loopWidth) % loopWidth;
      return -progress;
    };

    const readTranslationX = () => {
      const transform = getComputedStyle(track).transform;
      if (!transform || transform === 'none') return 0;

      const values = transform.slice(transform.indexOf('(') + 1, -1)
        .split(',')
        .map((value) => Number.parseFloat(value));

      if (transform.startsWith('matrix3d(')) return Number.isFinite(values[12]) ? values[12] : 0;
      if (transform.startsWith('matrix(')) return Number.isFinite(values[4]) ? values[4] : 0;
      return 0;
    };

    const beginFallbackControl = () => {
      if (reduceMotion || fallbackControlActive) return;

      const loopWidth = getLoopWidth();
      fallbackPosition = normalizeFallbackPosition(readTranslationX(), loopWidth);
      track.style.animation = 'none';
      track.style.transform = `translate3d(${fallbackPosition}px, 0, 0)`;
      fallbackControlActive = true;
    };

    const resumeFallbackAnimation = () => {
      if (reduceMotion || !fallbackControlActive) return;

      const loopWidth = getLoopWidth();
      const duration = getDuration(null);
      const progress = loopWidth > 0 ? ((-fallbackPosition / loopWidth) * duration) : 0;

      track.style.animation = '';
      track.style.animationDelay = `-${progress}ms`;
      track.style.transform = '';
      fallbackControlActive = false;
    };

    const shiftByPixels = (pixelDelta) => {
      const animation = getRailAnimation();

      if (!animation) {
        if (!reduceMotion) {
          beginFallbackControl();
          const loopWidth = getLoopWidth();
          fallbackPosition = normalizeFallbackPosition(fallbackPosition - pixelDelta, loopWidth);
          track.style.transform = `translate3d(${fallbackPosition}px, 0, 0)`;
          if (activePointerId === null) resumeFallbackAnimation();
          return;
        }

        const maximum = Math.max(0, rail.scrollWidth - rail.clientWidth);
        rail.scrollLeft = Math.min(maximum, Math.max(0, rail.scrollLeft + pixelDelta));
        return;
      }

      const loopWidth = getLoopWidth();
      if (loopWidth <= 0) return;

      const duration = getDuration(animation);
      const currentTime = Number(animation.currentTime) || 0;
      const nextTime = currentTime + (pixelDelta / loopWidth) * duration;
      animation.currentTime = ((nextTime % duration) + duration) % duration;
    };

    const pauseForPointer = () => {
      const animation = getRailAnimation();

      if (animation) {
        resumeAfterPointer = animation.playState !== 'paused';
        animation.pause();
        return;
      }

      resumeAfterPointer = !reduceMotion;
      beginFallbackControl();
    };

    const resumeFromPointer = () => {
      if (resumeAfterPointer) {
        const animation = getRailAnimation();
        if (animation) animation.play();
        else resumeFallbackAnimation();
      }

      resumeAfterPointer = false;
    };

    const finishPointer = (event = null) => {
      if (activePointerId === null) return;
      if (event && event.pointerId !== activePointerId) return;

      const pointerId = activePointerId;
      activePointerId = null;

      if (rail.hasPointerCapture?.(pointerId)) {
        rail.releasePointerCapture(pointerId);
      }

      gestureAxis = null;
      rail.classList.remove('is-dragging');
      resumeFromPointer();
    };

    rail.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse' && event.button !== 0) return;
      if (activePointerId !== null) return;

      activePointerId = event.pointerId;
      pointerStartX = event.clientX;
      pointerStartY = event.clientY;
      previousPointerX = event.clientX;
      gestureAxis = event.pointerType === 'mouse' ? 'horizontal' : null;
      suppressClick = false;

      rail.setPointerCapture?.(event.pointerId);
      rail.classList.add('is-dragging');
      pauseForPointer();
    });

    rail.addEventListener('pointermove', (event) => {
      if (event.pointerId !== activePointerId) return;

      const distanceX = event.clientX - pointerStartX;
      const distanceY = event.clientY - pointerStartY;

      if (!gestureAxis && Math.max(Math.abs(distanceX), Math.abs(distanceY)) >= 5) {
        gestureAxis = Math.abs(distanceX) > Math.abs(distanceY) ? 'horizontal' : 'vertical';
        if (gestureAxis === 'horizontal') rail.classList.add('is-dragging');
      }

      if (gestureAxis !== 'horizontal') return;

      const pointerDelta = event.clientX - previousPointerX;
      previousPointerX = event.clientX;
      suppressClick = suppressClick || Math.abs(distanceX) > 6;
      event.preventDefault();
      shiftByPixels(-pointerDelta);
    }, { passive: false });

    rail.addEventListener('pointerup', finishPointer);
    rail.addEventListener('pointercancel', finishPointer);
    rail.addEventListener('lostpointercapture', finishPointer);

    rail.addEventListener('wheel', (event) => {
      const horizontalWheel = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (!horizontalWheel && !event.shiftKey) return;

      const rawDelta = horizontalWheel ? event.deltaX : event.deltaY;
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? rail.clientWidth : 1;
      event.preventDefault();
      shiftByPixels(rawDelta * unit);
    }, { passive: false });

    rail.addEventListener('keydown', (event) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;

      event.preventDefault();
      const direction = event.key === 'ArrowRight' ? 1 : -1;
      const step = Math.min(320, rail.clientWidth * 0.72);
      shiftByPixels(direction * step);
    });

    rail.addEventListener('dragstart', (event) => event.preventDefault());
    rail.addEventListener('click', (event) => {
      if (!suppressClick) return;

      event.preventDefault();
      event.stopPropagation();
      suppressClick = false;
    });

    window.addEventListener('blur', () => finishPointer());
  });

})();
