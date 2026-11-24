import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rural Delivery Intelligence Platform",
  description: "Improving last-mile parcel delivery in rural and semi-urban India",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
