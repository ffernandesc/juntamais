import React from "react";
import '../styles/UserHeadLineRow.css';
import UserDefaultImage from '../assets/icons/user.svg';


const UserHeadLineRow = ({ userImageUrl, userName }) => {
  return (
    <div id="headline-row">
      <img id="user-img" src={userImageUrl || UserDefaultImage} alt="User" />
      <h2>{userName}</h2>
    </div>
  );
};

export default UserHeadLineRow;
