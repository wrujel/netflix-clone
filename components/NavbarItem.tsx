interface NavbarItemProps {
  label: string;
  href: string;
  onSelect: () => void;
}

const NavbarItem: React.FC<NavbarItemProps> = ({ label, href, onSelect }) => (
  <a
    href={href}
    onClick={onSelect}
    className="block whitespace-nowrap rounded-sm text-sm text-neutral-200 transition hover:text-white"
  >
    {label}
  </a>
);

export default NavbarItem;
