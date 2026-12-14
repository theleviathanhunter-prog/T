import type { HomeCopy, PhotoKey } from "@/lib/cms/types";
import { photos } from "@/lib/content";
import { Reveal } from "./reveal";

export function photoFor(key: PhotoKey, copy: HomeCopy) {
  const base = photos[key];
  return {
    src: base.src,
    width: base.width,
    height: base.height,
    credit: base.credit,
    alt: copy.photos[key].alt,
    caption: copy.photos[key].caption,
  };
}

export function Chef({ copy, photo }: { copy: HomeCopy["chef"]; photo: HomeCopy }) {
  const chefPhoto = photoFor("chef", photo);

  return (
    <section id="chef" className="section chef theme-day">
      <div className="shell chef-grid">
        <Reveal className="chef-figure">
          <figure className="frame frame-tall">
            <img
              src={chefPhoto.src}
              alt={chefPhoto.alt}
              width={chefPhoto.width}
              height={chefPhoto.height}
              loading="lazy"
              decoding="async"
            />
            <figcaption>
              {chefPhoto.caption} <span>{chefPhoto.credit}</span>
            </figcaption>
          </figure>
        </Reveal>

        <div className="chef-copy">
          <Reveal>
            <p className="eyebrow">{copy.eyebrow}</p>
            <h2 className="display chef-title">
              {copy.title1}
              <br />
              <em>{copy.title2}</em>
            </h2>
          </Reveal>

          {copy.body.map((para, i) => (
            <Reveal key={i} delay={i * 60}>
              <p className="lede">{para}</p>
            </Reveal>
          ))}

          <Reveal delay={80}>
            <blockquote className="chef-quote">
              <p>&ldquo;{copy.quote}&rdquo;</p>
              <cite>
                {copy.name}
                <span>{copy.role}</span>
              </cite>
            </blockquote>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
