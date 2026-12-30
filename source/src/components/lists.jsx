// Lists that are filled from data.js, so every page shows the same content.
import { useState } from "react";
import { EDUCATION, EXPERIENCE, INTERESTS, PROCESS, REVIEWS, SERVICES, SKILLS, SKILL_GROUPS, STRENGTHS } from "../data/data.js";

export const ServiceCards = () => SERVICES.map((s) => (
  <article key={s.key} className="svc glass tilt" data-svc={s.key} style={{ "--c": `#${s.color.toString(16).padStart(6, "0")}` }}>
    <span className="svc__n">{s.n}</span>
    <h3>{s.title}</h3>
    <p>{s.text}</p>
    <a href="contact.html" className="svc__more">Start a project →</a>
  </article>
));

export const ProcessSteps = () => PROCESS.map(([n, title, text]) => (
  <li key={n} className="step" data-n={n}><em>{n}</em><strong>{title}</strong><span>{text}</span></li>
));

const STARS = "★★★★★";
export const Review = ({ r, tilt }) => (
  <figure className={tilt ? "review glass tilt" : "review glass"}>
    <div className="review__stars" role="img" aria-label={`${r.stars} out of 5 stars`}>{STARS.slice(0, r.stars)}<i>{STARS.slice(r.stars)}</i></div>
    <blockquote>“{r.text}”</blockquote>
    <figcaption><strong>{r.who}</strong><span>{r.what || "Visitor review"}</span></figcaption>
  </figure>
);
export const ReviewCards = () => REVIEWS.map((r) => <Review key={r.who + r.text} r={r} tilt />);

export const Experience = () => EXPERIENCE.map((e) => (
  <li key={e.org} className="tl__item glass tilt">
    <span className="mono">{e.when}</span>
    <h3>{e.role}</h3>
    <p className="tl__org">{e.org}</p>
    <ul>{e.points.map((p) => <li key={p}>{p}</li>)}</ul>
  </li>
));

export const Education = () => EDUCATION.map((e) => (
  <li key={e.title} className="tl__item glass tilt">
    <span className="mono">{e.when}</span>
    <h3>{e.title}</h3>
    <p className="tl__org">{e.where}</p>
    <p>{e.text}</p>
  </li>
));

/** Skill cards: a ring that fills when the block scrolls into view. */
const LOOP = 2 * Math.PI * 34;
export const SkillRings = () => SKILLS.map((k, i) => (
  <article key={k.name} className="skill tilt" style={{ "--c": k.color, "--off": (LOOP * (1 - k.pct / 100)).toFixed(1), "--i": i }}>
    <div className="skill__ring">
      <svg viewBox="0 0 80 80" aria-hidden="true">
        <circle cx="40" cy="40" r="34" className="skill__track" />
        <circle cx="40" cy="40" r="34" className="skill__bar" strokeDasharray={LOOP.toFixed(1)} strokeDashoffset={LOOP.toFixed(1)} />
      </svg>
      <strong>{k.pct}<small>%</small></strong>
    </div>
    <div className="skill__body">
      <span className="skill__icon" aria-hidden="true">{k.icon}</span>
      <h3>{k.name}</h3>
      <p>{k.tools.map((t) => <span key={t}>{t}</span>)}</p>
    </div>
  </article>
));

/** Full toolkit: one card per category. */
export const Toolkit = () => SKILL_GROUPS.map((g, i) => (
  <article key={g.name} className="kit tilt reveal" style={{ "--c": g.color, "--i": i }}>
    <header><span className="kit__icon">{g.icon}</span><h3>{g.name}</h3><em>{String(g.items.length).padStart(2, "0")}</em></header>
    <ul>{g.items.map((t) => <li key={t}>{t}</li>)}</ul>
  </article>
));

/** Compact toolkit with category tabs (home page). */
export function ToolkitTabs() {
  const [on, setOn] = useState(0), group = SKILL_GROUPS[on];
  return (
    <>
      <div className="kittabs__bar" role="tablist">
        {SKILL_GROUPS.map((g, i) => (
          <button key={g.name} type="button" role="tab" aria-selected={i === on} className={i === on ? "is-on" : ""} style={{ "--c": g.color }} onClick={() => setOn(i)}>{g.icon} {g.name}</button>
        ))}
      </div>
      <p className="kittabs__chips" style={{ "--c": group.color }}>{group.items.map((t, j) => <span key={group.name + t} style={{ "--j": j }}>{t}</span>)}</p>
    </>
  );
}

export const Strengths = () => STRENGTHS.map((k, i) => (
  <div key={k.name} className="strength tilt" style={{ "--i": i }}><i>{k.icon}</i><strong>{k.name}</strong><span>{k.text}</span></div>
));

export const Interests = () => INTERESTS.map((k) => <span key={k.name}><i>{k.icon}</i>{k.name}</span>);
