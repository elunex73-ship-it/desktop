import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { User2Fill } from "@mingcute/react";
import { sidebarNavItems } from "../data/navigation";
import { useModalStore } from "@/features/library";
import { requestOpenOwnProfile } from "@/shared/utils/openProfile";
import { cn } from "@/shared/lib";

export interface MobileTabBarProps {
  searchOpen: boolean;
  onSearchToggle: () => void;
}

// phone bottom bar: Home, Search, Library, Profile and Settings.
// The desktop sidebar stays hidden under 820px (see globals.css).
export function MobileTabBar({ searchOpen, onSearchToggle }: MobileTabBarProps) {
  const { pathname } = useLocation();
  const settingsOpen = useModalStore((state) => state.settingsOpen);
  const toggleSettings = useModalStore((state) => state.toggleSettings);
  const [pendingHref, setPendingHref] = useState<string | null>(null);

  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  const isRouteActive = (href: string) => {
    if (pendingHref) return href === pendingHref;
    if (href === "/") return pathname === "/" || pathname === "/home";
    return pathname === href || pathname?.startsWith(`${href}/`);
  };

  const itemClass = (active: boolean) =>
    cn(
      "flex h-full flex-1 flex-col items-center justify-center gap-[2px] border-0 bg-transparent p-0 cursor-pointer active:scale-[0.96] transition-[color,transform] duration-150",
      active ? "text-text-primary" : "text-text-tertiary",
    );

  return (
    <nav aria-label="Navigation" className="liner-mobile-tabbar">
      {sidebarNavItems.map((item) => {
        const Icon = item.Icon;
        const label = item.label;
        if (item.id === "search") {
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={searchOpen}
              aria-label={label}
              onClick={onSearchToggle}
              className={itemClass(searchOpen)}
            >
              <Icon size={24} />
              <span className="text-[10px] leading-none font-[500]">
                {label}
              </span>
            </button>
          );
        }
        if (item.id === "settings") {
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={settingsOpen}
              aria-label={label}
              onClick={toggleSettings}
              className={itemClass(settingsOpen)}
            >
              <Icon size={24} />
              <span className="text-[10px] leading-none font-[500]">
                {label}
              </span>
            </button>
          );
        }
        return (
          <Link
            key={item.id}
            to={item.href!}
            aria-current={isRouteActive(item.href!) ? "page" : undefined}
            draggable={false}
            onPointerDown={(event) => {
              if (event.button === 0) setPendingHref(item.href!);
            }}
            className={itemClass(isRouteActive(item.href!))}
          >
            <Icon size={24} />
            <span className="text-[10px] leading-none font-[500]">
              {label}
            </span>
          </Link>
        );
      })}
      <button
        type="button"
        aria-label="Profile"
        onClick={() => requestOpenOwnProfile()}
        className={itemClass(false)}
      >
        <User2Fill size={24} />
        <span className="text-[10px] leading-none font-[500]">Profile</span>
      </button>
    </nav>
  );
}

export default MobileTabBar;
