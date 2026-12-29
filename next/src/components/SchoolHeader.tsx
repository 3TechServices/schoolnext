"use client";

import Link from "next/link";
import type { DrupalMenuItem } from "next-drupal";
import { useState } from "react";
import type { SchoolConfig } from "@/lib/school";

const DEFAULT_NAV_ITEMS: Array<{ id: string; title: string; url: string; items?: DrupalMenuItem[] }> = [
  { id: "our-school", title: "Our School", url: "/#news" },
  { id: "enroll", title: "Enroll", url: "/#news" },
  { id: "student-life", title: "Student Life", url: "/#news" },
  { id: "services", title: "Services", url: "/#news" },
  { id: "athletics", title: "Athletics", url: "/#news" },
];

export function SchoolHeader({
  school,
  subdomain,
  drupalBaseUrl,
  menuItems,
}: {
  school: SchoolConfig | null;
  subdomain: string;
  drupalBaseUrl: string;
  menuItems?: DrupalMenuItem[];
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openSubmenuId, setOpenSubmenuId] = useState<string | null>(null);
  const schoolName =
    school?.name ?? `Unknown School (${subdomain.toUpperCase()})`;
  const navItems =
    menuItems && menuItems.length > 0 ? menuItems : DEFAULT_NAV_ITEMS;

  return (
    <header
      className="usa-header usa-header--extended school-header"
      id="header"
      role="banner"
    >
      <div className="usa-navbar school-header__navbar">
        <div className="usa-logo site-logo school-header__branding" id="logo">
          {school?.logoUrl && (
            <Link
              href="/"
              className="school-header__logo-link"
              title={schoolName}
              aria-label={schoolName}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={school.logoUrl}
                alt={`${schoolName} logo`}
                className="school-header__logo-img"
              />
            </Link>
          )}
          <div className="school-header__name-slogan">
            <em className="usa-logo__text school-header__title">
              <Link href="/">{schoolName}</Link>
            </em>
            {school?.tagline && (
              <span className="school-header__tagline">{school.tagline}</span>
            )}
          </div>
        </div>

        <button
          type="button"
          className="usa-menu-btn"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          Menu
        </button>
      </div>

      <nav
        aria-label="Primary navigation"
        className={`usa-nav school-header__nav ${menuOpen ? "is-visible" : ""}`}
      >
        <div className="usa-nav__inner">
          <button
            type="button"
            className="usa-nav__close"
            onClick={() => setMenuOpen(false)}
          >
            ✕
          </button>

          <ul className="usa-nav__primary usa-accordion">
            {navItems.map((item) => {
              const children = (item.items ?? []).filter(
                (child) => child.enabled !== false
              );
              const hasChildren = children.length > 0;
              const isExpanded = openSubmenuId === item.id;
              const href = item.url || "#";
              const isExternal =
                href.startsWith("http://") || href.startsWith("https://");

              if (hasChildren) {
                const submenuId = `nav-submenu-${item.id}`;
                return (
                  <li key={item.id} className="usa-nav__primary-item">
                    <button
                      type="button"
                      className="usa-accordion__button usa-nav__link"
                      aria-expanded={isExpanded}
                      aria-controls={submenuId}
                      onClick={() =>
                        setOpenSubmenuId((prev) =>
                          prev === item.id ? null : item.id
                        )
                      }
                    >
                      <span>{item.title}</span>
                    </button>
                    <ul
                      id={submenuId}
                      className="usa-nav__submenu"
                      hidden={!isExpanded}
                    >
                      {children.map((child) => {
                        const childHref = child.url || "#";
                        const childExternal =
                          childHref.startsWith("http://") ||
                          childHref.startsWith("https://");
                        return (
                          <li key={child.id} className="usa-nav__submenu-item">
                            {childExternal ? (
                              <a
                                href={childHref}
                                onClick={() => {
                                  setOpenSubmenuId(null);
                                  setMenuOpen(false);
                                }}
                              >
                                {child.title}
                              </a>
                            ) : (
                              <Link
                                href={childHref}
                                onClick={() => {
                                  setOpenSubmenuId(null);
                                  setMenuOpen(false);
                                }}
                              >
                                {child.title}
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                );
              }

              return (
                <li key={item.id} className="usa-nav__primary-item">
                  {isExternal ? (
                    <a
                      href={href}
                      className="usa-nav-link"
                      onClick={() => setMenuOpen(false)}
                    >
                      <span>{item.title}</span>
                    </a>
                  ) : (
                    <Link
                      href={href}
                      className="usa-nav-link"
                      onClick={() => setMenuOpen(false)}
                    >
                      <span>{item.title}</span>
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="usa-nav__secondary school-header__secondary">
            <ul className="usa-nav__secondary-links">
              {school?.headerLinks && school.headerLinks.length > 0 ? (
                school.headerLinks.map((link, idx) => (
                  <li key={`${link.title}-${idx}`} className="usa-nav__secondary-item">
                    {link.external ? (
                      <a href={link.url}>{link.title}</a>
                    ) : link.url === "/user/login" ? (
                      <a href={`${drupalBaseUrl}/user/login`}>{link.title}</a>
                    ) : (
                      <Link href={link.url}>{link.title}</Link>
                    )}
                  </li>
                ))
              ) : (
                <>
                  <li className="usa-nav__secondary-item">
                    <Link href="/#resources">Parent Resources</Link>
                  </li>
                  <li className="usa-nav__secondary-item">
                    <a href={`${drupalBaseUrl}/user/login`}>Staff Login</a>
                  </li>
                </>
              )}
            </ul>

            <section aria-label="Search component">
              <form
                className="usa-search usa-search--small"
                role="search"
                action="/search"
                method="GET"
              >
                <label className="usa-sr-only" htmlFor="search-field-small">
                  Search
                </label>
                <input
                  className="usa-input"
                  id="search-field-small"
                  type="search"
                  name="q"
                  placeholder="Search this school..."
                />
                <button
                  className="usa-button school-btn-primary"
                  type="submit"
                  aria-label="Search"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </button>
              </form>
            </section>
          </div>
        </div>
      </nav>
    </header>
  );
}
