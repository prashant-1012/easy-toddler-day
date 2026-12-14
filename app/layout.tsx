import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { Geist, Geist_Mono, Fredoka } from "next/font/google";
import "./globals.css";
import {
  CONTACT_ADDRESS,
  CONTACT_EMAIL,
  CONTACT_PHONE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/constants";
import { CartProvider } from "@/components/cart/CartProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFloat } from "@/components/shared/WhatsAppFloat";
import { JsonLd } from "@/components/shared/JsonLd";
import { products } from "@/lib/data/products";
import type { CatalogEntry } from "@/lib/types/cart";

// Only the fields a cart line needs, so the full product copy stays out of
// the client bundle. CartProvider uses this to refresh carts saved in
// localStorage, which would otherwise keep a price from before a change.
const cartCatalog: CatalogEntry[] = products.map((product) => ({
  productId: product.id,
  name: product.name,
  price: product.price,
  image: product.image,
  slug: product.slug,
}));

// Code-split: hidden until opened, so it doesn't need to ship in the
// initial bundle that blocks first paint on every page.
const CartDrawer = dynamic(() =>
  import("@/components/cart/CartDrawer").then((mod) => mod.CartDrawer)
);

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const defaultTitle = `${SITE_NAME} | Premium Toddler Learning Workbooks`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  generator: "Growthentic (growthentic.in)",
  title: {
    default: defaultTitle,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: defaultTitle,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/images/ogImage.jpg",
        width: 1993,
        height: 1052,
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: SITE_DESCRIPTION,
    images: ["/images/ogImage.jpg"],
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/images/easytoddlerday-logo.png`,
  description: SITE_DESCRIPTION,
  contactPoint: {
    "@type": "ContactPoint",
    email: CONTACT_EMAIL,
    telephone: CONTACT_PHONE,
    contactType: "customer service",
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: CONTACT_ADDRESS,
    addressCountry: "IN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${fredoka.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream text-charcoal">
        <JsonLd data={organizationJsonLd} />
        <CartProvider catalog={cartCatalog}>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
          <WhatsAppFloat />
        </CartProvider>
      </body>
    </html>
  );
}
