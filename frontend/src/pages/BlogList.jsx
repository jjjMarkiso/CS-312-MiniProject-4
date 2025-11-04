import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function BlogList({ user }) {
  const [blogs, setBlogs] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost:8000/blogs")
      .then((res) => res.json())
      .then((data) => setBlogs(data))
      .catch((err) => console.error("Error fetching blogs:", err));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;

    const res = await fetch(`http://localhost:8000/blogs/${id}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ creator_user_id: user.user_id }),
    });

    if (res.ok) {
      alert("Post deleted!");
      setBlogs((prev) => prev.filter((b) => b.blog_id !== id));
    } else {
      const err = await res.json();
      alert(err.error || "Failed to delete post");
    }
  };

  return (
    <div
        style={{
        display: "flex",
        justifyContent: "center",  // ✅ centers horizontally
        width: "100vw",            // full viewport width
        minHeight: "100vh",
        backgroundColor: "#1e1e1e",
        margin: 0,
        padding: "30px 0",
        boxSizing: "border-box",
        }}
    >
        <div
        style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            width: "100%",
            maxWidth: "800px", // ✅ center column width
        }}
        >
        {user && (
            <h2 style={{ color: "white", marginBottom: "10px" }}>
            Welcome back, {user.name}!
            </h2>
        )}
        <h1 style={{ color: "white", marginBottom: "30px" }}>Blog Posts</h1>

        {blogs.map((b) => (
            <div
            key={b.blog_id}
            style={{
                width: "100%", // ✅ always full within the centered column
                border: "1px solid #555",
                borderRadius: "8px",
                margin: "15px 0",
                padding: "20px",
                backgroundColor: "#000000",
                color: "white",
                boxShadow: "0 4px 10px rgba(0, 0, 0, 0.3)",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
            }}
            >
            <div>
                <h2 style={{ textAlign: "center", marginBottom: "10px" }}>
                {b.title}
                </h2>
                <p
                style={{
                    color: "#ccc",
                    lineHeight: "1.4",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    display: "-webkit-box",
                    WebkitLineClamp: 4,
                    WebkitBoxOrient: "vertical",
                }}
                >
                {b.body}
                </p>
                <small style={{ color: "#999" }}>
                Author: {b.author_name || b.creator_user_id}
                </small>
            </div>

            {user && user.user_id === b.creator_user_id && (
                <div
                style={{
                    marginTop: "10px",
                    display: "flex",
                    justifyContent: "center",
                    gap: "10px",
                }}
                >
                <button
                    onClick={() => navigate(`/edit-post/${b.blog_id}`)}
                    style={{
                    backgroundColor: "#007bff",
                    color: "white",
                    border: "none",
                    padding: "6px 12px",
                    borderRadius: "5px",
                    cursor: "pointer",
                    }}
                >
                    Edit
                </button>
                <button
                    onClick={() => handleDelete(b.blog_id)}
                    style={{
                    backgroundColor: "#dc3545",
                    color: "white",
                    border: "none",
                    padding: "6px 12px",
                    borderRadius: "5px",
                    cursor: "pointer",
                    }}
                >
                    Delete
                </button>
                </div>
            )}
            </div>
        ))}
        </div>
    </div>
  );
}

export default BlogList;