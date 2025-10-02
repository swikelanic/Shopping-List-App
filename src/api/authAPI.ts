// src/api/authAPI.ts
import axios from "axios";
import { User } from "../redux/slices/authSlice";

const API_URL = "http://localhost:5000/users";

export const registerUser = async (user: Omit<User, "id">) => {
  const res = await axios.post(API_URL, user);
  return res.data;
};

export const loginUser = async (email: string, password: string) => {
  const res = await axios.get(`${API_URL}?email=${email}&password=${password}`);
  return res.data[0]; // returns user if exists
};
