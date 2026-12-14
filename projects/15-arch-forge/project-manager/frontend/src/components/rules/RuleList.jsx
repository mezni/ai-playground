import { useEffect, useState } from "react";
import { createRule, deleteRule, listRules, updateRule } from "../../api/rules.js";
import ConfirmButton from "../ConfirmButton.jsx";

export default function RuleList({ projectId, type, prefix }) {
  const [rules, setRules] = useState([]);
  const [text, setText] = useState("");
  const [editing, setEditing] = useState(null); // { id, text }
  const [error, setError] = useState("");
  const load = () => listRules(projectId, type).then(setRules);

  async function run(action) {
    try { setError(""); await action(); await load(); } catch (e) { setError(e.message); }
  }
  useEffect(() => { run(async () => {}); }, []);

  function add(e) {
    e.preventDefault();
    if (text.trim()) run(async () => { await createRule(projectId, { type, text }); setText(""); });
  }

  return (
    <>
      <form className="card add" onSubmit={add}>
        <textarea aria-label="New rule" placeholder="Describe a new rule" value={text} onChange={(e) => setText(e.target.value)} />
        <button type="submit">Add rule</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
      <ul>
        {rules.map((r) => (
          <li key={r.id}>
            <b>{prefix}-{String(r.number).padStart(2, "0")}</b>
            {editing?.id === r.id ? (
              <>
                <textarea className="grow" aria-label="Rule text" value={editing.text}
                  onChange={(e) => setEditing({ id: r.id, text: e.target.value })} />
                <button onClick={() => run(async () => { await updateRule(r.id, editing.text); setEditing(null); })}>Save</button>
                <button className="link" onClick={() => setEditing(null)}>Cancel</button>
              </>
            ) : (
              <>
                <span className="grow">{r.text}</span>
                <button className="link" onClick={() => setEditing({ id: r.id, text: r.text })}>Edit</button>
                <ConfirmButton onConfirm={() => run(() => deleteRule(r.id))} />
              </>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}
