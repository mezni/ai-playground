import { useState } from "react";

export const FIELDS = [
  ["name", "Project name (required)", { required: true, maxLength: 200 }],
  ["category", "Project category (required)", { required: true, maxLength: 100, list: "categories" }],
  ["code", "Project code", { maxLength: 50, placeholder: "Generated if left blank" }],
  ["description", "Description", { rows: 3 }],
  ["business_problem", "Business problem", { rows: 3 }],
  ["business_objectives", "Business objectives", { rows: 3 }],
  ["business_domain", "Business domain", { maxLength: 200 }],
  ["business_owner", "Business owner", { maxLength: 200 }],
  ["stakeholders", "Stakeholders", { rows: 2 }],
  ["expected_outcomes", "Expected outcomes", { rows: 3 }],
  ["constraints", "Constraints", { rows: 3 }],
];
export const STEP1 = ["name", "code", "category", "business_domain", "business_owner", "description"];
const CATEGORIES = ["Web application", "Mobile application", "AI / ML", "Data platform", "Integration", "Other"];

export default function ProjectForm({ keys, initial, submitLabel, onSubmit, onCancel }) {
  const [data, setData] = useState(() => Object.fromEntries(keys.map((key) => [key, initial?.[key] ?? ""])));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await onSubmit("code" in data ? { ...data, code: data.code.trim() || null } : data);
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  return (
    <form className="card fields" onSubmit={submit}>
      {FIELDS.filter(([key]) => keys.includes(key)).map(([key, label, props]) => {
        const Field = props.rows ? "textarea" : "input";
        return (
          <label key={key} className={props.rows ? "wide" : ""}>{label}
            <Field {...props} value={data[key]} onChange={(e) => setData({ ...data, [key]: e.target.value })} />
          </label>
        );
      })}
      <datalist id="categories">{CATEGORIES.map((c) => <option key={c} value={c} />)}</datalist>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="wide">
        <button type="submit" disabled={busy}>{submitLabel}</button>
        {onCancel && <button type="button" className="link" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
