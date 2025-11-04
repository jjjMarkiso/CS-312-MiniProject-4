import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import CreatePost from "./pages/CreatePost";
import BlogList from "./pages/BlogList";
import Signup from "./pages/Signup";
import Signin from "./pages/Signin";
import EditPost from "./pages/EditPost";
import { useState, useEffect } from "react";

function App() {
  // Load user from localStorage
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  // Logout function
  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  // styling
  return (
    <BrowserRouter>
      <nav
        style={{
          display: "flex",
          gap: "1rem",
          padding: "10px",
          borderBottom: "1px solid #ccc",
        }}
      >
        <Link to="/">Home</Link>
        {!user && <Link to="/signup">Signup</Link>}
        {!user && <Link to="/signin">Signin</Link>}

        {user && (
          <>
            <Link to="/create-post">Create Post</Link>
            <span>Signed in as <b>{user.name}</b></span>
            <button onClick={handleLogout}>Logout</button>
          </>
        )}
      </nav>

      <Routes>
        <Route path="/" element={<BlogList user={user} />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/signin" element={<Signin setUser={setUser} />} />
        <Route path="/create-post" element={<CreatePost user={user} />} />
        <Route path="/edit-post/:id" element={<EditPost user={user} />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;