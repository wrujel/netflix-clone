import NavbarItem from "./NavbarItem";

export interface NavLink {
  label: string;
  href: string;
  /** Shown in the bar itself on wide screens, so the menu leaves it out there. */
  inBar?: boolean;
}

interface BrowseMenuProps {
  visible: boolean;
  links: NavLink[];
  onSelect: () => void;
}

const BrowseMenu: React.FC<BrowseMenuProps> = ({
  visible,
  links,
  onSelect,
}) => {
  if (!visible) return null;

  return (
    <ul className="absolute left-gutter top-full mt-3 w-72 animate-fade-in sm:left-0 sm:w-80 columns-2 gap-x-6 rounded-md bg-surface px-5 py-3 shadow-xl">
      {links.map(({ label, href, inBar }) => (
        <li
          key={href}
          className={`break-inside-avoid py-2 ${inBar ? "lg:hidden" : ""}`}
        >
          <NavbarItem label={label} href={href} onSelect={onSelect} />
        </li>
      ))}
    </ul>
  );
};

export default BrowseMenu;
