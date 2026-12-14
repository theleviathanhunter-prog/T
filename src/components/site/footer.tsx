import type { Lang } from "@/lib/cms/types";
import { brand } from "@/lib/content";
import { ui } from "@/lib/i18n";

type FooterProps = {
  lang?: Lang;
  base?: string;
  claim?: string;
  privateHref?: string | null;
};

export function Footer({ lang = "en", base = "", claim, privateHref = "/private-dining" }: FooterProps) {
  const t = ui[lang];

  return (
    <footer className="footer theme-day">
      <div className="shell">
        <div className="footer-top">
          <div className="footer-brand">
            <p className="footer-mark">{brand.wordmark}</p>
            <p className="footer-claim">{claim ?? brand.claim}</p>
          </div>

          <div className="footer-cols">
            <div>
              <p className="footer-label">{t.footer.find}</p>
              <address>
                {brand.address[0]}
                <br />
                {brand.address[1]}
              </address>
              <a href={`tel:${brand.phoneHref}`}>{brand.phone}</a>
              <a href={`mailto:${brand.email}`}>{brand.email}</a>
            </div>
            <div>
              <p className="footer-label">{t.footer.hours}</p>
              <p>
                {brand.hours[0][0]}
                <br />
                {brand.hours[0][1]}
              </p>
              <p className="footer-muted">
                {brand.hours[1][0]}
                <br />
                {brand.hours[1][1]}
              </p>
            </div>
            <div>
              <p className="footer-label">{t.footer.sections}</p>
              {t.nav.map((item) => (
                <a key={item.href} href={`${base}${item.href}`}>
                  {item.label}
                </a>
              ))}
              {privateHref && <a href={privateHref}>{t.privateDining}</a>}
              <a href={`${base}#visit`}>{t.reserve}</a>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} {brand.name} · Cais do Sodré, Lisboa
          </p>
          <p className="footer-muted">{t.footer.note}</p>
          <a className="footer-top-link" href={`${base}#top`}>
            {t.footer.backTop} <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
