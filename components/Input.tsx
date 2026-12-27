interface InputProps {
  id: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  autoComplete?: string;
}

/** A line on the sign-in ticket: what you type is what the box office prints. */
const Input: React.FC<InputProps> = ({ id, label, ...field }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-semibold">
      {label}
    </label>
    <input
      id={id}
      required
      className="block w-full rounded-none border-b-2 border-ticket-ink/45 bg-transparent py-1 font-print text-lg text-ticket-ink scheme-light outline-none focus:border-ticket-ink focus:bg-black/8"
      {...field}
    />
  </div>
);

export default Input;
