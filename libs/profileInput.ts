import { isAvatar, MAX_NAME, type AvatarName } from "./profiles";

/** What the profile form sent, or null when it can't be saved. */
const profileInput = (
  body: unknown,
): { name: string; avatar: AvatarName } | null => {
  const { name, avatar } = Object(body);
  if (typeof name !== "string" || !isAvatar(avatar)) return null;

  const trimmed = name.trim();
  if (!trimmed || trimmed.length > MAX_NAME) return null;

  return { name: trimmed, avatar };
};

export default profileInput;
