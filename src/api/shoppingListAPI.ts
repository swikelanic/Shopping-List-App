import axios from "axios";
import { ShoppingItem } from "../redux/slices/shoppingListSlice";

const API_URL = "http://localhost:5000/shoppingLists";

export const fetchLists = () => axios.get(API_URL);
export const addList = (item: ShoppingItem) => axios.post(API_URL, item);
export const updateList = (item: ShoppingItem) => axios.put(`${API_URL}/${item.id}`, item);
export const deleteList = (id: number) => axios.delete(`${API_URL}/${id}`);
