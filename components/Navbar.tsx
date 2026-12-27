import { useEffect, useState } from "react";
import { AiOutlineClose } from "react-icons/ai";
import { BsChevronDown, BsSearch } from "react-icons/bs";
import useMovies from "../hooks/useMovies";
import useSearch from "../hooks/useSearch";
import rowId from "../libs/rowId";
import AccountMenu from "./AccountMenu";
import Avatar from "./Avatar";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";
import NavbarItem from "./NavbarItem";

const TOP_OFFSET = 66;

const Navbar = () => {
  const { rows } = useMovies();
  const { query, setQuery } = useSearch();
  const [openMenu, setOpenMenu] = useState<"browse" | "account" | null>(null);
  const [searching, setSearching] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY >= TOP_OFFSET);

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const links = [
    { label: "Home", href: "#top" },
    { label: "My List", href: "#my-list" },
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
          {links.map((link) => (
            <NavbarItem key={link.href} {...link} onSelect={followLink} />
          ))}
        </div>

        <div className={`relative lg:hidden ${besideSearch}`}>
          <button
            type="button"
            aria-expanded={openMenu === "browse"}
            onClick={() => toggleMenu("browse")}
            className="flex items-center gap-2 rounded-sm text-sm"
          >
            Browse
            <BsChevronDown
              className={`transition ${openMenu === "browse" ? "rotate-180" : ""}`}
            />
          </button>
          <MobileMenu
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
                <Avatar />
              </span>
              <BsChevronDown
                className={`transition ${openMenu === "account" ? "rotate-180" : ""}`}
              />
            </button>
            <AccountMenu visible={openMenu === "account"} />
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
