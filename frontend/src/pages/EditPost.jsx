import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

function EditPost({ user }) {
    const { id } = useParams();
    const [form, setForm] = useState({ title: "", body: "" });
    const [message, setMessage] = useState("");
    const navigate = useNavigate();

    // load post data from backend server
    useEffect(() => {
        fetch(`http://localhost:8000/blogs`)
        .then((res) => res.json())
        .then((data) => {
            const post = data.find((b) => b.blog_id === parseInt(id));
            if (post) setForm({ title: post.title, body: post.body });
        });
    }, [id]);

    // if the user is not signed in, they cannot edit a post
    if (!user) {
        return <p style={{ padding: "20px" }}>You must be signed in to edit a post.</p>;
    }

    // updates state
    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    // handles submission when the user hits submit
    const handleSubmit = async (e) => {
        e.preventDefault();

        const res = await fetch(`http://localhost:8000/blogs/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, creator_user_id: user.user_id }),
        });

        if (res.ok) {
        setMessage("Post updated!");
        setTimeout(() => navigate("/"), 1000);
        } else {
        const err = await res.json();
        setMessage(err.error || "Failed to update post");
        }
    };

    // styling
    return (
        <div style={{ padding: "20px" }}>
        <h2>Edit Post</h2>
        <form onSubmit={handleSubmit}>
            <input
            name="title"
            value={form.title}
            onChange={handleChange}
            style={{ display: "block", width: "100%", marginBottom: "10px" }}
            />
            <textarea
            name="body"
            value={form.body}
            onChange={handleChange}
            rows={6}
            style={{ display: "block", width: "100%", marginBottom: "10px" }}
            />
            <button type="submit">Save Changes</button>
        </form>
        <p>{message}</p>
        </div>
    );
}

export default EditPost;