import React, { useState, useMemo } from "react";
import SearchBar from "../../components/Searchbar";
import ProfileCard from "../../components/feed/ProfileCard";
import "../../styles/Feed/DeathPage.css";


const DeathPage = ({ deaths = [] }) => {
  const [searchTerm, setSearchTerm] = useState("");
  console.log("Deaths:", deaths);

  const filteredDeaths = useMemo(() => {
    if (!searchTerm) return deaths;

    return deaths.filter(
      (death) =>
        death.user.user.first_name
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        death.user.user.last_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [searchTerm, deaths]);

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "5rem",
          flexWrap: "nowrap",
        }}
      >
          <SearchBar onSearch={setSearchTerm} />
        
        <a
          href="/deathnote"
          className="add-death-link"
          style={{
            whiteSpace: "nowrap",
            flexShrink: 0,
            textDecoration: "none"
          }}
        >
          Adicionar Nota
        </a>
      </div>

      <DeathCardList deaths={filteredDeaths} />
    </div>
  );
};

const DeathCardList = ({ deaths }) => {
  if (!deaths || deaths.length === 0) {
    return <div>No death notes available.</div>;
  }

  return (
    <div className="death-card-grid">
      {deaths.map((death, index) => (
        <ProfileCard key={index} death={death} />
      ))}
    </div>
  );
};

export default DeathPage;