import type { HomeCopy } from "@/lib/cms/types";
import { Reveal } from "./reveal";

export function Menu({ copy }: { copy: HomeCopy["menu"] }) {
  return (
    <section id="menu" className="section menu theme-day">
      <div className="shell">
        <div className="menu-grid">
          <div className="menu-head">
            <Reveal>
              <p className="eyebrow">{copy.eyebrow}</p>
              <h2 className="display menu-title">
                {copy.title1}
                <br />
                <em>{copy.title2}</em>
              </h2>
              <p className="lede">{copy.intro}</p>
            </Reveal>

            <Reveal delay={80}>
              <div className="menu-price">
                <p className="menu-price-label">{copy.priceLabel}</p>
                <p className="menu-price-value">
                  €{copy.price.menu}
                  <span>{copy.priceSuffix}</span>
                </p>
                <p className="menu-price-note">
                  {copy.pairingLabel} €{copy.price.pairing} · {copy.zeroLabel} €{copy.price.zero}
                </p>
                <a className="btn btn-solid" href="#visit">
                  {copy.cta} <span aria-hidden="true">→</span>
                </a>
              </div>
            </Reveal>
          </div>

          <div className="menu-body">
            <ol className="courses">
              {copy.courses.map((course, i) => (
                <Reveal as="li" key={`${course.no}-${i}`} className="course" delay={i * 40}>
                  <span className="course-no">{course.no}</span>
                  <div className="course-main">
                    <h3 className="course-pt">{course.name}</h3>
                    <p className="course-en">{course.line}</p>
                    <p className="course-note">{course.description}</p>
                  </div>
                  <div className="course-tag">
                    <span className="course-element">{course.element}</span>
                    <span className="course-pairing">{course.pairing}</span>
                  </div>
                </Reveal>
              ))}
            </ol>
            <p className="menu-foot">{copy.foot}</p>
          </div>
        </div>
      </div>

      <div className="stat-band">
        <div className="shell stat-row">
          {copy.stats.map((s) => (
            <div key={s.label} className="stat">
              <span className="stat-value">{s.value}</span>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="shell">
        <div className="pairings">
          {copy.pairings.map((p, i) => (
            <Reveal key={p.name} delay={i * 60}>
              <article className="pairing">
                <h3 className="pairing-name">{p.name}</h3>
                <p className="pairing-text">{p.text}</p>
                {p.price ? (
                  <p className="pairing-price">+ €{p.price}</p>
                ) : (
                  <p className="pairing-price">{p.byGlass}</p>
                )}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
