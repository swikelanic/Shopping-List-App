import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { RootState } from "../redux/store";

const SharedListPage: React.FC = () => {
  const { shareId } = useParams<{ shareId: string }>();
  const shoppingLists = useSelector((state: RootState) => state.shopping.shoppingLists);

  const [list, setList] = useState<any>(null);

  useEffect(() => {
    const shared = shoppingLists.find(l => l.shareId === shareId);
    if (shared) setList(shared);
  }, [shareId, shoppingLists]);

  if (!list) return <div>List not found or invalid share link.</div>;

  return (
    <div className="shared-list-container">
      <h2>{list.name}</h2>
      <ul>
        {list.items.map((item: any) => (
          <li key={item.id}>
            {item.name} - {item.quantity} [{item.category}]
            {item.notes && ` - Notes: ${item.notes}`}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default SharedListPage;
