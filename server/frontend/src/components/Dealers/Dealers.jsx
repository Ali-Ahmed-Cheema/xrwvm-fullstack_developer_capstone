import React, { useEffect, useState } from "react";
import "./Dealers.css";
import "../assets/style.css";
import Header from "../Header/Header";
import reviewIcon from "../assets/reviewicon.png";

const Dealers = () => {
  const [dealersList, setDealersList] = useState([]);
  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState(
    () => new URLSearchParams(window.location.search).get("state") || ""
  );
  const [error, setError] = useState("");
  const isLoggedIn = Boolean(sessionStorage.getItem("username"));

  useEffect(() => {
    const loadDealers = async () => {
      setError("");
      try {
        const allResponse = await fetch("/djangoapp/get_dealers");
        const allResult = await allResponse.json();
        if (!allResponse.ok || allResult.status !== 200) {
          throw new Error(allResult.error || "Unable to load dealerships.");
        }

        setStates([...new Set(allResult.dealers.map((dealer) => dealer.state))].sort());
        if (!selectedState || selectedState === "All") {
          setDealersList(allResult.dealers);
          return;
        }

        const response = await fetch(
          `/djangoapp/get_dealers/${encodeURIComponent(selectedState)}`
        );
        const result = await response.json();
        if (!response.ok || result.status !== 200) {
          throw new Error(result.error || "Unable to load dealerships.");
        }
        setDealersList(result.dealers);
      } catch (loadError) {
        setError(loadError.message);
      }
    };
    loadDealers();
  }, [selectedState]);

  const filterByState = (state) => {
    setSelectedState(state);
    const url = new URL(window.location.href);
    if (state && state !== "All") {
      url.searchParams.set("state", state);
    } else {
      url.searchParams.delete("state");
    }
    window.history.replaceState({}, "", url);
  };

  return (
    <div>
      <Header />
      {error && <p className="alert alert-danger" role="alert">{error}</p>}
      <table className="table table-striped">
        <thead>
          <tr>
            <th>ID</th>
            <th>Dealer Name</th>
            <th>City</th>
            <th>Address</th>
            <th>Zip</th>
            <th>
              <label htmlFor="state">State</label>
              <select id="state" name="state" value={selectedState} onChange={(event) => filterByState(event.target.value)}>
                <option value="">All States</option>
                {states.map((state) => <option key={state} value={state}>{state}</option>)}
              </select>
            </th>
            {isLoggedIn && <th>Review Dealer</th>}
          </tr>
        </thead>
        <tbody>
          {dealersList.map((dealer) => (
            <tr key={dealer.id}>
              <td>{dealer.id}</td>
              <td><a href={`/dealer/${dealer.id}`}>{dealer.full_name}</a></td>
              <td>{dealer.city}</td>
              <td>{dealer.address}</td>
              <td>{dealer.zip}</td>
              <td>{dealer.state}</td>
              {isLoggedIn && (
                <td><a href={`/postreview/${dealer.id}`} aria-label={`Post a review for ${dealer.full_name}`}>
                  <img src={reviewIcon} className="review_icon" alt="Post Review" />
                </a></td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Dealers;
