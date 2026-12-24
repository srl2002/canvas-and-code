// The top of the page: the paper globe, three sketched places, and one still to choose.
import { useEffect, useRef, useState } from 'react';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { HStack } from '@astryxdesign/core/HStack';
import { calm, goTo } from './scroll.js';

const SIDES = ['left', 'left', 'right', 'left', 'left'];

// Where the page rests when a chapter's words are in place, whatever the screen height.
const stops = () =>
  [...document.querySelectorAll('.stop > div')].map((e) => {
    const q = e.getBoundingClientRect(),
      want = innerWidth > 860 ? innerHeight / 2 : innerHeight - 84 - q.height / 2;
    return { e, off: q.top + q.height / 2 - want };
  });
const openStop = (i) => scrollTo({ top: scrollY + stops()[i].off, behavior: calm() ? 'instant' : 'smooth' });

export function Journey({ site }) {
  const { journey, name, role } = site;
  const canvas = useRef(),
    [at, setAt] = useState(0),
    [state, setState] = useState('loading'),
    [sent, setSent] = useState(null),
    [away, setAway] = useState(false);

  useEffect(() => {
    const c = canvas.current;
    let world,
      off = false,
      timer;
    const scroll = () => {
      const p = stops(),
        end = p.length - 1;
      p.forEach(({ e, off }) => {
        e.style.opacity = Math.max(0, Math.min(1, 1.6 - (Math.abs(off) / innerHeight) * 5));
        e.style.visibility = Math.abs(off) > innerHeight * 0.33 ? 'hidden' : '';
      });
      let i = 0;
      while (i < end - 1 && p[i + 1].off <= 0) i++;
      const v = i + Math.max(0, Math.min(1, -p[i].off / (p[i + 1].off - p[i].off))),
        past = Math.max(0, -p[end].off / innerHeight);
      world?.scroll(v, past);
      setAt(Math.round(v));
      setAway(past > 0.25);
    };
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
          onOpen: (id) => openStop(1 + journey.places.findIndex((p) => p.id === id)),
        });
      } catch (e) {
        console.warn('The 3D scene could not start.', e);
        setState('flat');
        return;
      }
      window.__world = world;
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
    document.addEventListener('visibilitychange', seen);
    scroll();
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
      document.removeEventListener('visibilitychange', seen);
    };
  }, []);

  const parts = [{ title: name, text: journey.intro }, ...journey.places, { title: journey.nextTitle, text: journey.nextText }],
    last = parts.length - 1;
  return (
    <>
      <canvas
        ref={canvas}
        data-state={state}
        role="img"
        aria-label="A travel sketchbook that opens into a paper globe, over a still lake under the northern lights"
      />
      {state === 'loading' && (
        <p className="loading" role="status">
          Opening the sketchbook…
        </p>
      )}
      <div className="places" data-away={away || undefined} inert={away}>
        <SegmentedControl label="Place" value={String(at % last)} onChange={(v) => openStop(+v)}>
          {['Globe', ...journey.places.map((p) => p.title)].map((label, i) => (
            <SegmentedControlItem key={label} value={String(i)} label={label} />
          ))}
        </SegmentedControl>
      </div>
      <div className="journey" id="home">
        {parts.map((p, i) => (
          <section key={i} className={`stop ${SIDES[i]}`}>
            <div>
              <Heading level={i ? 2 : 1} type="display-1">
                {p.title}
              </Heading>
              {i === 0 && <p className="role">{role}</p>}
              <Text as="p" type="large" display="block">
                {sent && (i === 0 || i === last) ? <span aria-live="polite">{`Flying to ${sent}.`}</span> : p.text}
              </Text>
              <HStack gap={3} wrap="wrap">
                {i === 0 && (
                  <>
                    <Button size="lg" label="Open the sketchbook" variant="primary" onClick={() => openStop(1)} />
                    <Button size="lg" label="About me" variant="secondary" onClick={() => goTo('about')} />
                  </>
                )}
                {i > 0 && i < last && <Button size="lg" label="Back to the globe" variant="secondary" onClick={() => openStop(0)} />}
                {i === last && <Button size="lg" label="Read on" variant="primary" onClick={() => goTo('about')} />}
              </HStack>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
