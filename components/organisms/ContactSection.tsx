import { Eyebrow } from "@/components/atoms/Eyebrow";
import { ContactLink } from "@/components/molecules/ContactLink";
import type { Portfolio } from "@/types/portfolio";

export const ContactSection = ({
  contact,
}: {
  contact: Portfolio["contact"];
}) => {
  return (
    <footer
      id="contact"
      className="section-shell scroll-mt-6"
      aria-labelledby="contact-title"
    >
      <div className="border-t border-line pt-14">
        <Eyebrow className="mb-4">
          {contact.sectionNumber} · {contact.title}
        </Eyebrow>
        <h2
          id="contact-title"
          className="mb-4 max-w-[700px] font-display text-[clamp(1.8rem,5vw,3.2rem)] font-bold tracking-[-0.01em] text-primary"
        >
          {contact.headline}
        </h2>
        <p className="mb-10 max-w-2xl text-base leading-[1.7] text-muted">
          {contact.supportingText}
        </p>
        <div className="flex flex-wrap gap-x-10 gap-y-4">
          {contact.links.map((item) => (
            <ContactLink
              key={`${item.type}-${item.label}`}
              item={item}
              externalLinkLabel={contact.externalLinkLabel}
            />
          ))}
        </div>
      </div>
      <div className="mt-16 font-mono text-[11px] text-faint">
        <p>
          © {new Date().getFullYear()} · {contact.footerNote}
        </p>
      </div>
    </footer>
  );
};
