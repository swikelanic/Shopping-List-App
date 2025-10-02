// src/components/UpdateShoppingListForm.tsx
import React, { useState, ChangeEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../redux/store';
import { ShoppingList as ShoppingListType, ShoppingItem, updateShoppingList } from '../redux/slices/shoppingListSlice';

interface UpdateFormProps {
  listId: number; // ID of the shopping list containing the item
  item: ShoppingItem;
  onClose: () => void;
}

const UpdateShoppingListForm: React.FC<UpdateFormProps> = ({ listId, item, onClose }) => {
  const dispatch = useDispatch<AppDispatch>();
  const shoppingList = useSelector((state: RootState) =>
    state.shopping.shoppingLists.find(list => list.id === listId)
  ) as ShoppingListType | undefined;

  const [name, setName] = useState(item.name);
  const [quantity, setQuantity] = useState(item.quantity);
  const [category, setCategory] = useState(item.category);
  const [notes, setNotes] = useState(item.notes || '');
  const [image, setImage] = useState<string | undefined>(item.image);

  if (!shoppingList) return <p>Shopping list not found.</p>;

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const updatedItems = shoppingList.items.map(i =>
      i.id === item.id ? { ...i, name, quantity, category, notes, image } : i
    );

    // Replace the shopping list with a new array reference for React to detect changes
    dispatch(updateShoppingList({ ...shoppingList, items: updatedItems }));
    onClose();
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{ border: '1px solid gray', padding: '10px', margin: '10px 0' }}
    >
      <h3>Edit Item</h3>
      <input
        type="text"
        value={name}
        onChange={e => setName(e.target.value)}
        required
      />
      <input
        type="number"
        value={quantity}
        onChange={e => setQuantity(Number(e.target.value))}
        min={1}
        required
      />
      <input
        type="text"
        value={category}
        onChange={e => setCategory(e.target.value)}
        required
      />
      <input
        type="text"
        value={notes}
        onChange={e => setNotes(e.target.value)}
        placeholder="Notes (optional)"
      />
      <input type="file" accept="image/*" onChange={handleImageChange} />
      {image && <img src={image} alt="Preview" style={{ width: 50, height: 50, objectFit: 'cover', margin: '5px 0' }} />}
      <div style={{ marginTop: 5 }}>
        <button type="submit">Save</button>
        <button type="button" onClick={onClose} style={{ marginLeft: 5 }}>Cancel</button>
      </div>
    </form>
  );
};

export default UpdateShoppingListForm;
