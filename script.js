gsap.registerPlugin(ScrollTrigger);

gsap.to('#progressFill', {
  width: '100%',
  ease: 'none',
  scrollTrigger: {
    trigger: document.documentElement,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true
  }
});

const introTl = gsap.timeline({ delay: 0.2 });

introTl
  .to('#introTitle .eyebrow span', { y: 0, duration: 0.9, ease: 'power4.out' }, 0.1)
  .from('#introTitle h1 .line', {
    yPercent: 130,
    duration: 1.1,
    ease: 'power4.out',
    stagger: 0.09
  }, 0.15)
  .to('#introTitle .intro-sub', { y: 0, opacity: 1, duration: 0.9, ease: 'power4.out' }, 0.75)
  .from('#introTitle .scroll-cue', { opacity: 0, duration: 1 }, 1.1);

gsap.set('#introTitle .eyebrow span', { y: '110%' });
gsap.set('#introTitle .intro-sub', { y: '30px', opacity: 0 });

const video = document.getElementById('entryVideo');
const videoRev = document.getElementById('entryVideoReverse');
const videoPin = document.getElementById('videoPin');
const introTitleEl = document.getElementById('introTitle');
const menuItems = gsap.utils.toArray('#introMenu li');
const welcomeEl = document.getElementById('introWelcome');

const menuRevealAt = [0.14, 0.28, 0.42, 0.56];
const MENU_FADE = 0.07;
const GROUP_FADE_START = 0.82;
const GROUP_FADE_END = 0.91;
const WELCOME_FADE_START = 0.93;

function applyIntroProgress(p) {
  const titleOpacity = gsap.utils.clamp(0, 1, 1 - p / 0.1);
  gsap.set(introTitleEl, { opacity: titleOpacity, pointerEvents: titleOpacity > 0.05 ? 'auto' : 'none' });

  const groupFade = p < GROUP_FADE_START
    ? 1
    : gsap.utils.clamp(0, 1, 1 - (p - GROUP_FADE_START) / (GROUP_FADE_END - GROUP_FADE_START));

  menuItems.forEach((li, i) => {
    const revealAt = menuRevealAt[i];
    let local = gsap.utils.clamp(0, 1, (p - revealAt) / MENU_FADE);
    const opacity = local * groupFade;
    gsap.set(li, { opacity, x: (1 - local) * -24 });
  });

  const welcomeOpacity = gsap.utils.clamp(0, 1, (p - WELCOME_FADE_START) / (1 - WELCOME_FADE_START));
  gsap.set(welcomeEl, { opacity: welcomeOpacity });
}
applyIntroProgress(0);

const capA = document.querySelector('.cap-a');
const capB = document.querySelector('.cap-b');
const capC = document.querySelector('.cap-c');

let durationFwd = 0;
let durationRev = 0;
let introProgress = 0;
let forwardActive = true;

function setActiveDirection(forward) {
  if (forward === forwardActive) return;
  forwardActive = forward;
  video.style.opacity = forward ? '1' : '0';
  videoRev.style.opacity = forward ? '0' : '1';
}

const IDLE_MS = 140;
const MIN_RATE = 0.2;
let lastScrollTs = 0;

function driveOne(el, target, duration, isIdle) {
  const maxTime = duration - 0.05;
  const diff = target - el.currentTime;

  if (isIdle) {
    if (Math.abs(diff) < 0.01) {
      if (!el.paused) el.pause();
      return;
    }
    if (!el.paused) el.pause();
    el.playbackRate = 1;
    el.currentTime = Math.max(0, Math.min(target, maxTime));
    return;
  }

  const rate = diff > 0.01 ? diff * 10 : MIN_RATE;
  el.playbackRate = Math.min(16, Math.max(MIN_RATE, rate));
  if (el.paused) el.play().catch(() => {});
}

function driveVideo() {
  if (durationFwd > 0 && durationRev > 0) {
    const isIdle = performance.now() - lastScrollTs > IDLE_MS;
    const fwdTarget = introProgress * (durationFwd - 0.05);
    const revTarget = (1 - introProgress) * (durationRev - 0.05);

    driveOne(forwardActive ? video : videoRev, forwardActive ? fwdTarget : revTarget, forwardActive ? durationFwd : durationRev, isIdle);

    const hidden = forwardActive ? videoRev : video;
    const hiddenTarget = forwardActive ? revTarget : fwdTarget;
    const hiddenDuration = forwardActive ? durationRev : durationFwd;
    if (Math.abs(hidden.currentTime - hiddenTarget) > 0.08) {
      hidden.currentTime = Math.max(0, Math.min(hiddenTarget, hiddenDuration - 0.05));
    }
  }
  requestAnimationFrame(driveVideo);
}
requestAnimationFrame(driveVideo);

function onFwdReady() { durationFwd = video.duration || 0; }
function onRevReady() { durationRev = videoRev.duration || 0; }
if (video.readyState >= 1) onFwdReady();
else video.addEventListener('loadedmetadata', onFwdReady, { once: true });
if (videoRev.readyState >= 1) onRevReady();
else videoRev.addEventListener('loadedmetadata', onRevReady, { once: true });

ScrollTrigger.create({
  trigger: videoPin,
  start: 'top top',
  end: 'bottom bottom',
  scrub: true,
  pin: '.video-stage',
  onUpdate: (self) => {
    const p = self.progress;
    lastScrollTs = performance.now();

    if (p > introProgress + 0.0005) setActiveDirection(true);
    else if (p < introProgress - 0.0005) setActiveDirection(false);
    introProgress = p;

    capA.classList.toggle('active', p < 0.1);
    capB.classList.toggle('active', p >= 0.08 && p < 0.9);
    capC.classList.toggle('active', p >= 0.88);

    applyIntroProgress(p);
  }
});

gsap.utils.toArray('.stat-num').forEach((el) => {
  const target = parseInt(el.dataset.count, 10);
  const counter = { val: 0 };
  ScrollTrigger.create({
    trigger: el,
    start: 'top 85%',
    once: true,
    onEnter: () => {
      gsap.to(counter, {
        val: target,
        duration: 1.6,
        ease: 'power2.out',
        onUpdate: () => { el.textContent = Math.round(counter.val); }
      });
    }
  });
});

gsap.from('.stat', {
  y: 30,
  opacity: 0,
  stagger: 0.1,
  duration: 0.8,
  ease: 'power3.out',
  scrollTrigger: { trigger: '.stats', start: 'top 80%' }
});

gsap.to('.mword', {
  color: 'var(--ink)',
  stagger: 0.04,
  ease: 'none',
  scrollTrigger: {
    trigger: '.manifesto',
    start: 'top 75%',
    end: 'bottom 60%',
    scrub: true
  }
});

gsap.from('.pillar-card', {
  y: 60,
  opacity: 0,
  duration: 0.9,
  stagger: 0.15,
  ease: 'power3.out',
  scrollTrigger: { trigger: '.pillars', start: 'top 80%' }
});

gsap.from('.cta-line', {
  yPercent: 120,
  opacity: 0,
  duration: 1,
  stagger: 0.12,
  ease: 'power4.out',
  scrollTrigger: { trigger: '.cta', start: 'top 70%' }
});
gsap.from('.cta-btn', {
  y: 30,
  opacity: 0,
  duration: 0.9,
  ease: 'power3.out',
  scrollTrigger: { trigger: '.cta', start: 'top 60%' }
});
gsap.from('.cta .eyebrow span', {
  y: 20,
  opacity: 0,
  duration: 0.8,
  scrollTrigger: { trigger: '.cta', start: 'top 75%' }
});

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const target = document.querySelector(a.getAttribute('href'));
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  });
});
