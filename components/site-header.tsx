"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Github, Menu, X } from "lucide-react";

export type NavChildItem = {
  href: string;
  label: string;
};

export type NavItem = {
  href: string;
  label: string;
  children?: NavChildItem[];
};

const DEFAULT_PROJECT_CHILDREN: NavChildItem[] = [
  { href: "/projects/teardowns", label: "Hardware Teardowns" },
  { href: "/projects/sensors", label: "Sensors" },
  { href: "/projects", label: "All Projects" },
];

export function SiteHeader({
  name,
  githubUrl,
  navItems,
  showContact = true,
}: {
  name: string;
  githubUrl: string | null;
  navItems: NavItem[];
  showContact?: boolean;
}) {
  const pathname = usePathname();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileProjectsOpen, setMobileProjectsOpen] = useState(true);
  const headerRef = useRef<HTMLElement | null>(null);

  const resolvedNavItems = useMemo<NavItem[]>(() => {
    const hasProjects = navItems.some((item) => item.href === "/projects");
    const mapped = navItems.map((item) =>
      item.href === "/projects"
        ? { ...item, children: item.children ?? DEFAULT_PROJECT_CHILDREN }
        : item
    );

    if (hasProjects) return mapped;

    return [
      {
        href: "/projects",
        label: "Projects",
        children: DEFAULT_PROJECT_CHILDREN,
      },
      ...mapped,
    ];
  }, [navItems]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const isNavItemActive = (item: NavItem) => {
    if (item.href === "/projects") {
      return pathname === "/projects" || pathname.startsWith("/projects/");
    }
    return pathname === item.href;
  };

  return (
    <header className="site-header" ref={headerRef}>
      <div className="shell header-inner">
        <Link
          href="/"
          className="wordmark"
          aria-label={`${name} home`}
          onClick={() => {
            setOpenDropdown(null);
            setMobileMenuOpen(false);
          }}
        >
          <span className="wordmark-mark">O<span>.</span></span>
          <span>{name}<small>ENGINEERING LOG</small></span>
        </Link>

        <nav className="main-nav" aria-label="Main navigation">
          {resolvedNavItems.map((item) => {
            const hasChildren = Boolean(item.children?.length);
            const isOpen = openDropdown === item.href;
            const isActive = isNavItemActive(item);

            if (!hasChildren) {
              return (
                <Link
                  href={item.href}
                  key={item.href}
                  className={isActive ? "is-active" : undefined}
                  onClick={() => setOpenDropdown(null)}
                >
                  {item.label}
                </Link>
              );
            }

            return (
              <div
                key={item.href}
                className={`nav-dropdown${isOpen ? " is-open" : ""}`}
                onMouseEnter={() => setOpenDropdown(item.href)}
                onMouseLeave={() => setOpenDropdown(null)}
              >
                <button
                  type="button"
                  className={`nav-dropdown-trigger${isActive ? " is-active" : ""}`}
                  aria-expanded={isOpen}
                  aria-haspopup="menu"
                  onClick={() =>
                    setOpenDropdown((current) =>
                      current === item.href ? null : item.href
                    )
                  }
                >
                  <span>{item.label}</span>
                  <ChevronDown size={12} strokeWidth={2.2} className="nav-dropdown-chevron" />
                </button>

                <div className="nav-dropdown-menu" role="menu">
                  {item.children?.map((child) => {
                    const childActive = pathname === child.href;
                    return (
                      <Link
                        key={child.href}
                        href={child.href}
                        role="menuitem"
                        className={`nav-dropdown-item${childActive ? " is-active" : ""}`}
                        onClick={() => setOpenDropdown(null)}
                      >
                        <span>{child.label}</span>
                        <ArrowUpRight size={13} strokeWidth={2} />
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="header-actions">
          {githubUrl ? (
            <a className="icon-link" href={githubUrl} target="_blank" rel="noreferrer" aria-label="GitHub">
              <Github size={17} strokeWidth={1.8} />
            </a>
          ) : null}
          {showContact ? (
            <Link className="header-contact" href="/#contact">
              Let&apos;s connect <ArrowUpRight size={14} />
            </Link>
          ) : null}
          <button
            type="button"
            className="mobile-menu-toggle"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X size={18} strokeWidth={2} /> : <Menu size={18} strokeWidth={2} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen ? (
        <nav
          id="mobile-navigation-drawer"
          className="mobile-nav"
          aria-label="Mobile navigation"
        >
          <div className="shell mobile-nav-inner">
            {resolvedNavItems.map((item) => {
              const hasChildren = Boolean(item.children?.length);
              const isActive = isNavItemActive(item);

              if (!hasChildren) {
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`mobile-nav-link${isActive ? " is-active" : ""}`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                );
              }

              return (
                <div key={item.href} className="mobile-nav-group">
                  <button
                    type="button"
                    className={`mobile-nav-trigger${isActive ? " is-active" : ""}`}
                    aria-expanded={mobileProjectsOpen}
                    onClick={() => setMobileProjectsOpen((open) => !open)}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      size={14}
                      strokeWidth={2.1}
                      className={`nav-dropdown-chevron${mobileProjectsOpen ? " is-rotated" : ""}`}
                    />
                  </button>
                  {mobileProjectsOpen ? (
                    <div className="mobile-nav-children">
                      {item.children?.map((child) => {
                        const childActive = pathname === child.href;
                        return (
                          <Link
                            key={child.href}
                            href={child.href}
                            className={`mobile-nav-sublink${childActive ? " is-active" : ""}`}
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            <span>{child.label}</span>
                            <ArrowUpRight size={13} strokeWidth={2} />
                          </Link>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
