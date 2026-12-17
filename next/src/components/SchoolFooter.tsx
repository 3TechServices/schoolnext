import Link from "next/link";
import type { SchoolConfig } from "@/lib/school";

const FOOTER_LINKS = [
  { label: "Our School", href: "/#news" },
  { label: "Enroll", href: "/#news" },
  { label: "Student Life", href: "/#news" },
  { label: "Services", href: "/#news" },
  { label: "Athletics", href: "/#news" },
];

const IDENTIFIER_LINKS = [
  { label: "About BIE", href: "https://www.bie.edu/landing-page/about-us" },
  { label: "Accessibility support", href: "https://www.doi.gov/accessibility" },
  { label: "FOIA requests", href: "https://www.doi.gov/foia" },
  { label: "No FEAR Act data", href: "https://www.doi.gov/pmb/eeo/no-fear-act" },
  { label: "Office of the Inspector General", href: "https://www.doioig.gov" },
  { label: "Performance reports", href: "https://www.doi.gov/performance" },
  { label: "Privacy policy", href: "https://www.doi.gov/privacy" },
];

export function SchoolFooter({
  school,
  subdomain,
  drupalBaseUrl,
}: {
  school: SchoolConfig | null;
  subdomain: string;
  drupalBaseUrl: string;
}) {
  const showFederalBranding = school?.schoolType !== "tcs";
  const schoolName = school?.name ?? `BIE School (${subdomain.toUpperCase()})`;
  const cityStateZip = [
    school?.city,
    [school?.state, school?.zip].filter(Boolean).join(" "),
  ]
    .filter(Boolean)
    .join(", ");

  const socialLinks = [
    { name: "Facebook", href: school?.facebook, icon: "facebook.svg", cls: "usa-social-link--facebook" },
    { name: "Instagram", href: school?.instagram, icon: "instagram.svg", cls: "usa-social-link--instagram" },
    { name: "LinkedIn", href: school?.linkedin, icon: "linkedin.svg", cls: "usa-social-link--linkedin" },
    { name: "Twitter / X", href: school?.twitter, icon: "x.svg", cls: "usa-social-link--twitter" },
    { name: "YouTube", href: school?.youtube, icon: "youtube.svg", cls: "usa-social-link--youtube" },
  ].filter((item) => Boolean(item.href));

  return (
    <>
      <footer className="usa-footer school-footer">
        <div className="grid-container usa-footer__return-to-top">
          <a href="#">Return to top</a>
        </div>

        <div className="usa-footer__primary-section">
          <nav className="usa-footer__nav" aria-label="Footer navigation">
            <ul className="grid-row grid-gap">
              {FOOTER_LINKS.map((item) => (
                <li
                  key={item.label}
                  className="mobile-lg:grid-col-4 desktop:grid-col-auto usa-footer__primary-content"
                >
                  <Link className="usa-footer__primary-link" href={item.href}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="usa-footer__secondary-section">
          <div className="grid-container">
            <div className="grid-row grid-gap">
              <div className="usa-footer__logo grid-row mobile-lg:grid-col-6 mobile-lg:grid-gap-2 flex-align-center">
                {school?.logoUrl && (
                  <div className="mobile-lg:grid-col-auto">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="usa-footer__logo-img school-footer__logo-img"
                      src={school.logoUrl}
                      alt={`${schoolName} logo`}
                    />
                  </div>
                )}
                <div className="mobile-lg:grid-col-auto">
                  <p className="usa-footer__logo-heading">{schoolName}</p>
                </div>
              </div>

              <div className="usa-footer__contact-links mobile-lg:grid-col-6">
                {socialLinks.length > 0 && (
                  <div className="usa-footer__social-links grid-row grid-gap-1">
                    {socialLinks.map((item) => (
                      <div key={item.name} className="grid-col-auto">
                        <a
                          className={`usa-social-link ${item.cls}`}
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            className="usa-social-link__icon"
                            src={`/uswds/img/usa-icons/${item.icon}`}
                            alt={item.name}
                          />
                        </a>
                      </div>
                    ))}
                  </div>
                )}
                <address className="usa-footer__address">
                  {school?.address && (
                    <div className="margin-bottom-05">
                      {school.address}
                      {cityStateZip ? `, ${cityStateZip}` : ""}
                    </div>
                  )}
                  <div className="usa-footer__contact-info grid-row grid-gap">
                    {school?.phone && (
                      <div className="grid-col-auto">
                        <a href={`tel:${school.phone}`}>{school.phone}</a>
                      </div>
                    )}
                    <div className="grid-col-auto">
                      <a href={`${drupalBaseUrl}/user/login`}>Staff Login</a>
                    </div>
                  </div>
                </address>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {showFederalBranding && (
        <div className="usa-identifier school-identifier">
          <section
            className="usa-identifier__section usa-identifier__section--masthead"
            aria-label="Agency identifier,"
          >
            <div className="usa-identifier__container">
              <div className="usa-identifier__logos">
                <a href="https://www.bie.edu" className="usa-identifier__logo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="usa-identifier__logo-img"
                    src={`${drupalBaseUrl}/themes/custom/bie_uswds/logo.png`}
                    alt="Bureau of Indian Education logo"
                  />
                </a>
                <a href="https://www.doi.gov" className="usa-identifier__logo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    className="usa-identifier__logo-img"
                    src={`${drupalBaseUrl}/themes/custom/bie_uswds/logo.png`}
                    alt="U.S. Department of the Interior logo"
                  />
                </a>
              </div>
              <section
                className="usa-identifier__identity"
                aria-label="Agency description,"
              >
                <p className="usa-identifier__identity-domain">
                  {subdomain.toLowerCase()}.bieschool.website
                </p>
                <p className="usa-identifier__identity-disclaimer">
                  An official website of the{" "}
                  <a href="https://www.bie.edu">Bureau of Indian Education</a>{" "}
                  and the{" "}
                  <a href="https://www.doi.gov">
                    U.S. Department of the Interior
                  </a>
                </p>
              </section>
            </div>
          </section>

          <nav
            className="usa-identifier__section usa-identifier__section--required-links"
            aria-label="Important links,"
          >
            <div className="usa-identifier__container">
              <ul className="usa-identifier__required-links-list">
                {IDENTIFIER_LINKS.map((link) => (
                  <li
                    key={link.label}
                    className="usa-identifier__required-links-item"
                  >
                    <a href={link.href} className="usa-identifier__required-link">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <section
            className="usa-identifier__section usa-identifier__section--usagov"
            aria-label="U.S. government information and services,"
          >
            <div className="usa-identifier__container">
              <div className="usa-identifier__usagov-description">
                Looking for U.S. government information and services?
              </div>
              <a href="https://www.usa.gov/" className="usa-link">
                Visit USA.gov
              </a>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
