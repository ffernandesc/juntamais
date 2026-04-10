import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import FilterBar from "../components/feed/FilterBar";
import EventCard from "../components/feed/EventsCard";
import DeathPage from "../pages/Feed/DeathPage";
import { useNavigate } from "react-router-dom";
import AnnouncentmentsCard from "../components/feed/AnnouncentmentsCard";
import ComplaintsCard from "../components/feed/ComplaintsCard";
import SearchBar from "../components/Searchbar";
import AddIcon from "../assets/icons/add.svg";
import "../styles/Home.css";
import ProfileCard from "../components/feed/ProfileCard";
import { FeedCardType } from "../constants";
import { getReclamacoes, getEventos, getDeaths } from "../services/FeedService";

function Home() {
  const [activeTab, setActiveTab] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [events, setEvents] = useState([]);
  const [deaths, setDeaths] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate(); 
  useEffect(() => {
    setLoading(true);
    Promise.all([getReclamacoes(), getEventos(), getDeaths()])
      .then(([complaintsData, eventsData, deathsData]) => {
        setComplaints(complaintsData);
        setEvents(eventsData);
        setDeaths(deathsData);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching data:", error);
        setLoading(false);
      });
  }, [activeTab]);

  const tabs = [
    FeedCardType.ANNOUNCEMENTS,
    FeedCardType.EVENTS,
    FeedCardType.COMPLAINTS,
    FeedCardType.OBITUARIES,
  ];

  const renderCards = () => {
    if (activeTab === null) {
      return (
        <>
          <AnnouncentmentsCard />
          {loading ? (
            <div>Loading events...</div>
          ) : (
            events
              .sort((a, b) => new Date(a.date) - new Date(b.date))
              .map((event, index) => <EventCard key={index} event={event} />)
          )}
          {loading ? (
            <div>Loading complaints...</div>
          ) : (
            <ComplaintsCardList complaints={complaints} />
          )}
        
        </>
      );
    }

    switch (tabs[activeTab]) {
      case FeedCardType.ANNOUNCEMENTS:
        return <AnnouncentmentsCard />;
      case FeedCardType.EVENTS:
        return loading ? (
          <div>Loading events...</div>
        ) : (
          events
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .map((event, index) => <EventCard key={index} event={event} />)
        );
      case FeedCardType.COMPLAINTS:
        return (
          <ComplaintsCardList complaints={complaints} />
        );
      case FeedCardType.OBITUARIES:
        return (
          <DeathPage deaths={deaths} />
        );
      default:
        return null;
    }
  };

  return (
    <div>
      <header>
        <Navbar />
      </header>
      <main>
        <div id="filter-bar-container">
          <FilterBar
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={(index) => {
              setActiveTab((prev) => (prev === index ? null : index));
            }}
          />
          <div>
            <button id="circle-button"  onClick={() => navigate("/reclamacao")}>
              <img src={AddIcon} alt="AddIcon" />
            </button>
          </div>
        </div>
        {/* Feed section */}
        <div id="card-list">{renderCards()}</div>
      </main>
    </div>
  );
}

const ComplaintsCardList = ({ complaints }) => {
  if (complaints.length === 0) {
    return <div>No complaints available.</div>;
  }

  return (
    <>
      {complaints.map((complaint, index) => (
        <ComplaintsCard key={index} complaint={complaint} />
      ))}
    </>
  );
};

export default Home;
