import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState, AppDispatch } from "../redux/store";
import { updateUser } from "../redux/slices/authSlice";
import "./ProfilePage.css";

const ProfilePage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.auth.user);

  const [name, setName] = useState(user?.name || "");
  const [surname, setSurname] = useState(user?.surname || "");
  const [email, setEmail] = useState(user?.email || "");
  const [cell, setCell] = useState(user?.cell || "");

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (user) {
      dispatch(updateUser({ ...user, name, surname, email, cell }));
      alert("Profile updated successfully!");
    }
  };

  return (
    <div className="profile-container">
      <h1>Your Profile</h1>
      <form className="profile-form" onSubmit={handleUpdate}>
        <label>
          Name:
          <input type="text" value={name} onChange={e => setName(e.target.value)} required />
        </label>
        <label>
          Surname:
          <input type="text" value={surname} onChange={e => setSurname(e.target.value)} required />
        </label>
        <label>
          Email:
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        </label>
        <label>
          Cell Number:
          <input type="text" value={cell} onChange={e => setCell(e.target.value)} required />
        </label>
        <button type="submit">Update Profile</button>
      </form>
    </div>
  );
};

export default ProfilePage;
