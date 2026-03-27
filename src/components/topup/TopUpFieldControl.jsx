export function TopUpFieldControl({ field, value, onChange }) {
    const handleChange = (event) => {
        onChange(field.key, event.target.value);
    };
    return (<label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-700">
        {field.label}
        {field.required ? <span className="text-rose-500"> *</span> : null}
      </span>

      {field.type === "textarea" ? (<textarea value={value} onChange={handleChange} placeholder={field.placeholder} rows={4} className="input-shell min-h-[120px] resize-y"/>) : null}

      {field.type === "select" ? (<select value={value} onChange={handleChange} className="input-shell">
          <option value="">{field.placeholder || `Select ${field.label}`}</option>
          {(field.options || []).map((option) => (<option key={option.value} value={option.value}>
              {option.label}
            </option>))}
        </select>) : null}

      {field.type !== "textarea" && field.type !== "select" ? (<input type={field.type === "number" ? "number" : field.type === "email" ? "email" : "text"} value={value} onChange={handleChange} placeholder={field.placeholder} className="input-shell"/>) : null}

      {field.helperText ? <p className="mt-2 text-xs leading-5 text-slate-500">{field.helperText}</p> : null}
    </label>);
}
