import { addUserReview, readReview } from "../lib/reviews.js";

function submit(e) {
  e.preventDefault();
  const form = e.currentTarget, review = readReview(form);
  if (!review.who || !review.text) return;
  addUserReview(review);
  form.reset();
  dispatchEvent(new CustomEvent("review:add", { detail: review })); // the 3D scene launches a new bubble
  scrollTo({ top: 0, behavior: "smooth" });
}

export default function ReviewForm() {
  return (
    <form className="form glass form--card" id="reviewForm" onSubmit={submit}>
      <label>Your name<input name="who" required maxLength={40} /></label>
      <label>Company / role<input name="what" maxLength={50} /></label>
      <label>Rating
        <select name="stars" defaultValue="5">{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n === 1 ? "1 star" : `${n} stars`}</option>)}</select>
      </label>
      <label>Your review<textarea name="text" rows={4} required maxLength={220} /></label>
      <button className="btn btn--solid btn--full" type="submit">Submit review →</button>
    </form>
  );
}
