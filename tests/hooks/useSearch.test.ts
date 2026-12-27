import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";

import useSearch from "../../hooks/useSearch";

it("useSearch shares the current query", () => {
  const { result } = renderHook(() => useSearch());
  expect(result.current.query).toBe("");

  act(() => result.current.setQuery("dune"));

  expect(result.current.query).toBe("dune");
});
