import { ServiceCards } from "../components/lists.jsx";
import { ProcessSteps } from "../components/lists.jsx";

export default function Services() {
  return (
    <section className="panel services" id="services" data-scene="2">
      <div className="services__wrap">
        <div className="services__head">
          <p className="kicker">What I do</p>
          <h2 className="title">
            Creative services that build a <em>strong digital presence.</em>
          </h2>
          <p className="lede small">
            From UI/UX and graphic design to web design, video editing and frontend builds, every service
            helps an idea look professional and work better online.
          </p>
          <div className="row">
            <a href="services.html" className="btn btn--glass">
              All services →
            </a>
            <a href="contact.html" className="btn btn--solid">
              Let’s work together
            </a>
          </div>
        </div>
        <div className="services__grid">
          <ServiceCards />
        </div>
        <div className="process glass">
          <p className="mono mono--muted">My process — from idea to final result</p>
          <ol className="process__steps">
            <ProcessSteps />
          </ol>
        </div>
      </div>
    </section>
  );
}
