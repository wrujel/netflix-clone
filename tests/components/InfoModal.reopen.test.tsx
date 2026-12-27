import { act, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import InfoModal from "../../components/InfoModal";
import useInfoModal from "../../hooks/useInfoModal";
import { makeMovie } from "../helpers/movie";

vi.mock("../../hooks/useMovies", () => ({
  default: () => ({
    movies: [
      makeMovie({ id: "m1", title: "Sintel", row: "Fantasy" }),
      makeMovie({ id: "m2", title: "Charge", row: "Sci-Fi" }),
    ],
  }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("../../components/FavoriteButton", () => ({ default: () => null }));

const Page = () => {
  const { isOpen, closeModal } = useInfoModal();
  return <InfoModal visible={isOpen} onClose={closeModal} />;
};

it("keeps a title open when the previous one reports closing late", async () => {
  render(<Page />);
  act(() => useInfoModal.getState().openModal("m1"));
  const close = screen.getByRole("button", { name: "Close" });

  // Close one and open the next before the browser's close event arrives.
  act(() => close.click());
  act(() => useInfoModal.getState().openModal("m2"));
  await act(() => new Promise((resolve) => setTimeout(resolve, 20)));

  expect(screen.getByRole("dialog", { name: "Charge" })).toHaveAttribute("open");
});
