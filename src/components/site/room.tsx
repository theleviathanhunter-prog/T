import type { HomeCopy } from "@/lib/cms/types";
import { brand } from "@/lib/content";
import { Reveal } from "./reveal";
import { photoFor } from "./chef";

export function Room({ copy }: { copy: HomeCopy }) {
  const room = photoFor("room", copy);
  const kitchen = photoFor("kitchen", copy);
  const wine = photoFor("wine", copy);

  return (
    <section id="room" className="section room theme-day">
      <Reveal>
        <figure className="room-hero">
          <img
            src={room.src}
            alt={room.alt}
            width={room.width}
            height={room.height}
            loading="lazy"
            decoding="async"
          />
          <figcaption>
            <span className="room-hero-caption">{room.caption}</span>
            <span className="room-hero-credit">{room.credit}</span>
          </figcaption>
        </figure>
      </Reveal>

      <div className="shell">
        <div className="room-grid">
          <Reveal className="room-intro">
            <p className="eyebrow">{copy.room.eyebrow}</p>
            <h2 className="display room-title">
              {copy.room.title1}
              <br />
              <em>{copy.room.title2}</em>
            </h2>
            <p className="lede">{copy.room.intro}</p>
            <dl className="room-list">
              <div>
                <dt>{copy.room.seatsLabel}</dt>
                <dd>{copy.room.seatsValue}</dd>
              </div>
              <div>
                <dt>{copy.room.seatingLabel}</dt>
                <dd>{copy.room.seatingValue}</dd>
              </div>
              <div>
                <dt>{copy.room.addressLabel}</dt>
                <dd>{brand.address.join(" · ")}</dd>
              </div>
            </dl>
          </Reveal>

          <Reveal className="room-still" delay={60}>
            <figure className="frame frame-wide">
              <img
                src={kitchen.src}
                alt={kitchen.alt}
                width={kitchen.width}
                height={kitchen.height}
                loading="lazy"
                decoding="async"
              />
              <figcaption>
                {kitchen.caption} <span>{kitchen.credit}</span>
              </figcaption>
            </figure>
          </Reveal>

          <Reveal className="room-still room-still-narrow" delay={120}>
            <figure className="frame frame-tall">
              <img
                src={wine.src}
                alt={wine.alt}
                width={wine.width}
                height={wine.height}
                loading="lazy"
                decoding="async"
              />
              <figcaption>
                {wine.caption} <span>{wine.credit}</span>
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
