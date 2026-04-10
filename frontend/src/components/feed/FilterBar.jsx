import React from "react";
import "../../styles/feed/FilterBar.css";

const FilterBar = ({ tabs, activeTab, onTabChange }) => {
  const handleTabClick = (index) => {
    onTabChange(index);
  };

  return (
    <div className="filter-bar-container">
      <div className="filter-bar">
        {tabs.map((tab, index) => (
          <div
            key={index}
            className={`tab-item ${activeTab === index ? "active" : ""}`}
            onClick={() => handleTabClick(index)}
          >
            {tab}
          </div>
        ))}
      </div>
    </div>
  );
};

export default FilterBar;