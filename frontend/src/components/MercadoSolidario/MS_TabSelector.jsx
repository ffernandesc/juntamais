import React from "react";
import "../../styles/MercadoSolidario.css";

const MS_TabSelector = ({ activeTab, setActiveTab }) => {
  return (
    <div className="tab-selector">
      <button
        className={activeTab === "servicos" ? "tab active" : "tab"}
        onClick={() => setActiveTab("servicos")}
      >
        Serviços
      </button>
      <button
        className={activeTab === "doacoes" ? "tab active" : "tab"}
        onClick={() => setActiveTab("doacoes")}
      >
        Doações
      </button>
    </div>
  );
};

export default MS_TabSelector;
