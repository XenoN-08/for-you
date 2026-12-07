(() => {
  const TOTAL_STEPS = 6; // 0..5
  let currentStep = 0;

  const stepViews = Array.from(document.querySelectorAll('.step-view'));
  const dotsContainer = document.getElementById('progress-dots');
  const startBtn = document.getElementById('start-btn');
  const acceptBtn = document.getElementById('accept-btn');
  const replayBtn = document.getElementById('replay-btn');

  // --- 1. Progress Dots ---
  function renderDots() {
    dotsContainer.innerHTML = '';
    for (let i = 0; i < TOTAL_STEPS; i++) {
      const dot = document.createElement('span');
      dot.className = 'progress-dot';
      if (i === currentStep) dot.classList.add('active');
      else if (i < currentStep) dot.classList.add('done');
      dotsContainer.appendChild(dot);
    }
  }

  function resetRunaway(btn) {
    if (btn._originParent && btn.parentElement !== btn._originParent) {
      if (btn._originNextSibling && btn._originNextSibling.parentElement === btn._originParent) {
        btn._originParent.insertBefore(btn, btn._originNextSibling);
      } else {
        btn._originParent.appendChild(btn);
      }
    }
    btn.classList.remove('escaped');
    btn.style.left = '';
    btn.style.top = '';
    btn.style.transform = '';
  }

  function resetAllRunaways() {
    document.querySelectorAll('.btn-runaway').forEach((btn) => {
      resetRunaway(btn);
      btn._dodgeCount = 0;
    });
    document.querySelectorAll('.btn-yes').forEach((btn) => {
      btn.style.transform = '';
    });
    document.querySelectorAll('.tease-message').forEach((el) => {
      el.textContent = '';
    });
  }

  function goToStep(stepIndex) {
    document.querySelectorAll('.btn-runaway.escaped').forEach(resetRunaway);
    currentStep = stepIndex;
    stepViews.forEach((view, idx) => {
      view.classList.toggle('active', idx === stepIndex);
    });
    renderDots();
  }

  // --- 2. Twinkling Stars ---
  function createStars() {
    const container = document.getElementById('stars-container');
    const count = window.innerWidth < 600 ? 45 : 85;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const star = document.createElement('span');
      star.className = 'star';
      const size = (Math.random() * 2.2 + 1).toFixed(1);
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 65}%`;
      star.style.setProperty('--dur', `${(Math.random() * 3 + 2).toFixed(1)}s`);
      star.style.setProperty('--delay', `${(Math.random() * 3).toFixed(1)}s`);
      fragment.appendChild(star);
    }

    container.appendChild(fragment);
  }

  // --- 3. Snowfall Canvas ---
  function initSnow() {
    const canvas = document.getElementById('snow-canvas');
    const ctx = canvas.getContext('2d');
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const flakeCount = width < 600 ? 55 : 105;
    const flakes = Array.from({ length: flakeCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.6 + 0.9,
      vy: Math.random() * 0.95 + 0.35,
      vx: Math.random() * 0.6 - 0.3,
      alpha: Math.random() * 0.55 + 0.35,
      wobble: Math.random() * Math.PI * 2,
    }));

    let windOffset = 0;

    window.addEventListener('resize', () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    });

    window.addEventListener('pointermove', (e) => {
      const normX = (e.clientX / width - 0.5) * 0.6;
      windOffset = normX;
    });

    function animateSnow() {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.wobble += 0.018;
        f.x += f.vx + Math.sin(f.wobble) * 0.35 + windOffset;
        f.y += f.vy;

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(240, 246, 255, ${f.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(animateSnow);
    }

    animateSnow();
  }

  // --- 4. Confetti & Hearts Celebration Canvas ---
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas.getContext('2d');
  let particles = [];
  let confettiRunning = false;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeConfetti();
  window.addEventListener('resize', resizeConfetti);

  function launchCelebration(count = 130) {
    const colors = ['#ffd166', '#ff9f43', '#ff6b6b', '#fff3d6', '#72efdd', '#f72585'];
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.45;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 9 + 3;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 1,
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 12,
        isHeart: Math.random() < 0.25,
      });
    }

    if (!confettiRunning) {
      confettiRunning = true;
      requestAnimationFrame(stepConfetti);
    }
  }

  function drawHeart(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 14, size / 14);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.bezierCurveTo(0, 0, -7, 0, -7, 4);
    ctx.bezierCurveTo(-7, 8, 0, 11, 0, 14);
    ctx.bezierCurveTo(0, 11, 7, 8, 7, 4);
    ctx.bezierCurveTo(7, 0, 0, 0, 0, 4);
    ctx.fill();
    ctx.restore();
  }

  function stepConfetti() {
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    particles = particles.filter((p) => p.alpha > 0.02 && p.y < confettiCanvas.height + 40);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.18;
      p.vx *= 0.99;
      p.rotation += p.vRot;
      p.alpha -= 0.008;

      if (p.isHeart) {
        drawHeart(confettiCtx, p.x, p.y, p.size * 1.1, p.color, Math.max(0, p.alpha));
      } else {
        confettiCtx.save();
        confettiCtx.translate(p.x, p.y);
        confettiCtx.rotate((p.rotation * Math.PI) / 180);
        confettiCtx.globalAlpha = Math.max(0, p.alpha);
        confettiCtx.fillStyle = p.color;
        confettiCtx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        confettiCtx.restore();
      }
    }

    if (particles.length > 0) {
      requestAnimationFrame(stepConfetti);
    } else {
      confettiRunning = false;
    }
  }

  // --- 5. Live Countdown to 20.12.2026 10:00 ---
  function plural(n, forms) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return forms[0];
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1];
    return forms[2];
  }

  function updateCountdown() {
    const target = new Date('2026-12-20T10:00:00');
    const now = new Date();
    const diff = target - now;
    const el = document.getElementById('countdown-values');
    if (!el) return;

    if (diff <= 0) {
      el.textContent = 'Этот волшебный день уже наступил! ✨';
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    el.textContent =
      `${days} ${plural(days, ['день', 'дня', 'дней'])} • ` +
      `${String(hours).padStart(2, '0')} ч • ` +
      `${String(mins).padStart(2, '0')} м • ` +
      `${String(secs).padStart(2, '0')} с`;
  }

  // --- 6. Unclickable Runaway Negative Buttons ---
  function setupRunawayButtons() {
    const runawayButtons = Array.from(document.querySelectorAll('.btn-runaway'));

    runawayButtons.forEach((btn) => {
      btn._dodgeCount = 0;
      btn._originParent = btn.parentElement;
      btn._originNextSibling = btn.nextSibling;
      let lastDodgeTime = 0;

      const phrases = JSON.parse(btn.dataset.phrases || '[]');
      const stepEl = btn.closest('.step-view');
      const stepNum = stepEl ? stepEl.dataset.step : '';
      const teaseEl = document.getElementById(`tease-${stepNum}`);
      const yesBtn = stepEl ? stepEl.querySelector('.btn-yes') : null;

      function dodge(e) {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }

        // Only dodge if this step is currently visible
        if (!stepEl || !stepEl.classList.contains('active')) return;

        const now = performance.now();
        if (now - lastDodgeTime < 120) return;
        lastDodgeTime = now;

        btn._dodgeCount += 1;
        const count = btn._dodgeCount;

        // Show cute tease message
        if (teaseEl && phrases.length > 0) {
          const phrase = phrases[(count - 1) % phrases.length];
          teaseEl.textContent = phrase;
          teaseEl.classList.remove('pop');
          void teaseEl.offsetWidth;
          teaseEl.classList.add('pop');
        }

        // Gently encourage the positive button by growing slightly
        if (yesBtn) {
          const scale = Math.min(1 + count * 0.045, 1.24);
          yesBtn.style.transform = `scale(${scale})`;
        }

        // Move to document.body with fixed positioning so backdrop-filter/transform parents never clip or offset coordinates
        const currentRect = btn.getBoundingClientRect();
        if (!btn.classList.contains('escaped')) {
          document.body.appendChild(btn);
          btn.style.left = `${currentRect.left}px`;
          btn.style.top = `${currentRect.top}px`;
          btn.classList.add('escaped');
          void btn.offsetWidth;
        }

        const btnW = Math.max(btn.offsetWidth, 140);
        const btnH = Math.max(btn.offsetHeight, 44);
        const pad = 16;
        const maxX = Math.max(pad, window.innerWidth - btnW - pad);
        const maxY = Math.max(pad, window.innerHeight - btnH - pad);

        const yesRect = yesBtn ? yesBtn.getBoundingClientRect() : null;
        const touch = e && e.touches && e.touches[0];
        const pointerX = touch ? touch.clientX : (e && e.clientX ? e.clientX : currentRect.left + btnW / 2);
        const pointerY = touch ? touch.clientY : (e && e.clientY ? e.clientY : currentRect.top + btnH / 2);

        let nextX = pad;
        let nextY = pad;

        for (let attempt = 0; attempt < 25; attempt++) {
          const candX = pad + Math.random() * (maxX - pad);
          const candY = pad + Math.random() * (maxY - pad);

          const distFromPointer = Math.hypot(
            candX + btnW / 2 - pointerX,
            candY + btnH / 2 - pointerY
          );

          const overlapsYes = yesRect
            ? !(
                candX + btnW < yesRect.left - 14 ||
                candX > yesRect.right + 14 ||
                candY + btnH < yesRect.top - 14 ||
                candY > yesRect.bottom + 14
              )
            : false;

          nextX = candX;
          nextY = candY;

          if (distFromPointer > 110 && !overlapsYes) {
            break;
          }
        }

        const tilt = ((Math.random() - 0.5) * 14).toFixed(1);
        btn.style.left = `${Math.round(nextX)}px`;
        btn.style.top = `${Math.round(nextY)}px`;
        btn.style.transform = `rotate(${tilt}deg) scale(${Math.max(0.84, 1 - count * 0.02)})`;
      }

      // Desktop hover, keyboard focus, touchstart, pointerdown, and click fallback
      btn.addEventListener('pointerenter', dodge);
      btn.addEventListener('pointerdown', dodge);
      btn.addEventListener('touchstart', dodge, { passive: false });
      btn.addEventListener('focus', (e) => {
        btn.blur();
        dodge(e);
      });
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        dodge(e);
        return false;
      });
    });
  }

  // --- 7. Navigation Wiring ---
  startBtn.addEventListener('click', () => {
    launchCelebration(28);
    goToStep(1);
  });

  document.querySelectorAll('.btn-yes[data-next]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = Number(btn.dataset.next);
      launchCelebration(24);
      goToStep(next);
    });
  });

  acceptBtn.addEventListener('click', () => {
    goToStep(5);
    launchCelebration(150);
    setTimeout(() => launchCelebration(90), 450);
  });

  replayBtn.addEventListener('click', () => {
    resetAllRunaways();
    goToStep(0);
  });

  // Initialize everything
  renderDots();
  createStars();
  initSnow();
  setupRunawayButtons();
  updateCountdown();
  setInterval(updateCountdown, 1000);
})();
