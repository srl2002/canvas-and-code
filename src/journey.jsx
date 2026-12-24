// The top of the page: the paper globe, and the page of whichever place is opened from it.
import { useEffect, useRef, useState } from 'react';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { calm, goTo } from './scroll.js';

export function Journey({ site }) {
  const { journey, name, role } = site;
  const canvas = useRef(),
    scene = useRef(),
    [state, setState] = useState('loading'),
    [place, setPlace] = useState(null),
    [sent, setSent] = useState(null);
  const show = (id) => {
    setPlace(id);
    setSent(null);
    scene.current?.show(id);
  };

  useEffect(() => {
    const c = canvas.current;
    let world,
      off = false,
      timer;
    const scroll = () => world?.scroll(scrollY / innerHeight);
    const home = () => show(null);
    const size = () => {
      world?.resize();
      scroll();
    };
    const seen = () => (document.hidden ? world?.stop() : world?.start());
    const move = (e) => {
      if (e.pointerType === 'mouse') {
        world?.pointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
        const on = e.target === c ? world?.over(e.clientX, e.clientY) : world?.over();
        c.style.cursor = { place: 'pointer', globe: 'grab' }[on] || '';
      }
      world?.move(e.clientX, e.clientY);
    };
    const press = (e) => {
        if (world?.down(e.clientX, e.clientY)) c.setPointerCapture(e.pointerId);
      },
      lift = (e) => {
        world?.up(e.clientX, e.clientY);
        if (e.pointerType !== 'mouse') world?.over();
      },
      drop = () => {
        world?.up(-1, -1);
        world?.over();
      },
      leave = () => world?.over();
    const boot = () => {
      if (off) return;
      try {
        world = window.createWorld(c, {
          still: calm(),
          onVisit: (n) => setSent(n || 'the open sea'),
          onOpen: show,
        });
      } catch (e) {
        console.warn('The 3D scene could not start.', e);
        setState('flat');
        return;
      }
      window.__world = scene.current = world;
      size();
      if (!document.hidden) world.start();
      setState('ready');
    };
    const load = () => {
      if (window.createWorld) return boot();
      const s = document.createElement('script');
      s.src = 'js/world.js';
      s.onload = boot;
      s.onerror = () => setState('flat');
      document.head.append(s);
    };
    c.addEventListener('pointerdown', press);
    c.addEventListener('pointerup', lift);
    c.addEventListener('pointercancel', drop);
    c.addEventListener('pointerleave', leave);
    addEventListener('pointermove', move);
    addEventListener('scroll', scroll, { passive: true });
    addEventListener('resize', size);
    addEventListener('home', home);
    document.addEventListener('visibilitychange', seen);
    // The pages are lettered with this font, so give it a moment to arrive.
    Promise.race([document.fonts.load('190px "Reenie Beanie"'), new Promise((r) => setTimeout(r, 2500))])
      .catch(() => {})
      .then(() => {
        timer = setTimeout(load, 30);
      });
    return () => {
      off = true;
      clearTimeout(timer);
      world?.stop();
      c.removeEventListener('pointerdown', press);
      c.removeEventListener('pointerup', lift);
      c.removeEventListener('pointercancel', drop);
      c.removeEventListener('pointerleave', leave);
      removeEventListener('pointermove', move);
      removeEventListener('scroll', scroll);
      removeEventListener('resize', size);
      removeEventListener('home', home);
      document.removeEventListener('visibilitychange', seen);
    };
  }, []);

  const open = journey.places.find((p) => p.id === place);
  return (
    <>
      <canvas
        ref={canvas}
        data-state={state}
        role="img"
        aria-label="A travel sketchbook that opens into a paper globe, over a still lake under the northern lights"
      />
      <section className="journey" id="home" aria-label="Paper globe">
        <div className="words" key={place || 'globe'} aria-live="polite">
          <Heading level={open ? 2 : 1} type="display-1">
            {open ? open.title : name}
          </Heading>
          {!open && <p className="role">{role}</p>}
          <Text as="p" type="large" display="block">
            {open ? open.text : sent ? `Flying to ${sent}.` : journey.intro}
          </Text>
          <HStack gap={3} wrap="wrap">
            {open ? (
              <Button size="lg" label="Back to the globe" variant="primary" onClick={() => show(null)} />
            ) : (
              <>
                <Button size="lg" label="See my art" variant="primary" onClick={() => goTo('gallery')} />
                <Button size="lg" label="Read my resume" variant="secondary" onClick={() => goTo('resume')} />
              </>
            )}
          </HStack>
        </div>
        <div className="places">
          <SegmentedControl label="Place" value={place || 'globe'} onChange={(v) => show(v === 'globe' ? null : v)}>
            {[{ id: 'globe', title: 'Globe' }, ...journey.places].map((p) => (
              <SegmentedControlItem key={p.id} value={p.id} label={p.title} />
            ))}
          </SegmentedControl>
        </div>
        {state === 'loading' && (
          <p className="loading" role="status">
            Opening the sketchbook…
          </p>
        )}
      </section>
    </>
  );
}
