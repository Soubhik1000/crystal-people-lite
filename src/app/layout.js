import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const font = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata = { title: "Crystal People", description: "Monthly performance check-ins" };

export default function RootLayout({ children }) {
  return (
    <html lang="en"><body className={font.className}>{children}</body></html>
  );
}
