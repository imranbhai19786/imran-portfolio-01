import { useEffect } from "react";
import { loadReviews, ownReviews } from "../lib/reviews.js";
import { Review } from "./lists.jsx";

/** Reviews added in this browser. */
export default function UserReviews() {
  const own = ownReviews.use();
  useEffect(loadReviews, []);
  return <div className="reviews__grid reviews__grid--3" id="userReviews">{own.map((r, i) => <Review key={own.length - i} r={r} />)}</div>;
}
