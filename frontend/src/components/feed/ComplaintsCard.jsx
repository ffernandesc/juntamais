import React, { useState, useEffect } from "react";
import UserHeadlineRow from "../UserHeadLineRow";
import "../../styles/feed/ComplaintsCard.css";
import defaultAvatar from "../../img/default_avatar.png";

const Carousel = ({ images }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    const goToNext = () => {
        setCurrentIndex((prev) => (prev + 1) % images.length);
    };

    const goToPrevious = () => {
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    };

    const goToImage = (index) => {
        setCurrentIndex(index);
    };

    return (
        <div className="carousel-container">
            <div className="carousel">
                <button className="carousel-button left" onClick={goToPrevious}>
                    &#10094;
                </button>
                <img
                    src={images[currentIndex]}
                    alt={`Slide ${currentIndex}`}
                    className="carousel-image"
                />
                <button className="carousel-button right" onClick={goToNext}>
                    &#10095;
                </button>
            </div>

            <div className="carousel-dots">
                {images.map((_, index) => (
                    <span
                        key={index}
                        className={`dot ${index === currentIndex ? "active" : ""}`}
                        onClick={() => goToImage(index)}
                    ></span>
                ))}
            </div>
        </div>
    );
};

const ComplaintsCard = ({ complaint }) => {
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth <= 768);
        };

        window.addEventListener("resize", handleResize);
        handleResize();

        return () => {
            window.removeEventListener("resize", handleResize);
        };
    }, []);

    const images = Array.isArray(complaint.imagens) ? complaint.imagens : [];

    return (
        <div className="card-complaints">
            <div id="card-content-complaint">
                {/* Only show the first image if not on mobile */}
                {!isMobile && images.length > 0 && (
                    <img
                        src={`http://localhost:8000${images[0]?.imagem}`}
                        alt="Principal Complaint Image"
                        id="card-img-principal"
                        onError={(e) => {
                            e.target.style.display = "none";
                        }}
                    />
                )}

                <div id="card-content-complaint-column">
                    <div>
                        <div id="card-complaint-header">
                            <UserHeadlineRow
                                userImageUrl={complaint?.utilizador?.avatar || defaultAvatar}
                                userName={complaint?.utilizador?.username || "Unknown User"}
                            />
                            <h2 style={{ color: "var(--primary-color)" }}>
                                {complaint?.categoria?.replace(/^./, c => c.toUpperCase())}
                            </h2>
                        </div>

                        <p>{complaint.descricao}</p>
                    </div>

                    {/* Mobile: Show Carousel; Desktop: Show multiple small images */}
                    {images.length > 0 && (
                        isMobile ? (
                            <Carousel images={images.map(image => `http://localhost:8000${image.imagem}`)} />
                        ) : (
                            <div id="card-content-complaint-row-images">
                                {images.slice(1).map((image, index) => (
                                    <img
                                        key={index}
                                        src={`http://localhost:8000${image.imagem}`}
                                        alt={`Complaint image ${index + 1}`}
                                        className="card-content-complaint-secondary-img"
                                        onError={(e) => {
                                            e.target.style.display = "none";
                                        }}
                                    />
                                ))}
                            </div>
                        )
                    )}
                </div>
            </div>
        </div>
    );
};

export default ComplaintsCard;
