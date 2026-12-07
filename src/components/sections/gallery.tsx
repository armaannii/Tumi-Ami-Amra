import SectionHeading from "@/components/ui/section-heading";
import Reveal from "@/components/ui/reveal";

const PHOTOS = [
  {
    src: "/images/gallery-relief-packing.jpg",
    alt: "Volunteers from Needy Foundation distributing relief sacks to fire-affected families",
    span: "sm:col-span-2 sm:row-span-2",
    label: "Relief distribution",
  },
  {
    src: "/images/gallery-tree-plantation.jpg",
    alt: "College students holding a banner at a tree plantation rally in Bangladesh",
    span: "",
    label: "Tree plantation",
  },
  {
    src: "/images/gallery-volunteer-team.jpg",
    alt: "Volunteer for Bangladesh team holding a water distribution drive banner",
    span: "",
    label: "Volunteer team",
  },
  {
    src: "/images/gallery-beach-cleanup.jpg",
    alt: "A volunteer collecting litter during a beach clean-up on Saint Martin's Island",
    span: "",
    label: "Beach clean-up",
  },
  {
    src: "https://live.staticflickr.com/7927/40038140323_21ec284d77_c.jpg",
    alt: "Happy moment",
    span: "",
    label: "Happy moment",
  },
];

/** Photo mosaic gallery showing moments from past events. */
export default function Gallery() {
  return (
    <section id="gallery" className="border-y-2 border-forest/10 bg-mist py-20 dark:border-white/10 dark:bg-card lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Gallery"
            title="Moments from the field"
            subtitle="Real people, real streets, real impact — snapshots from events our community ran this year."
          />
        </Reveal>

        <div className="mt-12 grid auto-rows-[11rem] grid-cols-2 gap-3 sm:auto-rows-[13rem] sm:grid-cols-4 sm:gap-4">
          {PHOTOS.map((photo, i) => (
            <Reveal
              key={photo.src}
              delay={i * 70}
              className={`group relative overflow-hidden border-2 border-forest/15 dark:border-white/15 ${photo.span}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                className="size-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-night/85 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <p className="p-3.5 font-display text-xs font-bold tracking-wider text-brand uppercase">
                  {photo.label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
