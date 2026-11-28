import { useEffect, useRef, type RefObject } from 'react';
import type Lenis from 'lenis';
import { registerHome } from '@/features/site/siteBus';

/**
 * Scroll and entrance motion of the home page, ported from the approved HTML (GSAP ScrollTrigger + Lenis).
 * It only finds elements by their data-m attribute and never changes what React renders.
 * GSAP and Lenis are imported on demand, so no other route pays for them.
 * Three effects: (1) once: smooth scroll, intro, hero, marquee. (2) when the section layout changes: reel, reveals, offers,
 * storefront, delivery, about. (3) when the visible menu cards change: card entrances.
 */
type Opts = { layoutKey: string; cardsKey: string; isLiveDeal: boolean };

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useHomeMotion(rootRef: RefObject<HTMLDivElement | null>, o: Opts) {
  const lenisRef = useRef<Lenis | null>(null);
  const readyRef = useRef(false);

  // ---- 1. once ----
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const q = <T extends Element = HTMLElement>(sel: string) => root.querySelector<T>(`[data-m="${sel}"]`);
    const qa = (sel: string) => Array.from(root.querySelectorAll<HTMLElement>(`[data-m="${sel}"]`));
    const loader = q('loader');
    const hide = () => { if (loader) loader.style.display = 'none'; };

    if (reducedMotion()) {
      hide();
      qa('slots').forEach((w) => w.querySelectorAll('i').forEach((i) => ((i as HTMLElement).dataset.on = 'true')));
      const off = registerHome({ scrollTo: (t) => (t === 0 ? window.scrollTo(0, 0) : document.getElementById(t)?.scrollIntoView()) });
      return off;
    }

    let cancelled = false;
    let cleanup: (() => void) | undefined;
    void (async () => {
      const [{ gsap }, { ScrollTrigger }, { default: LenisCtor }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis')]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });
      gsap.defaults({ ease: 'power3.out' });

      const lenis = new LenisCtor({ duration: 1.15, easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      const tick = (t: number) => lenis.raf(t * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const navH = () => (document.querySelector('nav')?.getBoundingClientRect().height ?? 76) + 8;
      const off = registerHome({
        scrollTo: (t) => {
          if (t === 0) return void lenis.scrollTo(0, { duration: 1.2 });
          const el = document.getElementById(t);
          if (el) lenis.scrollTo(el, { offset: -navH(), duration: 1.2 });
        },
      });

      const ctx = gsap.context(() => {
        // intro
        lenis.stop();
        const intro = gsap.timeline({ onComplete: () => { lenis.start(); hide(); } });
        const lift = () => -(window.innerHeight + 96); // curtain travel, including the wavy edge hanging below it
        intro
          // 1. ripples bloom behind the logo while the two lines of the logo drop in from opposite sides
          .fromTo('[data-m="lring"]', { scale: 0.55, opacity: 0 }, { scale: 1.1, opacity: 1, duration: 1, stagger: 0.2, ease: 'power2.out' }, 0)
          .from('[data-m="ltop"]', { yPercent: -55, rotate: -6, opacity: 0, duration: 0.65, ease: 'back.out(1.7)' }, 0.05)
          .from('[data-m="lbot"]', { yPercent: 55, rotate: 5, opacity: 0, duration: 0.65, ease: 'back.out(1.7)' }, 0.15)
          .to('[data-m="lbar"]', { scaleX: 1, duration: 1.05, ease: 'power1.inOut' }, 0.1)
          // 2. the shake
          .to('[data-m="lstage"]', { keyframes: { rotate: [0, -4, 3.5, -2.5, 1.5, 0], easeEach: 'sine.inOut' }, duration: 0.5 }, 0.7)
          // 3. logo pops and fades, rings fade, curtain lifts away with its wavy edge
          .to('[data-m="lstage"]', { scale: 1.1, opacity: 0, duration: 0.35, ease: 'power2.in' }, 1.2)
          .to(['[data-m="lring"]', '[data-m="lbarwrap"]'], { opacity: 0, duration: 0.3, ease: 'power1.in' }, 1.2)
          .to('[data-m="loader"]', { y: lift, duration: 0.85, ease: 'expo.inOut' }, 1.3)
          .from('[data-m="h1w"]', { yPercent: 105, duration: 1, stagger: 0.08, ease: 'expo.out' }, '-=.55')
          .from('[data-m="fade"]', { y: 24, opacity: 0, duration: 0.8, stagger: 0.08 }, '-=.75')
          .from('[data-m="p1"]', { clipPath: 'inset(100% 0% 0% 0% round 28px)', duration: 1.2, ease: 'expo.out' }, '-=1.1')
          .from('[data-m="p1"] img', { scale: 1.25, duration: 1.6, ease: 'expo.out' }, '<')
          .from('[data-m="p2"]', { y: 60, opacity: 0, duration: 0.9, ease: 'back.out(1.4)' }, '-=1.1')
          .from('[data-m="sticker"]', { scale: 0, rotate: -120, duration: 0.9, ease: 'back.out(1.8)' }, '-=.7')
          .from('[data-m="spiral"]', { scale: 0, rotate: -180, duration: 0.8, ease: 'back.out(2)' }, '-=.7')
          .from('[data-m="ghost"]', { opacity: 0, duration: 1.4, ease: 'power1.out' }, '-=1.2');
        window.setTimeout(() => { if (intro.progress() < 1) intro.progress(1); }, 6000); // failsafe: the page is never held back
        gsap.to('[data-m="sticker"]', { rotate: 10, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
        gsap.to('[data-m="spiral"]', { rotate: 360, duration: 14, repeat: -1, ease: 'none' });

        // progress bar
        gsap.to('[data-m="prog"]', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } });

        // hero parallax
        const ht = { trigger: '[data-m="hero"]', start: 'top top', end: 'bottom top', scrub: 0.6 };
        gsap.to('[data-m="ghost"]', { yPercent: -38, scale: 1.1, ease: 'none', scrollTrigger: ht });
        gsap.to('[data-m="p1"]', { yPercent: -8, ease: 'none', scrollTrigger: ht });
        gsap.to('[data-m="p2"]', { yPercent: -26, ease: 'none', scrollTrigger: ht });
        gsap.to('[data-m="sticker"]', { y: -60, ease: 'none', scrollTrigger: ht });
        gsap.to('[data-m="htx"]', { yPercent: 14, opacity: 0.35, ease: 'none', scrollTrigger: ht });
        if (window.matchMedia('(pointer:fine)').matches) {
          const hpic = q('hpic');
          const hero = q('hero');
          if (hpic && hero) {
            const rx = gsap.quickTo(hpic, 'rotationY', { duration: 0.9, ease: 'power3' });
            const ry = gsap.quickTo(hpic, 'rotationX', { duration: 0.9, ease: 'power3' });
            gsap.set(hpic, { transformPerspective: 1000 });
            hero.addEventListener('pointermove', (e) => { rx((e.clientX / innerWidth - 0.5) * 8); ry(-(e.clientY / innerHeight - 0.5) * 6); });
            hero.addEventListener('pointerleave', () => { rx(0); ry(0); });
          }
        }

        // word marquee, scroll-driven
        const mt = { trigger: '[data-m="mword"]', start: 'top bottom', end: 'bottom top', scrub: 0.8 };
        gsap.fromTo('[data-m="mw1"]', { xPercent: 0 }, { xPercent: -25, ease: 'none', scrollTrigger: mt });
        gsap.fromTo('[data-m="mw2"]', { xPercent: -25 }, { xPercent: 0, ease: 'none', scrollTrigger: mt });
      }, root);

      readyRef.current = true;
      window.dispatchEvent(new Event('home-motion-ready'));

      cleanup = () => {
        readyRef.current = false;
        off();
        ctx.revert();
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenisRef.current = null;
        hide();
      };
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [rootRef]);

  // ---- 2. section layout ----
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion()) return;
    let cancelled = false;
    let revert: (() => void) | undefined;
    const setup = async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const q = (sel: string) => root.querySelector<HTMLElement>(`[data-m="${sel}"]`);
      const qa = (sel: string) => Array.from(root.querySelectorAll<HTMLElement>(`[data-m="${sel}"]`));
      const mm = gsap.matchMedia();
      const ctx = gsap.context(() => {
        // generic reveals
        qa('rv').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 1, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
        qa('eyebrow').forEach((el) => gsap.from(el, { x: -16, opacity: 0, duration: 0.8, scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));

        // food reel: pinned horizontal scroll on desktop, stacked reveals elsewhere
        const reel = q('reel');
        const tr = q('track');
        const panels = qa('panel');
        if (reel && tr && panels.length) {
          mm.add({ desk: '(min-width:1024px) and (min-height:600px)' }, (c) => {
            if (c.conditions?.desk) {
              reel.dataset.pinned = 'true';
              ScrollTrigger.refresh();
              const dist = () => tr.scrollWidth - reel.clientWidth;
              const dots = Array.from(reel.querySelectorAll<HTMLElement>('i b'));
              const h = gsap.to(tr, {
                x: () => -dist(), ease: 'none',
                scrollTrigger: { trigger: reel, pin: true, scrub: 0.8, end: () => '+=' + dist(), invalidateOnRefresh: true, anticipatePin: 1,
                  onUpdate: (st) => dots.forEach((b, i) => gsap.set(b, { scaleX: gsap.utils.clamp(0, 1, st.progress * (panels.length - 1) - i + 1) })) },
              });
              panels.forEach((p, i) => {
                const img = p.querySelector<HTMLElement>('[data-m="frame"] img');
                const fr = p.querySelector<HTMLElement>('[data-m="frame"]');
                const tx = p.querySelectorAll('[data-m="ptx"] > *');
                if (i > 0) {
                  gsap.from(tx, { y: 60, opacity: 0, stagger: 0.06, ease: 'power2.out', scrollTrigger: { trigger: p, containerAnimation: h, start: 'left 70%', end: 'left 25%', scrub: true } });
                  if (fr) gsap.from(fr, { scale: 0.86, rotate: i % 2 ? 3 : -3, ease: 'power2.out', scrollTrigger: { trigger: p, containerAnimation: h, start: 'left 90%', end: 'left 20%', scrub: true } });
                }
                if (img) gsap.fromTo(img, { scale: 1.18, xPercent: -4 }, { scale: 1.02, xPercent: 4, ease: 'none', scrollTrigger: { trigger: p, containerAnimation: h, start: 'left right', end: 'right left', scrub: true } });
              });
              const tear = q('tear');
              if (tear) gsap.fromTo(tear, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: reel, start: 'top top', end: '+=40%', scrub: true } });
              const blob = q('blob');
              if (blob && panels[1]) gsap.to(blob, { scale: 1.5, ease: 'none', scrollTrigger: { trigger: panels[1], containerAnimation: h, start: 'left right', end: 'right left', scrub: true } });
              const art = Array.from(root.querySelectorAll<SVGGeometryElement>('[data-m="art"] > *'));
              const lastPanel = panels[panels.length - 1];
              art.forEach((x) => { const L = x.getTotalLength?.() ?? 0; gsap.set(x, { strokeDasharray: L, strokeDashoffset: L }); });
              if (art.length) gsap.to(art, { strokeDashoffset: 0, stagger: 0.12, ease: 'none', scrollTrigger: { trigger: lastPanel, containerAnimation: h, start: 'left 75%', end: 'left 5%', scrub: true } });
              return () => { delete reel.dataset.pinned; gsap.set(tr, { clearProps: 'transform' }); };
            }
            return undefined;
          });
          mm.add({ small: '(max-width:1023px), (max-height:599px)' }, (c) => {
            if (!c.conditions?.small) return;
            panels.forEach((p) => {
              const fr = p.querySelector<HTMLElement>('[data-m="frame"]');
              const img = p.querySelector<HTMLElement>('[data-m="frame"] img');
              gsap.from(p.querySelectorAll('[data-m="ptx"] > *'), { y: 40, opacity: 0, stagger: 0.07, duration: 0.9, scrollTrigger: { trigger: p, start: 'top 75%', once: true } });
              if (fr) gsap.from(fr, { clipPath: 'inset(18% 10% 18% 10% round 28px)', duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: fr, start: 'top 85%', once: true } });
              if (img) gsap.fromTo(img, { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: fr, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
            });
            qa('tear').forEach((t) => gsap.from(t, { scaleX: 0, duration: 1.2, scrollTrigger: { trigger: t, start: 'top 85%', once: true } }));
          });
        }

        // Wednesday deal
        const one = q('one');
        if (one) gsap.from(one, { scale: 0.5, rotate: -10, opacity: 0, ease: 'back.out(1.7)', duration: 1.2, scrollTrigger: { trigger: one, start: 'top 80%', once: true } });
        const slots = q('slots');
        if (slots) ScrollTrigger.create({ trigger: slots, start: 'top 88%', once: true, onEnter: () => slots.querySelectorAll('i').forEach((x, i) => setTimeout(() => ((x as HTMLElement).dataset.on = 'true'), i * 80)) });
        const cd = q('cd');
        if (cd) gsap.from(cd.children, { y: 30, opacity: 0, stagger: 0.08, duration: 0.8, scrollTrigger: { trigger: cd, start: 'top 90%', once: true } });

        // storefront: pinned zoom on desktop, parallax on small screens
        const spin = q('spin');
        const spinImg = spin?.querySelector('img');
        const stx = q('stx');
        if (spin && spinImg && stx) {
          mm.add({ big: '(min-width:1024px) and (min-aspect-ratio:1/1)', sm: '(max-width:1023px), (max-aspect-ratio:1/1)' }, (c) => {
            if (c.conditions?.big) {
              const tl = gsap.timeline({ scrollTrigger: { trigger: spin, start: 'top top', end: '+=90%', scrub: 0.6, pin: true, anticipatePin: 1 } });
              tl.fromTo(spinImg, { scale: 1.35 }, { scale: 1, ease: 'none' }).from(stx.children, { y: 70, opacity: 0, stagger: 0.12, ease: 'power2.out', duration: 0.5 }, 0.35);
            } else {
              gsap.fromTo(spinImg, { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: spin, start: 'top bottom', end: 'bottom 30%', scrub: 0.6 } });
              gsap.from(stx.children, { y: 30, opacity: 0, stagger: 0.1, duration: 0.9, scrollTrigger: { trigger: stx, start: 'top 85%', once: true } });
            }
          });
        }

        // delivery steps
        const sts = qa('st');
        const dsteps = q('dsteps');
        const dline = q('dline');
        if (dsteps && dline && sts.length) {
          const vert = () => window.matchMedia('(max-width:760px)').matches;
          gsap.fromTo(dline, { scaleX: () => (vert() ? 1 : 0), scaleY: () => (vert() ? 0 : 1) }, {
            scaleX: 1, scaleY: 1, ease: 'none',
            scrollTrigger: { trigger: dsteps, start: 'top 75%', end: 'bottom 55%', scrub: 0.5, invalidateOnRefresh: true,
              onUpdate: (st) => sts.forEach((x, i) => { x.dataset.on = String(st.progress >= i / Math.max(1, sts.length - 1) - 0.03); }) },
          });
          gsap.from(sts, { y: 30, opacity: 0, stagger: 0.1, duration: 0.8, scrollTrigger: { trigger: dsteps, start: 'top 85%', once: true } });
        }

        // about
        const cimg = q('cimg');
        if (cimg) {
          gsap.to(cimg, { clipPath: 'inset(0% 0% 0% 0% round 32px)', ease: 'none', scrollTrigger: { trigger: cimg, start: 'top 90%', end: 'center 50%', scrub: 0.6 } });
          const im = cimg.querySelector('img');
          if (im) gsap.fromTo(im, { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: cimg, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
        }
      }, root);
      const refresh = () => ScrollTrigger.refresh();
      document.fonts?.ready.then(refresh);
      window.addEventListener('load', refresh);
      revert = () => { window.removeEventListener('load', refresh); mm.revert(); ctx.revert(); };
    };
    // wait for the one-time effect (smooth scroll + intro) to be ready so triggers use the right scroller
    const start = () => void setup();
    if (readyRef.current) start();
    else window.addEventListener('home-motion-ready', start, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener('home-motion-ready', start);
      revert?.();
    };
  }, [rootRef, o.layoutKey]);

  // ---- 3. menu cards ----
  const firstCards = useRef(true);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || reducedMotion()) return;
    const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-m="card"]'));
    if (!cards.length) return;
    let cancelled = false;
    let kill: (() => void) | undefined;
    void (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const first = firstCards.current;
      firstCards.current = false;
      if (first) {
        gsap.set(cards, { y: 40, opacity: 0 });
        const trigs = ScrollTrigger.batch(cards, { start: 'top 94%', once: true, onEnter: (b) => gsap.to(b, { y: 0, opacity: 1, stagger: 0.07, duration: 0.8, clearProps: 'transform,opacity' }) });
        kill = () => trigs.forEach((t) => t.kill());
      } else {
        const tw = gsap.fromTo(cards, { y: 28, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.05, duration: 0.6, ease: 'power3.out', clearProps: 'transform,opacity' });
        kill = () => { tw.kill(); gsap.set(cards, { clearProps: 'transform,opacity' }); };
      }
      requestAnimationFrame(() => ScrollTrigger.refresh());
    })();
    return () => {
      cancelled = true;
      kill?.();
    };
  }, [rootRef, o.cardsKey]);
}
