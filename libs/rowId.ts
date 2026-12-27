/** The anchor a home page row is reached by, e.g. "Sci-Fi" -> "sci-fi". */
const rowId = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default rowId;
