import React, { useState } from 'react';

import "./Login.css";
import Header from '../Header/Header';

const Login = () => {
  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const login = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const response = await fetch("/djangoapp/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userName, password }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "The username or password is incorrect.");
        return;
      }
      sessionStorage.setItem("username", result.userName);
      window.location.assign("/");
    } catch {
      setError("Unable to reach the login service. Please try again.");
    }
  };

  return (
    <div>
      <Header/>
      <main className="container">
        <form className="login_panel" onSubmit={login}>
          <h1 className="h3">Log in</h1>
          <label htmlFor="username">Username</label>
          <input id="username" type="text" autoComplete="username" required
            className="input_field" value={userName} onChange={(e) => setUserName(e.target.value)}/>
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" required
            className="input_field" value={password} onChange={(e) => setPassword(e.target.value)}/>
          {error && <p role="alert">{error}</p>}
          <button className="action_button" type="submit">Login</button>
          <a href="/register">Create an account</a>
        </form>
      </main>
    </div>
  );
};

export default Login;
