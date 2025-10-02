// src/components/AddShoppingListForm.tsx
import React, { useState, ChangeEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../redux/store';
import { updateShoppingList, ShoppingList as ShoppingListType, ShoppingItem } from '../redux/slices/shoppingListSlice';

interface AddItemFormProps {
  listId: number; // the ID of the shopping list to add an item to
}

const AddShoppingListForm: React.FC<AddItemFormProps> = ({ listId }) => {
  const dispatch = useDispatch<AppDispatch>();

  const shoppingList = useSelector((state: RootState) =>
    state.shopping.shoppingLists.find(list => list.id === listId)
  ) as ShoppingListType | undefined;

  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [category, setCategory] = useState('');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shoppingList || !name || !category) return;

    const newItem: ShoppingItem = {
      id: Date.now(), // generate a temporary ID
      name,
      quantity,
      category,
      notes,
    };

    // Add new item to the selected list
    const updatedList: ShoppingListType = {
      ...shoppingList,
      items: [...shoppingList.items, newItem],
    };

    dispatch(updateShoppingList(updatedList));

    setName('');
    setQuantity(1);
    setCategory('');
    setNotes('');
  };

  return (
    <form onSubmit={handleSubmit} style={{ marginBottom: '20px' }}>
      <h3>Add New Shopping Item</h3>
      <input
        type="text"
        placeholder="Item name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
      />
      <input
        type="number"
        placeholder="Quantity"
        value={quantity}
        min={1}
        onChange={(e) => setQuantity(Number(e.target.value))}
        required
      />
      <input
        type="text"
        placeholder="Category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        required
      />
      <input
        type="text"
        placeholder="Notes (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />
      <button type="submit">Add Item</button>
    </form>
  );
};

export default AddShoppingListForm;
