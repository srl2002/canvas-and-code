// The written pages: each section is an open spread of the same journal.
import { useMemo, useState } from 'react';
import { Theme } from '@astryxdesign/core/theme';
import { neutralTheme } from '@astryxdesign/theme-neutral/built';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { Button } from '@astryxdesign/core/Button';
import { Link } from '@astryxdesign/core/Link';
import { Collapsible, CollapsibleGroup } from '@astryxdesign/core/Collapsible';
import { Dialog, DialogHeader } from '@astryxdesign/core/Dialog';
import { TextInput } from '@astryxdesign/core/TextInput';
import { TextArea } from '@astryxdesign/core/TextArea';
import { Selector } from '@astryxdesign/core/Selector';

// "cut the time by **70%**" -> bold
const Rich = ({ children }) => children.split('**').map((t, i) => (i % 2 ? <strong key={i}>{t}</strong> : t));
const Lines = ({ items }) => (
  <ul className="lines">
    {items.map((t) => (
      <li key={t}>
        <Rich>{t}</Rich>
      </li>
    ))}
  </ul>
);
const halves = (list) => [list.filter((_, i) => i % 2 === 0), list.filter((_, i) => i % 2)];

const Paper = ({ children }) => (
  <Theme theme={neutralTheme} mode="light">
    {children}
  </Theme>
);

function Title({ children, ink }) {
  return (
    <div className="title" style={{ '--ink': ink }}>
      <Heading level={2}>{children}</Heading>
      <svg viewBox="0 0 300 14" aria-hidden="true">
        <path d="M3 8c18-8 30 5 49 0s30-6 49 0 31 5 49-1 31-4 49 1 30 4 48-1 32-4 50 0" />
      </svg>
    </div>
  );
}

function Spread({ id, label, left, right, ribbon, className = '' }) {
  return (
    <section id={id} aria-label={label} tabIndex={-1} className={`sheet ${className}`}>
      <Paper>
        <div className="cover">
          <div className="paper">
            <div className="leaf">{left}</div>
            <div className="leaf">{right}</div>
          </div>
          {ribbon && <i className="ribbon" />}
        </div>
      </Paper>
    </section>
  );
}

function Photo({ src, alt, caption, className = '' }) {
  return (
    <figure className={`photo ${className}`}>
      <img src={src} alt={alt} loading="lazy" decoding="async" />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export function About({ about }) {
  return (
    <Spread
      id="about"
      label="About me"
      ribbon
      left={
        <>
          <Title ink="#e0a56c">About me</Title>
          <div className="photos">
            <Photo {...about.photo} />
            <Photo {...about.smallPhoto} className="small" />
          </div>
          <dl className="facts">
            {about.facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </>
      }
      right={about.story.map((s) => (
        <div className="story" key={s.heading}>
          <Heading level={3}>{s.heading}</Heading>
          {s.text.map((t) => (
            <Text as="p" display="block" key={t}>
              <Rich>{t}</Rich>
            </Text>
          ))}
        </div>
      ))}
    />
  );
}

function Painting({ p, onOpen }) {
  const picture = p.image ? (
    <button type="button" className="mount" onClick={onOpen} aria-label={`Look closer at ${p.title}`}>
      <img src={p.image} alt={p.alt || p.title} loading="lazy" decoding="async" />
    </button>
  ) : (
    <div className="mount empty">
      <span>Photo coming soon</span>
    </div>
  );
  return (
    <article className="painting">
      {picture}
      <Heading level={3}>{p.title}</Heading>
      <p className="when">
        {p.medium}, {p.year}
      </p>
      <Text as="p" display="block">
        {p.story}
      </Text>
    </article>
  );
}

export function Paintings({ paintings, instagram }) {
  const mediums = useMemo(() => [...new Set(paintings.map((p) => p.medium))], [paintings]),
    [only, setOnly] = useState('All'),
    [open, setOpen] = useState(null);
  const [left, right] = halves(paintings.filter((p) => only === 'All' || p.medium === only)),
    wall = (list) => list.map((p) => <Painting key={p.title} p={p} onOpen={() => setOpen(p)} />);
  return (
    <Spread
      id="gallery"
      label="Paintings"
      left={
        <>
          <Title ink="#8a63d8">Paintings</Title>
          {mediums.length > 1 && (
            <div className="filter">
              <SegmentedControl label="Medium" value={only} onChange={setOnly}>
                {['All', ...mediums].map((m) => (
                  <SegmentedControlItem key={m} value={m} label={m} />
                ))}
              </SegmentedControl>
            </div>
          )}
          {wall(left)}
        </>
      }
      right={
        <>
          {wall(right)}
          <p className="more">
            More of my work is on Instagram at{' '}
            <Link href={instagram} isExternalLink>
              {instagram.split('/').pop()}
            </Link>
            .
          </p>
          <Dialog isOpen={!!open} onOpenChange={(v) => v || setOpen(null)} width="min(960px, 94vw)" maxHeight="92vh" padding={6} className="reader">
            {open && (
              <>
                <DialogHeader title={open.title} subtitle={`${open.medium}, ${open.year}`} onOpenChange={() => setOpen(null)} />
                <img className="closer" src={open.image} alt={open.alt || open.title} />
                <Text as="p" display="block">
                  {open.story}
                </Text>
              </>
            )}
          </Dialog>
        </>
      }
    />
  );
}

function Job({ job }) {
  return (
    <article className="job">
      <p className="when">{job.dates}</p>
      <Heading level={3}>{job.title}</Heading>
      <p className="where">{job.place}</p>
      {job.work.map((w, i) => (
        <div key={i}>
          {w.heading && <Heading level={4}>{w.heading}</Heading>}
          <Lines items={w.points} />
        </div>
      ))}
    </article>
  );
}

export function Resume({ site }) {
  const [now, ...before] = site.jobs;
  return (
    <>
      <Spread
        id="resume"
        label="Resume"
        left={
          <>
            <Title ink="#3c6fe0">Resume</Title>
            <Job job={now} />
          </>
        }
        right={
          <>
            {before.map((j) => (
              <Job key={j.title} job={j} />
            ))}
            <div className="block">
              <Heading level={3}>Education</Heading>
              <ul className="school">
                {site.education.map((e) => (
                  <li key={e.title}>
                    <strong>{e.title}</strong>
                    <span>{e.result}</span>
                    <span>{e.place}</span>
                    <span>{e.dates}</span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        }
      />
      <Spread
        id="skills"
        label="Skills and achievements"
        left={
          <>
            <div className="block">
              <Heading level={3}>Technical skills</Heading>
              {site.skills.map((s) => (
                <div key={s.heading}>
                  <Heading level={4}>{s.heading}</Heading>
                  <ul className="words">
                    {s.list.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <div className="block">
              <Heading level={3}>Certifications</Heading>
              <Lines items={site.certifications} />
            </div>
          </>
        }
        right={
          <>
            <div className="block">
              <Heading level={3}>Achievements</Heading>
              <Lines items={site.achievements} />
            </div>
            <div className="block">
              <Heading level={3}>Relevant coursework</Heading>
              <ul className="words">
                {site.coursework.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </>
        }
      />
    </>
  );
}

export function Projects({ projects }) {
  const half = Math.ceil(projects.length / 2),
    index = (list) => (
      <CollapsibleGroup type="single" hasDividers>
        {list.map((p) => (
          <Collapsible
            key={p.title}
            value={p.title}
            trigger={
              <span className="entry">
                <strong>{p.title}</strong>
                <span>{p.where}</span>
              </span>
            }>
            <div className="entry-text">
              <Text as="p" display="block">
                {p.text}
              </Text>
              <p className="when">
                {p.dates}
                {p.by ? `. ${p.by}` : ''}
              </p>
              <p className="when">{p.tools}</p>
            </div>
          </Collapsible>
        ))}
      </CollapsibleGroup>
    );
  return (
    <Spread
      id="projects"
      label="Projects"
      left={
        <>
          <Title ink="#2f9e5f">Projects</Title>
          {index(projects.slice(0, half))}
        </>
      }
      right={
        <>
          <p className="lead">From credit risk models to space mission design to alloy discovery. Open one to read more.</p>
          {index(projects.slice(half))}
        </>
      }
    />
  );
}

export function Blog({ posts }) {
  const tags = useMemo(() => [...new Set(posts.flatMap((b) => b.tag.split(' · ')))], [posts]),
    [only, setOnly] = useState('All'),
    [open, setOpen] = useState(null);
  return (
    <section id="blogs" aria-label="Blog" tabIndex={-1} className="sheet loose">
      <Paper>
        <div className="leaf">
          <Title ink="#ff8a3d">Blog</Title>
          {posts.length > 1 && (
            <div className="filter">
              <SegmentedControl label="Topic" value={only} onChange={setOnly}>
                {['All', ...tags].map((t) => (
                  <SegmentedControlItem key={t} value={t} label={t} />
                ))}
              </SegmentedControl>
            </div>
          )}
          {posts
            .filter((b) => only === 'All' || b.tag.includes(only))
            .map((b) => (
              <article className="post" key={b.title}>
                <span className="stamp" aria-hidden="true">
                  <span style={{ background: b.bannerColor }}>{b.emoji}</span>
                </span>
                <div>
                  <Heading level={3}>{b.title}</Heading>
                  <p className="when">
                    {b.date}, {b.readTime}
                  </p>
                  <Text as="p" display="block">
                    {b.excerpt}
                  </Text>
                  <Button label="Read the post" variant="secondary" onClick={() => setOpen(b)} />
                </div>
              </article>
            ))}
        </div>
        <Dialog isOpen={!!open} onOpenChange={(v) => v || setOpen(null)} width="min(760px, 94vw)" maxHeight="90vh" padding={6} className="reader">
          {open && (
            <>
              <DialogHeader title={open.title} subtitle={`${open.date}, ${open.readTime}`} onOpenChange={() => setOpen(null)} />
              <div className="article" dangerouslySetInnerHTML={{ __html: open.content }} />
            </>
          )}
        </Dialog>
      </Paper>
    </section>
  );
}

export function Contact({ contact, links }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' }),
    [asked, setAsked] = useState(false),
    [sending, setSending] = useState(false);
  const { email: mail, ...elsewhere } = links,
    set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const missing = {
    name: !form.name.trim() && 'Please add your name.',
    email: !/^\S+@\S+\.\S+$/.test(form.email.trim()) && 'Please add an email address I can reply to.',
    reason: !form.reason && 'Please pick a reason.',
    message: !form.message.trim() && 'Please write a message.',
  };
  const field = (k) => ({
    value: form[k],
    onChange: set(k),
    isRequired: true,
    size: 'lg',
    status: asked && missing[k] ? { type: 'error', message: missing[k] } : undefined,
  });
  const send = (e) => {
    if (Object.values(missing).some(Boolean)) {
      e.preventDefault();
      setAsked(true);
      const at = Object.keys(missing).findIndex((k) => missing[k]);
      e.currentTarget.querySelectorAll('input:not([hidden]):not([type=hidden]), [role=combobox], textarea')[at]?.focus();
      return;
    }
    setSending(true);
    addEventListener('pageshow', () => setSending(false), { once: true });
  };
  return (
    <section id="contact" aria-label="Contact" tabIndex={-1} className="sheet postcard">
      <Paper>
        <div className="card">
          <div className="card-side">
            <Title ink="#d8423a">Let’s connect</Title>
            <Text as="p" type="large" display="block">
              {contact.text}
            </Text>
            <ul className="links">
              <li>
                <Link href={`mailto:${mail}`}>{mail}</Link>
              </li>
              {Object.entries(elsewhere).map(([k, v]) => (
                <li key={k}>
                  <Link href={v} isExternalLink>
                    {k}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="when">{contact.note}</p>
          </div>
          <form className="card-side" action={contact.formAddress} method="POST" noValidate onSubmit={send}>
            <svg className="postage" viewBox="0 0 200 110" aria-hidden="true">
              <g className="mark">
                <circle cx="52" cy="58" r="40" />
                <circle cx="52" cy="58" r="27" />
                <path d="M96 38c10-7 18 7 28 0s18 7 28 0M98 52c10-7 18 7 28 0s18 7 28 0M98 66c10-7 18 7 28 0s18 7 28 0M96 80c10-7 18 7 28 0s18 7 28 0" />
              </g>
              <text x="52" y="62">
                Mumbai
              </text>
            </svg>
            <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" hidden />
            <TextInput label="Full name" htmlName="name" autoComplete="name" {...field('name')} />
            <TextInput label="Email" type="email" htmlName="email" autoComplete="email" {...field('email')} />
            <Selector
              label="Reason for reaching out"
              htmlName="reason"
              placeholder="Select a reason"
              options={contact.reasons}
              {...field('reason')}
            />
            <TextArea label="Message" htmlName="message" rows={5} {...field('message')} />
            <Button type="submit" size="lg" variant="primary" label={sending ? 'Sending…' : 'Send message'} isLoading={sending} />
          </form>
        </div>
      </Paper>
    </section>
  );
}
