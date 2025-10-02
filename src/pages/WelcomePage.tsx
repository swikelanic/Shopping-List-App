// src/pages/WelcomePage.tsx
import React from "react";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
import { useNavigate } from "react-router-dom";

const WelcomePage: React.FC = () => {
  const user = useSelector((state: RootState) => state.auth.user);
  const navigate = useNavigate();

  // Redirect logged-in users to home
  if (user) {
    navigate("/home");
  }

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "100vh",
      backgroundColor: "#f7f9fc",
      padding: "20px"
    }}>
      <h1 style={{ fontSize: "3rem", marginBottom: "20px", color: "#333" }}>Welcome to ShopEase</h1>
      <p style={{ fontSize: "1.2rem", marginBottom: "40px", color: "#555" }}>
        Manage your shopping lists efficiently and securely.
      </p>
      <div style={{ display: "flex", gap: "20px" }}>
        <button
          onClick={() => navigate("/login")}
          style={{
            padding: "15px 30px",
            fontSize: "1rem",
            borderRadius: "8px",
            border: "none",
            cursor: "pointer",
            backgroundColor: "#007bff",
            color: "#fff",
            transition: "0.2s",
          }}
          onMouseOver={(e) => (e.currentTarget.style.backgroundColor = "#0056b3")}
          onMouseOut={(e) => (e.currentTarget.style.backgroundColor = "#007bff")}
        >
          Login
        </button>
        <button
          onClick={() => navigate("/register")}
          style={{
            padding: "15px 30px",
            fontSize: "1rem",
            borderRadius: "8px",
            border: "2px solid #007bff",
            cursor: "pointer",
            backgroundColor: "#fff",
            color: "#007bff",
            transition: "0.2s",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.backgroundColor = "#007bff";
            e.currentTarget.style.color = "#fff";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.backgroundColor = "#fff";
            e.currentTarget.style.color = "#007bff";
          }}
        >
          Sign Up
        </button>
      </div>
    </div>
  );
};

export default WelcomePage;
