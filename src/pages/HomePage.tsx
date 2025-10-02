import React, { useState, ChangeEvent, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { RootState, AppDispatch } from "../redux/store";
import {
  fetchShoppingLists,
  updateShoppingList,
  addShoppingList,
  deleteShoppingList,
  ShoppingList as ShoppingListType,
  ShoppingItem,
} from "../redux/slices/shoppingListSlice";
import "./HomePage.css";

const HomePage: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const shoppingLists = useSelector(
    (state: RootState) => state.shopping.shoppingLists
  );

  // States for new list
  const [showListForm, setShowListForm] = useState(false);
  const [newListName, setNewListName] = useState("");

  // States for items per list
  const [itemForms, setItemForms] = useState<{ [listId: number]: boolean }>({});
  const [editingItem, setEditingItem] = useState<{
    [listId: number]: ShoppingItem | null;
  }>({});
  const [itemFields, setItemFields] = useState<{
    [listId: number]: Partial<ShoppingItem>;
  }>({});

  // Search & sort per list
  const [searchFields, setSearchFields] = useState<{ [listId: number]: string }>(
    {}
  );
  const [sortFields, setSortFields] = useState<{
    [listId: number]: "name" | "category";
  }>({});

  useEffect(() => {
    dispatch(fetchShoppingLists());
  }, [dispatch]);

  // --- Item Handlers ---
  const handleImageChange = (listId: number, e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () =>
        setItemFields((prev) => ({
          ...prev,
          [listId]: { ...prev[listId], image: reader.result as string },
        }));
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitItem = async (list: ShoppingListType) => {
    const fields = itemFields[list.id] || {};
    if (!fields.name || !fields.category)
      return alert("Name and category are required!");

    const updatedItems = editingItem[list.id]
      ? list.items.map((item) =>
          item.id === editingItem[list.id]!.id ? { ...item, ...fields } : item
        )
      : [
          ...list.items,
          {
            id: Date.now(),
            name: fields.name!,
            quantity: fields.quantity || 1,
            category: fields.category!,
            notes: fields.notes,
            image: fields.image,
          },
        ];

    await dispatch(updateShoppingList({ ...list, items: updatedItems }));
    await dispatch(fetchShoppingLists());

    setItemForms((prev) => ({ ...prev, [list.id]: false }));
    setEditingItem((prev) => ({ ...prev, [list.id]: null }));
    setItemFields((prev) => ({ ...prev, [list.id]: {} }));
  };

  const handleEditItem = (list: ShoppingListType, item: ShoppingItem) => {
    setItemForms((prev) => ({ ...prev, [list.id]: true }));
    setEditingItem((prev) => ({ ...prev, [list.id]: item }));
    setItemFields((prev) => ({ ...prev, [list.id]: { ...item } }));
  };

  const handleDeleteItem = async (list: ShoppingListType, itemId: number) => {
    const updatedItems = list.items.filter((i) => i.id !== itemId);
    await dispatch(updateShoppingList({ ...list, items: updatedItems }));
    await dispatch(fetchShoppingLists());
  };

  // --- List Handlers ---
  const handleDeleteList = async (listId: number) => {
    if (window.confirm("Are you sure you want to delete this shopping list?")) {
      await dispatch(deleteShoppingList(listId));
      await dispatch(fetchShoppingLists());
    }
  };

  const handleSubmitList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;

    // ✅ slice generates id + shareId, so don’t include them here
    await dispatch(addShoppingList({ name: newListName.trim(), items: [] }));
    await dispatch(fetchShoppingLists());

    setNewListName("");
    setShowListForm(false);
  };

  // --- Share Function with fallback ---
  const handleShareList = (shareId?: string) => {
    if (!shareId) {
      alert("This list cannot be shared because it has no shareId.");
      return;
    }

    const shareURL = `${window.location.origin}/shared/${shareId}`;

    // Try Clipboard API
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(shareURL)
        .then(() => {
          alert("✅ Share URL copied to clipboard!\n" + shareURL);
        })
        .catch(() => {
          fallbackCopyToClipboard(shareURL);
        });
    } else {
      fallbackCopyToClipboard(shareURL);
    }
  };

  // Fallback for older browsers
  const fallbackCopyToClipboard = (text: string) => {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand("copy");
      alert("✅ Share URL copied (fallback)!\n" + text);
    } catch (err) {
      alert("❌ Failed to copy the link. Here it is:\n" + text);
    }
    document.body.removeChild(textArea);
  };

  return (
    <div className="home-container">
      <h1>Shopping List App</h1>

      <div className="home-actions">
        <button onClick={() => navigate("/profile")}>Go to Profile</button>
        <button onClick={() => setShowListForm((prev) => !prev)}>
          {showListForm ? "Cancel New List" : "Add New Shopping List"}
        </button>
      </div>

      {showListForm && (
        <form onSubmit={handleSubmitList} className="add-list-form">
          <input
            type="text"
            placeholder="New list name"
            value={newListName}
            onChange={(e) => setNewListName(e.target.value)}
            required
          />
          <button type="submit">Create List</button>
        </form>
      )}

      <div className="shopping-lists-container">
        {shoppingLists.map((list) => {
          const search = searchFields[list.id] || "";
          const sortField = sortFields[list.id] || "name";

          const filteredItems = list.items
            .filter((item) =>
              item.name.toLowerCase().includes(search.toLowerCase())
            )
            .sort((a, b) => a[sortField].localeCompare(b[sortField]));

          const isFormVisible = itemForms[list.id] || false;
          const editing = editingItem[list.id] || null;
          const fields = itemFields[list.id] || {};

          return (
            <div key={list.id} className="shopping-list-card">
              <div className="shopping-list-header">
                <h2>{list.name}</h2>
                <div className="header-buttons">
                  <button onClick={() => handleShareList(list.shareId)}>
                    Share List
                  </button>
                  <button
                    className="delete-list-btn"
                    onClick={() => handleDeleteList(list.id)}
                  >
                    Delete List
                  </button>
                </div>
              </div>

              <button
                className="add-item-btn"
                onClick={() =>
                  setItemForms((prev) => ({
                    ...prev,
                    [list.id]: !isFormVisible,
                  }))
                }
              >
                {isFormVisible ? "Hide Item Form" : "Add / Edit Item"}
              </button>

              {isFormVisible && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmitItem(list);
                  }}
                  className="add-item-form"
                >
                  <input
                    type="text"
                    placeholder="Item name"
                    value={fields.name || ""}
                    onChange={(e) =>
                      setItemFields((prev) => ({
                        ...prev,
                        [list.id]: { ...prev[list.id], name: e.target.value },
                      }))
                    }
                    required
                  />
                  <input
                    type="number"
                    placeholder="Quantity"
                    min={1}
                    value={fields.quantity || 1}
                    onChange={(e) =>
                      setItemFields((prev) => ({
                        ...prev,
                        [list.id]: {
                          ...prev[list.id],
                          quantity: Number(e.target.value),
                        },
                      }))
                    }
                    required
                  />
                  <input
                    type="text"
                    placeholder="Category"
                    value={fields.category || ""}
                    onChange={(e) =>
                      setItemFields((prev) => ({
                        ...prev,
                        [list.id]: {
                          ...prev[list.id],
                          category: e.target.value,
                        },
                      }))
                    }
                    required
                  />
                  <input
                    type="text"
                    placeholder="Notes"
                    value={fields.notes || ""}
                    onChange={(e) =>
                      setItemFields((prev) => ({
                        ...prev,
                        [list.id]: {
                          ...prev[list.id],
                          notes: e.target.value,
                        },
                      }))
                    }
                  />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageChange(list.id, e)}
                  />
                  <div className="item-form-buttons">
                    <button type="submit">
                      {editing ? "Update" : "Add"} Item
                    </button>
                    {editing && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingItem((prev) => ({
                            ...prev,
                            [list.id]: null,
                          }));
                          setItemForms((prev) => ({
                            ...prev,
                            [list.id]: false,
                          }));
                          setItemFields((prev) => ({
                            ...prev,
                            [list.id]: {},
                          }));
                        }}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </form>
              )}

              <div className="search-sort-container">
                <input
                  type="text"
                  placeholder="Search items..."
                  value={searchFields[list.id] || ""}
                  onChange={(e) =>
                    setSearchFields((prev) => ({
                      ...prev,
                      [list.id]: e.target.value,
                    }))
                  }
                />
                <select
                  value={sortFields[list.id] || "name"}
                  onChange={(e) =>
                    setSortFields((prev) => ({
                      ...prev,
                      [list.id]: e.target.value as "name" | "category",
                    }))
                  }
                >
                  <option value="name">Sort by Name</option>
                  <option value="category">Sort by Category</option>
                </select>
              </div>

              <ul>
                {filteredItems.map((item) => (
                  <li key={item.id} className="shopping-item">
                    <div className="item-info">
                      {item.image && (
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{
                            width: 50,
                            height: 50,
                            objectFit: "cover",
                            marginRight: 10,
                          }}
                        />
                      )}
                      <strong>{item.name}</strong> - {item.quantity} [
                      {item.category}]
                      {item.notes && ` - Notes: ${item.notes}`}
                    </div>
                    <div className="item-buttons">
                      <button onClick={() => handleEditItem(list, item)}>
                        Edit
                      </button>
                      <button onClick={() => handleDeleteItem(list, item.id)}>
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default HomePage;
