import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./Dealers.css";
import "../assets/style.css";
import positiveIcon from "../assets/positive.png";
import neutralIcon from "../assets/neutral.png";
import negativeIcon from "../assets/negative.png";
import reviewIcon from "../assets/reviewbutton.png";
import Header from "../Header/Header";

const sentimentIcon = (sentiment) => {
  if (sentiment === "positive") return positiveIcon;
  if (sentiment === "negative") return negativeIcon;
  return neutralIcon;
};

const Dealer = () => {
  const { id } = useParams();
  const [dealer, setDealer] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDealer = async () => {
      try {
        const [dealerResponse, reviewResponse] = await Promise.all([
          fetch(`/djangoapp/dealer/${id}`),
          fetch(`/djangoapp/reviews/dealer/${id}`),
        ]);
        const dealerResult = await dealerResponse.json();
        const reviewResult = await reviewResponse.json();
        if (!dealerResponse.ok) {
          throw new Error(dealerResult.error || "Unable to load dealer details.");
        }
        if (!reviewResponse.ok) {
          throw new Error(reviewResult.error || "Unable to load dealer reviews.");
        }
        setDealer(dealerResult.dealer);
        setReviews(reviewResult.reviews);
      } catch (loadError) {
        setError(loadError.message);
      }
    };
    loadDealer();
  }, [id]);

  return (
    <div style={{ margin: "20px" }}>
      <Header />
      {error && <p className="alert alert-danger" role="alert">{error}</p>}
      {dealer && (
        <section style={{ marginTop: "10px" }}>
          <h1 style={{ color: "grey" }}>
            {dealer.full_name}
            {sessionStorage.getItem("username") && (
              <Link to={`/postreview/${id}`} aria-label="Post a review">
                <img src={reviewIcon} style={{ width: "40px", marginLeft: "10px" }} alt="Post Review" />
              </Link>
            )}
          </h1>
          <h2 className="h5" style={{ color: "grey" }}>
            {dealer.city}, {dealer.address}, Zip - {dealer.zip}, {dealer.state}
          </h2>
        </section>
      )}
      <section className="reviews_panel" aria-label="Dealer reviews">
        {reviews.length === 0 && !error ? (
          <p>No reviews yet.</p>
        ) : reviews.map((review) => (
          <article className="review_panel" key={review.id}>
            <img src={sentimentIcon(review.sentiment)} className="emotion_icon" alt={`${review.sentiment} sentiment`} />
            <p className="review">{review.review}</p>
            <p className="reviewer">{review.name} — {review.car_make} {review.car_model} {review.car_year}</p>
          </article>
        ))}
      </section>
    </div>
  );
};

export default Dealer;
