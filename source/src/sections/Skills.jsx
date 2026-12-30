import { SkillRings } from "../components/lists.jsx";
import { ToolkitTabs } from "../components/lists.jsx";

export default function Skills() {
  return (
    <section className="panel skills" id="skills" data-scene="5">
      <div className="skills__grid">
        <div>
          <p className="kicker">One designer • many crafts</p>
          <h2 className="title">
            Tools that power the <em>output.</em>
          </h2>
          <div className="meters skillgrid">
            <SkillRings />
          </div>
          <div className="kittabs">
            <ToolkitTabs />
          </div>
        </div>
        <div className="stack-cards">
          <article className="glass tilt">
            <p className="mono">Experience</p>
            <h3>Franciscan Solutions Pvt. Ltd.</h3>
            <span className="pill pill--live">Feb 2026 – Present</span>
            <p>UI/UX &amp; Graphic Designer — digital and print marketing creatives, school web projects.</p>
          </article>
          <article className="glass tilt">
            <p className="mono">Experience</p>
            <h3>Webrife Infotech System</h3>
            <span className="pill">1.2 years</span>
            <p>Web &amp; Graphic Designer — responsive web apps, visual design and motion video editing.</p>
          </article>
          <article className="glass tilt">
            <p className="mono">Education</p>
            <h3>
              BCA — IGNOU <small>(pursuing)</small>
            </h3>
            <p>GFSD New Media Animation 2023–25 • Intermediate 2025 • High School 2023</p>
          </article>
        </div>
      </div>
    </section>
  );
}
