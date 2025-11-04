import { useState } from "react";
import { useNavigate } from "react-router-dom"; // 👈 add this

function Signin({ setUser }) {
  const [form, setForm] = useState({ user_id: "", password: "" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate(); // 👈 create navigate hook

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch("http://localhost:8000/signin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (res.ok && data.user) {
      // ✅ Save logged-in user
      localStorage.setItem("user", JSON.stringify(data.user));
      setUser(data.user);
      setMessage("Signin successful!");
      navigate("/"); // 👈 redirect to homepage
    } else {
      setMessage(data.error || "Signin failed");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Signin</h2>
      <form onSubmit={handleSubmit}>
        <input name="user_id" placeholder="User ID" onChange={handleChange} />
        <input name="password" type="password" placeholder="Password" onChange={handleChange} />
        <button type="submit">Signin</button>
      </form>
      <p>{message}</p>
    </div>
  );
}

export default Signin;