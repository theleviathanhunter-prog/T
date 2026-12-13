import type { Metadata } from "next";
import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { EnquiryForm } from "@/components/private/enquiry-form";
import { TableStage } from "@/components/private/table-stage";
import { press, privateDining } from "@/lib/content";

export const metadata: Metadata = {
  title: "Private dining — the chef's table and the whole room | Nocturne",
  description:
    "The chef's table for 8 to 12, or the whole room for up to 22. One sitting a night, Thursday to Saturday, at Cais do Sodré in Lisbon. Send an enquiry for a proposal.",
  openGraph: {
    title: "Private dining at Nocturne",
    description:
      "A round table at the pass, or the whole room. Seven courses, one sitting a night, in Lisbon.",
    type: "website",
  },
};

export default function PrivateDiningPage() {
  return (
    <>
      <a className="skip" href="#rooms">
        Skip to the rooms
      </a>
      <Header base="/" />
      <main id="top" className="pvt">
        <section className="pvt-hero">
          <div className="shell pvt-hero-grid">
            <div className="pvt-hero-copy">
              <p className="eyebrow">{privateDining.eyebrow}</p>
              <h1 className="display pvt-title">
                {privateDining.title}
                <br />
                <em>{privateDining.accent}</em>
              </h1>
              <p className="lede">{privateDining.intro}</p>
              <div className="pvt-hero-actions">
                <a className="btn btn-solid" href="#enquire">
                  Ask for the room <span aria-hidden="true">→</span>
                </a>
                <a className="btn btn-ghost" href="#rooms">
                  The two rooms
                </a>
              </div>
            </div>
            <TableStage />
          </div>
        </section>

        <section id="rooms" className="section pvt-rooms">
          <div className="shell">
            <div className="pvt-head">
              <p className="eyebrow">The rooms</p>
              <h2 className="display pvt-head-title">Two ways to take it.</h2>
            </div>

            <div className="pvt-rooms-grid">
              {privateDining.rooms.map((room, index) => (
                <article key={room.id} className="pvt-room">
                  <p className="pvt-room-index" aria-hidden="true">{`0${index + 1}`}</p>
                  <div className="pvt-room-top">
                    <h3 className="pvt-room-title">{room.name}</h3>
                    <p className="pvt-room-seats">{room.seats}</p>
                  </div>
                  <p className="pvt-room-text">{room.text}</p>
                  <ul className="pvt-room-includes">
                    {room.includes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <dl className="pvt-room-terms">
                    <div>
                      <dt>Menu</dt>
                      <dd>{room.price}</dd>
                    </div>
                    <div>
                      <dt>Minimum spend</dt>
                      <dd>{room.minimum}</dd>
                    </div>
                  </dl>
                  <a className="pvt-room-link" href="#enquire">
                    Enquire about {room.name.toLowerCase()} <span aria-hidden="true">→</span>
                  </a>
                </article>
              ))}
            </div>

            <dl className="pvt-rules">
              {privateDining.rules.map((rule) => (
                <div key={rule.label}>
                  <dt>{rule.label}</dt>
                  <dd>{rule.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section id="press" className="section pvt-press">
          <div className="shell">
            <div className="pvt-head">
              <p className="eyebrow">Press and guides</p>
              <h2 className="display pvt-head-title">Said about the room.</h2>
            </div>

            <div className="pvt-quotes">
              {press.map((item) => (
                <figure key={item.outlet} className="pvt-quote">
                  <blockquote>
                    <p>{item.quote}</p>
                  </blockquote>
                  <figcaption>
                    <span className="pvt-quote-outlet">
                      {item.url ? (
                        <a href={item.url} target="_blank" rel="noreferrer">
                          {item.outlet}
                        </a>
                      ) : (
                        item.outlet
                      )}
                    </span>
                    <span className="pvt-quote-meta">
                      {item.author} · {item.date}
                    </span>
                    <span className="pvt-quote-about">{item.about}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <EnquiryForm />
      </main>
      <Footer base="/" />
    </>
  );
}
