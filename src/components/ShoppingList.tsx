// src/components/ShoppingList.tsx
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "../redux/store";
import { ShoppingList as ShoppingListType, ShoppingItem, updateShoppingList } from "../redux/slices/shoppingListSlice";
import UpdateShoppingListForm from "./UpdateShoppingListForm";
import AddShoppingListForm from "./AddShoppingListForm";

interface ShoppingListProps {
  listId: number; // ID of the shopping list
}

const ShoppingList: React.FC<ShoppingListProps> = ({ listId }) => {
  const dispatch = useDispatch<AppDispatch>();
  const shoppingList = useSelector((state: RootState) =>
    state.shopping.shoppingLists.find(list => list.id === listId)
  ) as ShoppingListType | undefined;

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortField, setSortField] = useState<"name" | "category">("name");
  const [editingItem, setEditingItem] = useState<ShoppingItem | null>(null);

  if (!shoppingList) return <p>Shopping list not found.</p>;

  const handleDelete = (itemId: number) => {
    const updatedList: ShoppingListType = {
      ...shoppingList,
      items: shoppingList.items.filter(item => item.id !== itemId),
    };
    dispatch(updateShoppingList(updatedList));
  };

  const filteredItems = shoppingList.items
    .filter(item => item.name.toLowerCase().includes(search.toLowerCase()))
    .filter(item => categoryFilter === "" || item.category === categoryFilter)
    .sort((a, b) => a[sortField].localeCompare(b[sortField]));

  const categories = Array.from(new Set(shoppingList.items.map(item => item.category))).filter(Boolean) as string[];

  return (
    <div>
      <h3>{shoppingList.name}</h3>

      <AddShoppingListForm listId={listId} />

      <input
        type="text"
        placeholder="Search by name..."
        value={search}
        onChange={e => setSearch(e.target.value)}
      />

      <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
        <option value="">All Categories</option>
        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
      </select>

      <select value={sortField} onChange={e => setSortField(e.target.value as "name" | "category")}>
        <option value="name">Sort by Name</option>
        <option value="category">Sort by Category</option>
      </select>

      <ul>
        {filteredItems.map(item => (
          <li key={item.id}>
            <strong>{item.name}</strong> - {item.quantity} [{item.category}]
            {item.notes && ` - Notes: ${item.notes}`}
            <button onClick={() => setEditingItem(item)}>Edit</button>
            <button onClick={() => handleDelete(item.id)}>Delete</button>
          </li>
        ))}
      </ul>

      {editingItem && (
        <UpdateShoppingListForm
          listId={listId}
          item={editingItem}
          onClose={() => setEditingItem(null)}
        />
      )}
    </div>
  );
};

export default ShoppingList;
