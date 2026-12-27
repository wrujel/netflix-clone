import { useEffect, useRef, useState } from "react";
import { AiOutlineClose } from "react-icons/ai";
import { BsChevronDown, BsSearch } from "react-icons/bs";
import useCurrentUser from "../hooks/useCurrentUser";
import useMovies from "../hooks/useMovies";
import useSearch from "../hooks/useSearch";
import rowId from "../libs/rowId";
import AccountMenu from "./AccountMenu";
import Avatar from "./Avatar";
import BrowseMenu, { type NavLink } from "./BrowseMenu";
import Logo from "./Logo";
import NavbarItem from "./NavbarItem";

const TOP_OFFSET = 66;

const Navbar = () => {
  const { rows } = useMovies();
  const { data: viewer } = useCurrentUser();
  const { query, setQuery } = useSearch();
  const [openMenu, setOpenMenu] = useState<"browse" | "account" | null>(null);
  const [searching, setSearching] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY >= TOP_OFFSET);

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!openMenu) return;

    const closeFromOutside = (event: PointerEvent) => {
      if (!nav.current!.contains(event.target as Node)) setOpenMenu(null);
    };

    document.addEventListener("pointerdown", closeFromOutside);

    return () => document.removeEventListener("pointerdown", closeFromOutside);
  }, [openMenu]);

  const links: NavLink[] = [
    { label: "Home", href: "#top", inBar: true },
    { label: "My List", href: "#my-list", inBar: true },
    ...rows.map(({ title }) => ({ label: title, href: `#${rowId(title)}` })),
  ];

  const toggleMenu = (menu: "browse" | "account") =>
    setOpenMenu((current) => (current === menu ? null : menu));

  const closeSearch = () => {
    setSearching(false);
    setQuery("");
  };

  // The rows are only on the page while no search is showing.
  const followLink = () => {
    setOpenMenu(null);
    closeSearch();
  };

  // On a phone the open search field takes over the bar.
  const besideSearch = searching ? "max-sm:hidden" : "";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled || query
          ? "bg-screen"
          : "bg-linear-to-b from-black/80 to-transparent"
      }`}
    >
      <nav
        ref={nav}
        aria-label="Main"
        className="flex h-16 items-center gap-5 px-gutter lg:gap-8"
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpenMenu(null);
        }}
      >
        <a
          href="#top"
          onClick={followLink}
          className={`shrink-0 rounded-sm ${besideSearch}`}
        >
          <Logo className="h-5 w-auto lg:h-7" />
        </a>

        <div className="hidden items-center gap-6 lg:flex">
          {links
            .filter(({ inBar }) => inBar)
            .map(({ label, href }) => (
              <NavbarItem
                key={href}
                label={label}
                href={href}
                onSelect={followLink}
              />
            ))}
        </div>

        <div className={`sm:relative ${besideSearch}`}>
          <button
            type="button"
            aria-expanded={openMenu === "browse"}
            onClick={() => toggleMenu("browse")}
            className="flex items-center gap-2 rounded-sm text-sm text-neutral-200 transition hover:text-white"
          >
            Browse
            <BsChevronDown
              className={`transition ${openMenu === "browse" ? "rotate-180" : ""}`}
            />
          </button>
          <BrowseMenu
            visible={openMenu === "browse"}
            links={links}
            onSelect={followLink}
          />
        </div>

        <div className={`ml-auto flex min-w-0 items-center gap-4 ${
            searching ? "max-sm:flex-1" : ""
          }`}>
          {searching ? (
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-md bg-black/80 pl-3 ring-1 ring-white/50 focus-within:ring-white">
              <BsSearch className="shrink-0" />
              <input
                type="search"
                autoFocus
                aria-label="Search titles"
                placeholder="Search titles"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") closeSearch();
                }}
                className="w-full min-w-0 bg-transparent py-2 text-base outline-none placeholder:text-smoke sm:w-52 [&::-webkit-search-cancel-button]:hidden"
              />
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="grid size-9 shrink-0 place-items-center rounded-md"
              >
                <AiOutlineClose />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSearching(true)}
              aria-label="Search titles"
              className="grid size-9 place-items-center rounded-md"
            >
              <BsSearch size={18} />
            </button>
          )}

          <div className="relative shrink-0">
            <button
              type="button"
              aria-label="Account"
              aria-expanded={openMenu === "account"}
              onClick={() => toggleMenu("account")}
              className="flex items-center gap-2 rounded-md"
            >
              <span className="block size-8 overflow-hidden rounded-md">
                <Avatar name={viewer?.profile.avatar} />
              </span>
              <BsChevronDown
                className={`transition ${openMenu === "account" ? "rotate-180" : ""}`}
              />
            </button>
            <AccountMenu
              visible={openMenu === "account"}
              onSwitch={() => setOpenMenu(null)}
            />
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
