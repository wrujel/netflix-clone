const ROWS = "ABCDEFGHJKLM";
const SEATS_PER_ROW = 24;

/** A seat for the sign-in ticket: made up, but always the same for one holder. */
const seatFor = (holder: string) => {
  const name = holder.trim().toLowerCase();
  if (!name) return "--";

  let hash = 0;
  for (const character of name)
    hash = (hash * 31 + (character.codePointAt(0) as number)) % 100_003;

  return `${ROWS[hash % ROWS.length]}${(hash % SEATS_PER_ROW) + 1}`;
};

export default seatFor;
