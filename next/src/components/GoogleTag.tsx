import Script from "next/script";

const VALID_TAG_RE = /^(G|GTM|AW|DC)-[A-Z0-9]+$/i;

export function GoogleTag({ tagId }: { tagId?: string | null }) {
  const id = (tagId ?? "").trim();
  if (!id || !VALID_TAG_RE.test(id)) {
    return null;
  }

  if (id.toUpperCase().startsWith("GTM-")) {
    return (
      <Script
        id={`gtm-${id}`}
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');`,
        }}
      />
    );
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`}
        strategy="afterInteractive"
      />
      <Script
        id={`gtag-${id}`}
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${id}');`,
        }}
      />
    </>
  );
}
