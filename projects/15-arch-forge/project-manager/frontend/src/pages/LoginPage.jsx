import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { request, setToken } from "../api/client.js";

export default function LoginPage() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const title = mode === "login" ? "Sign in" : "Create account";

  async function submit(e) {
    e.preventDefault();
    try {
      const { access_token } = await request(`/auth/${mode}`, "POST", { email, password });
      setToken(access_token);
      navigate("/projects");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main>
      <h1>{title}</h1>
      <form className="card" onSubmit={submit}>
        <label>Email<input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label>Password (8 characters or more)<input type="password" required minLength={8} maxLength={128} value={password} onChange={(e) => setPassword(e.target.value)} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button type="submit">{title}</button>
        <button type="button" className="link" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>
          {mode === "login" ? "New here? Create an account" : "Already registered? Sign in"}
        </button>
      </form>
    </main>
  );
}
