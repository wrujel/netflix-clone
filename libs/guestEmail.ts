/** The one account that everybody with a guest pass shares. */
const guestEmail = () => process.env.GUEST_EMAIL || "guest@example.com";

export default guestEmail;
