import { Link, useLocation } from "react-router";

interface NavItem {
  icon: string;
  label: string;
  href: string;
}

const navItems: NavItem[] = [
  { icon: "home", label: "首页", href: "/" },
  { icon: "timeline", label: "时光轴", href: "/timeline" },
  { icon: "person", label: "我的", href: "/profile" },
];

export default function BottomNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 w-full z-50 flex justify-around items-center px-4 py-3 bg-surface shadow-[0_-4px_12px_rgba(152,180,166,0.08)] rounded-t-xl"
      style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}>
      {navItems.map((item) => {
        const isActive = location.pathname === item.href || (item.href === "/timeline" && location.pathname === "/vaccines");
        return (
          <Link
            key={item.href}
            to={item.href}
            className={`flex flex-col items-center justify-center active-scale ${
              isActive
                ? "bg-primary-container text-on-primary-container rounded-full px-4 py-1"
                : "text-text-soft hover:opacity-80"
            }`}
          >
            <span
              className="material-symbols-outlined text-[24px]"
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              {item.icon}
            </span>
            <span className={`font-label-caps text-label-caps ${isActive ? 'mt-0.5' : 'mt-1'}`}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
