import { useEffect, useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const CARD_SELECTOR = '.ff-card, [data-gsap-hover]';
const REVEAL_SELECTOR = '[data-gsap-reveal], .ff-card';

function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function cardFromEvent(event, root) {
  const target = event.target;
  if (!(target instanceof Element)) return null;
  const card = target.closest(CARD_SELECTOR);
  return card && root.contains(card) ? card : null;
}

/**
 * Animate below-the-fold reveals and card interactions with GSAP.
 * Motion is progressive enhancement: reduced-motion users and environments
 * without IntersectionObserver keep static, fully visible content.
 */
export default function PageTransition({ children }) {
  const root = useRef(null);

  useIsomorphicLayoutEffect(() => {
    const element = root.current;
    if (!element || typeof window === 'undefined' || prefersReducedMotion()) return undefined;

    const compact = window.innerWidth < 640;
    let observer;
    let context;

    try {
      context = gsap.context(() => {
        // ScrollManager has positioned the document. Keep the first viewport
        // visible and avoid translating the route under an anchor or sticky header.
        // Staggered reveal on scroll for cards, sections and article blocks.
        const revealItems = gsap.utils.toArray(REVEAL_SELECTOR, element)
          .filter(item => item.getBoundingClientRect().top >= window.innerHeight);
        if (revealItems.length && typeof IntersectionObserver === 'function') {
          const travel = compact ? 14 : 24;
          gsap.set(revealItems, { opacity: 0, y: travel });
          observer = new IntersectionObserver(
            entries => {
              const visible = entries.filter(entry => entry.isIntersecting).map(entry => entry.target);
              if (!visible.length) return;
              visible.forEach(node => observer.unobserve(node));
              gsap.to(visible, {
                opacity: 1,
                y: 0,
                duration: compact ? 0.48 : 0.62,
                ease: 'power3.out',
                stagger: compact ? 0.055 : 0.085,
                clearProps: 'opacity,transform',
              });
            },
            { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
          );
          revealItems.forEach(item => observer.observe(item));
        }

        // Keep the hero illustration gently buoyant without shifting layout.
        const floaters = gsap.utils.toArray('[data-gsap-float]', element);
        if (floaters.length) {
          floaters.forEach((floater, index) => {
            gsap.to(floater, {
              y: compact ? -4 : -7,
              duration: 2.6,
              delay: index * 0.12,
              ease: 'sine.inOut',
              repeat: -1,
              yoyo: true,
            });
          });
        }
      }, element);

      // Delegated card hover/focus lift works for cards added later by filters.
      const animatedCards = new Set();
      const animateIn = card => {
        animatedCards.add(card);
        gsap.to(card, {
          yPercent: -1.6,
          scale: 1.012,
          duration: 0.28,
          ease: 'power2.out',
          overwrite: 'auto',
          transformOrigin: 'center center',
        });
      };
      const animateOut = card => {
        gsap.to(card, {
          yPercent: 0,
          scale: 1,
          duration: 0.36,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      };
      const onPointerOver = event => {
        if (event.pointerType && event.pointerType !== 'mouse') return;
        const card = cardFromEvent(event, element);
        if (!card || (event.relatedTarget instanceof Node && card.contains(event.relatedTarget))) return;
        animateIn(card);
      };
      const onPointerOut = event => {
        if (event.pointerType && event.pointerType !== 'mouse') return;
        const card = cardFromEvent(event, element);
        if (!card || (event.relatedTarget instanceof Node && card.contains(event.relatedTarget))) return;
        animateOut(card);
      };
      const onFocusIn = event => {
        const card = cardFromEvent(event, element);
        if (card) animateIn(card);
      };
      const onFocusOut = event => {
        const card = cardFromEvent(event, element);
        if (!card || (event.relatedTarget instanceof Node && card.contains(event.relatedTarget))) return;
        animateOut(card);
      };

      element.addEventListener('pointerover', onPointerOver);
      element.addEventListener('pointerout', onPointerOut);
      element.addEventListener('focusin', onFocusIn);
      element.addEventListener('focusout', onFocusOut);

      return () => {
        observer?.disconnect();
        element.removeEventListener('pointerover', onPointerOver);
        element.removeEventListener('pointerout', onPointerOut);
        element.removeEventListener('focusin', onFocusIn);
        element.removeEventListener('focusout', onFocusOut);
        // Hover tweens are created from event handlers outside the context.
        animatedCards.forEach(card => gsap.killTweensOf(card));
        animatedCards.clear();
        context?.revert();
      };
    } catch {
      // Never leave content hidden if an animation environment is incomplete.
      if (observer) observer.disconnect();
      context?.revert();
      gsap.set(element, { clearProps: 'opacity,transform' });
      return undefined;
    }
  }, []);

  return (
    <div ref={root} className="min-w-0">
      {children}
    </div>
  );
}
