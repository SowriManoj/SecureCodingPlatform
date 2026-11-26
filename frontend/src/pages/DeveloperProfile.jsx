import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";

function DeveloperProfile() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(
    () => localStorage.getItem("userEmail")
      ? ""
      : "User information not found. Please login again."
  );

  useEffect(() => {
    let active = true;
    const email = localStorage.getItem("userEmail");

    if (!email) return () => {};

    fetch(`http://127.0.0.1:8000/api/profile/?email=${encodeURIComponent(email)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || data.message || "Unable to load profile.");
        if (active) setProfile(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page">
      <Navbar />
      <main className="container">
        <div className="module-header">
          <h1>Developer Profile</h1>
          <p className="page-description">View your account and training identity.</p>
        </div>
        {error ? (
          <div className="card"><p>{error}</p></div>
        ) : !profile ? (
          <div className="card"><p>Loading profile...</p></div>
        ) : (
          <div className="card">
            <h2>{profile.name}</h2>
            <p><strong>Email:</strong> {profile.email}</p>
            <p><strong>Role:</strong> {profile.role}</p>
            <p><strong>College:</strong> {profile.college || "Not specified"}</p>
            <p><strong>Phone:</strong> {profile.phone || "Not specified"}</p>
            <p><strong>Member since:</strong> {new Date(profile.date_joined).toLocaleDateString()}</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default DeveloperProfile;
