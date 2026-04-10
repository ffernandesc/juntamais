import React from "react";
import "../../styles/MercadoSolidario.css";

const IconCounter = ({ icon, value, alt }) => {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
      <img src={icon} alt={alt} style={{ width: "14px", height: "14px" }} />
      <span style={{ fontSize: "12px", color: "#333" }}>{value}</span>
    </div>
  );
};

export default IconCounter;
