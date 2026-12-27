import NavbarItem from "./NavbarItem";

interface MobileMenuProps {
  visible?: boolean;
  links: { label: string; href: string }[];
  onSelect: () => void;
}

const MobileMenu: React.FC<MobileMenuProps> = ({
  visible,
  links,
  onSelect,
}) => {
  if (!visible) return null;

  return (
    <ul className="absolute left-0 top-full mt-3 w-56 animate-fade-in space-y-4 rounded-md bg-surface p-5 shadow-xl">
      {links.map((link) => (
        <li key={link.href}>
          <NavbarItem {...link} onSelect={onSelect} />
        </li>
      ))}
    </ul>
  );
};

export default MobileMenu;
