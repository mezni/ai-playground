import { useState } from "react";

export default function ConfirmButton({ onConfirm }) {
  const [asking, setAsking] = useState(false);
  if (!asking) return <button className="link danger" onClick={() => setAsking(true)}>Delete</button>;
  return (
    <span>
      <button className="link" onClick={() => setAsking(false)}>Cancel</button>
      <button className="solid-danger" onClick={onConfirm}>Confirm delete</button>
    </span>
  );
}
