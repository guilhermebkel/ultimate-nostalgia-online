import "./globals.css";
import type { Metadata } from "next";
import { UnoLogoIcon } from "@/components/Icons/UnoLogoIcon";
import { MetadataUtil } from "@/Utils/MetadataUtil";
import { SiteDataUtil } from "@/Utils/SiteDataUtil";

const locale = SiteDataUtil.getLocale(SiteDataUtil.SITE.defaultLocale);
const portuguese = SiteDataUtil.getLocale("pt-br");

// Why: Next adds the noindex tag to a not-found page by itself, so the metadata does not repeat it.
export const metadata: Metadata = {
  title: locale.notFound.title,
  other: MetadataUtil.buildOther(SiteDataUtil.SITE),
};

const LINK = "rounded-[14px] bg-ink px-[26px] py-3 font-display text-lg font-semibold text-white no-underline";

const GlobalNotFound = () => {
  // Why: GitHub Pages serves this one page for every missing address, /pt-br/ ones too, and a static export writes no second one; so the page says the same in both languages.
  return (
    <html lang={locale.htmlLang}>
      <body className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-paper p-6 font-body text-ink">
        <UnoLogoIcon />
        <h1 className="text-center font-display text-3xl font-semibold">
          <span lang={locale.htmlLang}>{locale.notFound.text}</span>
          <span className="block" lang={portuguese.htmlLang}>
            {portuguese.notFound.text}
          </span>
        </h1>
        <div className="flex flex-wrap justify-center gap-4">
          <a className={LINK} href="/" lang={locale.htmlLang}>
            {locale.notFound.home}
          </a>
          <a className={LINK} href="/pt-br/" lang={portuguese.htmlLang}>
            {portuguese.notFound.home}
          </a>
        </div>
      </body>
    </html>
  );
};

export default GlobalNotFound;
