import localFont from "next/font/local";

/*
 * Self-hosted variable fonts (SIL Open Font License), so builds never depend
 * on fetching from Google Fonts. Inter covers Latin; Noto Sans Khmer covers Khmer.
 */
export const inter = localFont({
  src: "../fonts/inter-latin.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
});

export const khmer = localFont({
  src: "../fonts/noto-sans-khmer.woff2",
  variable: "--font-khmer",
  weight: "100 900",
  display: "swap",
});
