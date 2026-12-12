import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./Dealers.css";
import "../assets/style.css";
import Header from "../Header/Header";

const PostReview = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dealer, setDealer] = useState(null);
  const [cars, setCars] = useState([]);
  const [review, setReview] = useState("");
  const [car, setCar] = useState("");
  const [year, setYear] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionStorage.getItem("username")) {
      navigate("/login", { replace: true });
      return;
    }
    const loadFormData = async () => {
      try {
        const [dealerResponse, carsResponse] = await Promise.all([
          fetch(`/djangoapp/dealer/${id}`),
          fetch("/djangoapp/get_cars"),
        ]);
        const dealerResult = await dealerResponse.json();
        const carsResult = await carsResponse.json();
        if (!dealerResponse.ok || !carsResponse.ok) {
          throw new Error(dealerResult.error || carsResult.error || "Unable to load review form.");
        }
        setDealer(dealerResult.dealer);
        setCars(carsResult.CarModels);
      } catch (loadError) {
        setError(loadError.message);
      }
    };
    loadFormData();
  }, [id, navigate]);

  const postReview = async (event) => {
    event.preventDefault();
    setError("");
    const selectedCar = cars.find((item) => `${item.CarMake}|${item.CarModel}` === car);
    if (!selectedCar) {
      setError("Choose a car make and model.");
      return;
    }
    try {
      const response = await fetch("/djangoapp/add_review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dealership: id,
          review,
          purchase_date: date,
          car_make: selectedCar.CarMake,
          car_model: selectedCar.CarModel,
          car_year: year,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Unable to post review.");
      }
      navigate(`/dealer/${id}`);
    } catch (submitError) {
      setError(submitError.message);
    }
  };

  return (
    <div>
      <Header />
      <main className="container my-5">
        <h1 style={{ color: "darkblue" }}>{dealer ? dealer.full_name : "Post a review"}</h1>
        <form onSubmit={postReview}>
          <div className="mb-3">
            <label className="form-label" htmlFor="review">Review</label>
            <textarea id="review" className="form-control" rows="7" required value={review} onChange={(event) => setReview(event.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="purchase-date">Purchase Date</label>
            <input id="purchase-date" className="form-control" type="date" required value={date} onChange={(event) => setDate(event.target.value)} />
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="car">Car Make and Model</label>
            <select id="car" className="form-select" required value={car} onChange={(event) => setCar(event.target.value)}>
              <option value="">Choose a car make and model</option>
              {cars.map((item) => (
                <option key={`${item.CarMake}-${item.CarModel}-${item.Year}`} value={`${item.CarMake}|${item.CarModel}`}>
                  {item.CarMake} {item.CarModel}
                </option>
              ))}
            </select>
          </div>
          <div className="mb-3">
            <label className="form-label" htmlFor="car-year">Year</label>
            <input id="car-year" className="form-control" type="number" min="2015" max="2023" required value={year} onChange={(event) => setYear(event.target.value)} />
          </div>
          {error && <p className="alert alert-danger" role="alert">{error}</p>}
          <button className="btn btn-primary" type="submit">Post Review</button>
        </form>
      </main>
    </div>
  );
};

export default PostReview;
