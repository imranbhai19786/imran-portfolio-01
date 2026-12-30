import { ReviewCards } from "../components/lists.jsx";

export default function Reviews() {
  return (
    <section className="panel reviews" id="reviews" data-scene="6">
      <div className="reviews__wrap">
        <div className="reviews__head">
          <p className="kicker">Reviews</p>
          <h2 className="title">
            Feedback that reflects the <em>quality of the work.</em>
          </h2>
          <div className="stats">
            <div>
              <strong>4.7</strong>
              <span>Average rating</span>
            </div>
            <div>
              <strong>50+</strong>
              <span>Projects completed</span>
            </div>
            <div>
              <strong>100%</strong>
              <span>Positive feedback</span>
            </div>
          </div>
          <a href="reviews.html" className="btn btn--glass">
            Read &amp; give a review →
          </a>
        </div>
        <div className="reviews__grid">
          <ReviewCards />
        </div>
      </div>
    </section>
  );
}
