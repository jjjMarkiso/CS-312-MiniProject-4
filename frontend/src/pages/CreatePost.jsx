import { useState } from "react";
import { useNavigate } from "react-router-dom";

function CreatePost({ user }) {
  const [form, setForm] = useState({ title: "", body: "" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  // Only signed-in users can access this page
  if (!user) {
    return (
      <div style={{ padding: "20px" }}>
        <h2>You must be signed in to create a post.</h2>
      </div>
    );
  }

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newPost = {
      ...form,
      creator_user_id: user.user_id,
    };

    const res = await fetch("http://localhost:8000/blogs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newPost),
    });

    if (res.ok) {
      setMessage("Post created successfully!");
      setTimeout(() => navigate("/"), 1000); // Redirect after 1 sec
    } else {
      const err = await res.json();
      setMessage(err.error || "Failed to create post");
    }
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>Create a New Post</h2>
      <form onSubmit={handleSubmit}>
        <input
          name="title"
          placeholder="Post Title"
          onChange={handleChange}
          value={form.title}
          style={{ display: "block", width: "100%", marginBottom: "10px" }}
        />
        <textarea
          name="body"
          placeholder="Write your blog content here..."
          onChange={handleChange}
          value={form.body}
          rows={6}
          style={{ display: "block", width: "100%", marginBottom: "10px" }}
        />
        <button type="submit">Publish</button>
      </form>
      <p>{message}</p>
    </div>
  );
}

export default CreatePost;