import React from "react";
import "../../styles/feed/ProfileCard.css";

const ProfileCard = ({ death }) => {
  if (!death) return null;

  return (
    <div className="profile-card">
      <div className="avatar-container">
        <img
          src={`http://localhost:8000${death.user.image}`}
          alt="Profile Avatar"
          className="avatar"
        />
      </div>

      <div className="details">
        <h2 className="name">
          {death.user.user.first_name || "Unknown"}{" "}
          {death.user.user.last_name || "User"}
        </h2>

        <p className="dates">
          {death.user.birthday} - {death.death_date}
        </p>

        <h3 style={{ fontWeight: "bold", marginBottom: "0.625em" }}>Velório</h3>
        <h3>{death.funeral_location}</h3>
        <h3>{death.funeral_time}</h3>
      </div>
    </div>
  );
};

export default ProfileCard;
