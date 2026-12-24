import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/manrope/latin-500.css";
import "@fontsource/manrope/latin-700.css";
import "./style.css";
export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  title: "MK Nail’s | Prothésiste ongulaire à Valence",
  description:
    "Onglerie à Valence, 143 avenue Victor Hugo. Manucure, pose gel, semi-permanent et Nail Art sur rendez-vous.",
  openGraph: { images: ["/hero.webp"], locale: "fr_FR" },
  robots: { index: !!process.env.SITE_URL },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "NailSalon",
              name: "MK Nail’s",
              address: {
                "@type": "PostalAddress",
                streetAddress: "143 avenue Victor Hugo",
                postalCode: "26000",
                addressLocality: "Valence",
                addressCountry: "FR",
              },
            }),
          }}
        />
      </body>
    </html>
  );
}
