import { useState } from "react";
import { Sprout, ShieldCheck, ScanLine, Droplets, Eye, EyeOff } from "lucide-react";
import "./Auth.css";

export default function Auth({ onLogin }) {
  const [register, setRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);

    try {
      const response = await fetch(
        (import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api").replace(/\/+$/, "") + "/auth/" +
        (register ? "register" : "login"),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ name, email, password })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Authentication failed");
      }

      sessionStorage.setItem("agrivision_token", data.token);
      onLogin(data.user);

    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ag-auth">
      <div className="ag-auth-brand">
        <div className="ag-auth-logo"><Sprout size={36}/></div>
        <h2>AgriVision AI</h2>
        <span className="ag-auth-tag">INTELLIGENT AGRICULTURE</span>

        <h1>Grow smarter.<br/>Farm with insight.</h1>

        <p>
          Your intelligent agriculture workspace for
          crop screening, weather insights and farm management.
        </p>

        <div className="ag-auth-feature">
          <ScanLine/> AI-powered crop screening
        </div>

        <div className="ag-auth-feature">
          <Droplets/> Smart irrigation planning
        </div>

        <div className="ag-auth-feature">
          <ShieldCheck/> Private farm workspace
        </div>
      </div>

      <div className="ag-auth-content">
        <form className="ag-auth-form" onSubmit={submit}>
          <h1>{register ? "Create your account" : "Welcome back"}</h1>

          <p>
            {register
              ? "Start your intelligent farming journey."
              : "Sign in to your agriculture workspace."}
          </p>

          {register && <>
            <label>Full name</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Enter your full name"
              maxLength={100}
              required
            />
          </>}

          <label>Email address</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />

          <label>Password</label>

          <div className="ag-password">
            <input
              type={show ? "text" : "password"}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              minLength={8}
              maxLength={128}
              required
            />

            <button
              type="button"
              aria-label="Toggle password visibility"
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff size={19}/> : <Eye size={19}/>}
            </button>
          </div>

          {error && <div className="ag-auth-error">{error}</div>}

          <button className="ag-auth-submit" disabled={busy}>
            {busy ? "Please wait..." : register ? "Create account" : "Sign in"}
          </button>

          <div className="ag-auth-switch">
            {register ? "Already have an account?" : "New to AgriVision?"}

            <button type="button" onClick={() => {
              setRegister(!register);
              setError("");
            }}>
              {register ? "Sign in" : "Create account"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
