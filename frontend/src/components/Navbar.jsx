import '../styles/Navbar.css';
import Logo from '../img/Logo.svg';
import { useNavigate } from "react-router-dom";
import React, { useState, useEffect } from 'react';
import { fetchAuthenticatedUserProfile } from '../services/ProfileService'; 
const NotificationIndicator = () => (
    <span className="notification-dot" aria-label="Unread notification"></span>
);

const Navbar = () => {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [user, setUser] = useState(null);

    const toggleMenu = () => {
        setMenuOpen(prev => !prev);
    };

    useEffect(() => {
        const loadUser = async () => {
            try {
                const profile = await fetchAuthenticatedUserProfile();
                setUser(profile);
            } catch (error) {
                console.error('Failed to load user profile:', error);
            }
        };

        loadUser();
    }, []);

    const hasUnreadNotifications = true; 

    return (
        <header className="header-container">
            <div className={`backdrop ${menuOpen ? 'active' : ''}`} onClick={toggleMenu}></div>

            <nav className="navbar">
                <div className="logo-container">
                    <a href="/"><img src={Logo} alt="Responsive Logo" id="responsive-image"/></a>
                </div>

                <button className={`menu-toggle ${menuOpen ? 'rotate' : ''}`} onClick={toggleMenu}>
                    ☰
                </button>

                <div className={`div-menu ${menuOpen ? 'open' : ''}`}>
                    <div className="nav-menu">
                        <ul className="nav-menu-left">
                            <li className="nav-item"><a href="/">Feed</a></li>
                            <li className="nav-item"><a href="/mercado">Mercado Solidário</a></li>
                            <li className="nav-item"><a href="/perfil">Perfil</a></li>
                            <li className="nav-item"><a href="/perfilinform">As Minhas Ações</a></li>
                        </ul>
                        <ul className="nav-menu-right">
                            <li className="nav-item notification">
                                <a href="/perfil">
                                    {user ? `Olá, ${user.user.first_name}`+` `+`${user.user.last_name}` : 'Olá'}
                                </a>
                                {hasUnreadNotifications && <NotificationIndicator />}
                            </li>
                        </ul>
                    </div>
                </div>
            </nav>
        </header>
    );
};

export default Navbar;
