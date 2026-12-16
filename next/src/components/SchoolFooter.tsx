import Link from "next/link";
import type { SchoolConfig } from "@/lib/school";

const FOOTER_LINKS = [
  { label: "Our School", href: "/#news" },
  { label: "Enroll", href: "/#news" },
  { label: "Student Life", href: "/#news" },
  { label: "Services", href: "/#news" },
  { label: "Athletics", href: "/#news" },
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
                  {school?.address && (
                    <p className="font-sans-xs margin-top-05 margin-bottom-0 text-base-dark">
                      {school.address}
                    </p>
                  )}
                </div>
              </div>

              <div className="usa-footer__contact-links mobile-lg:grid-col-6">
                <p className="usa-footer__contact-heading">{schoolName}</p>
                <address className="usa-footer__address">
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
            aria-label="School identifier"
          >
            <div className="usa-identifier__container">
              <div className="usa-identifier__identity">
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
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
