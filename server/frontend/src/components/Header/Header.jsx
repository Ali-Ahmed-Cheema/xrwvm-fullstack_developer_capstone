import React, { useState } from 'react';
import "../assets/style.css";
import "../assets/bootstrap.min.css";

const Header = () => {
  const username = sessionStorage.getItem("username");
  const [navOpen, setNavOpen] = useState(false);
  const backendOrigin =
    window.location.port === "3000" ? "http://localhost:8000" : "";

  const logout = async () => {
    const response = await fetch("/djangoapp/logout", { method: "POST" });
    if (!response.ok) {
      window.alert("The user could not be logged out.");
      return;
    }
    sessionStorage.removeItem("username");
    sessionStorage.removeItem("firstname");
    sessionStorage.removeItem("lastname");
    window.location.assign("/");
  };

    return (
        <div>
          <nav className="navbar navbar-expand-lg navbar-light" style={{backgroundColor:"darkturquoise", minHeight:"1in"}}>
            <div className="container-fluid">
              <h2 style={{paddingRight: "5%"}}>Dealerships</h2>
              <button className="navbar-toggler" type="button" aria-controls="navbarText" aria-expanded={navOpen} aria-label="Toggle navigation" onClick={() => setNavOpen(!navOpen)}>
                <span className="navbar-toggler-icon"></span>
              </button>
              <div className={`collapse navbar-collapse${navOpen ? " show" : ""}`} id="navbarText">
                <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                  <li className="nav-item">
                    <a className="nav-link active" style={{fontSize: "larger"}} aria-current="page" href="/">Home</a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link" style={{fontSize: "larger"}} href={`${backendOrigin}/about/`}>About Us</a>
                  </li>
                  <li className="nav-item">
                    <a className="nav-link" style={{fontSize: "larger"}} href={`${backendOrigin}/contact/`}>Contact Us</a>
                  </li>
                </ul>
                <span className="navbar-text loginlink" id="loginlogout">
                  {username ? (
                    <>
                      <span className="username" aria-label={`Logged in as ${username}`}>{username}</span>
                      <button className="btn btn-link nav_item" type="button" onClick={logout}>Logout</button>
                    </>
                  ) : (
                    <>
                      <a className="nav_item" href="/login">Login</a>
                      <a className="nav_item" href="/register">Sign up</a>
                    </>
                  )}
                </span>
              </div>
            </div>
          </nav>
        </div>
    )
}

export default Header
