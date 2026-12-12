import React, { useState } from "react";
import { Link } from "react-router-dom";
import Header from "../Header/Header";
import "./Register.css";

const Register = () => {
  const [form, setForm] = useState({
    userName: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const update = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const register = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      const response = await fetch("/djangoapp/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error || "Registration failed.");
        return;
      }
      setSuccess("Account created. You can now log in.");
      setForm({ userName: "", firstName: "", lastName: "", email: "", password: "" });
    } catch {
      setError("Unable to reach the registration service. Please try again.");
    }
  };

  return (
    <div>
      <Header />
      <main className="container">
        <form className="register_container" onSubmit={register}>
          <h1 className="header">Sign up</h1>
          <div className="inputs">
            <label className="input" htmlFor="userName">Username
              <input className="input_field" id="userName" name="userName" value={form.userName} onChange={update} required autoComplete="username" />
            </label>
            <label className="input" htmlFor="firstName">First Name
              <input className="input_field" id="firstName" name="firstName" value={form.firstName} onChange={update} required autoComplete="given-name" />
            </label>
            <label className="input" htmlFor="lastName">Last Name
              <input className="input_field" id="lastName" name="lastName" value={form.lastName} onChange={update} required autoComplete="family-name" />
            </label>
            <label className="input" htmlFor="email">Email
              <input className="input_field" id="email" name="email" type="email" value={form.email} onChange={update} required autoComplete="email" />
            </label>
            <label className="input" htmlFor="password">Password
              <input className="input_field" id="password" name="password" type="password" value={form.password} onChange={update} required autoComplete="new-password" />
            </label>
          </div>
          {error && <p role="alert">{error}</p>}
          {success && <p role="status">{success} <Link to="/login">Log in</Link></p>}
          <div className="submit_panel">
            <button className="submit" type="submit">Register</button>
          </div>
        </form>
      </main>
    </div>
  );
};

export default Register;
