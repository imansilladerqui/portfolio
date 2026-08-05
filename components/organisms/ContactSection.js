import { Eyebrow } from "@/components/atoms/Eyebrow";
import { ContactLink } from "@/components/molecules/ContactLink";

export const ContactSection = ({ contact }) => {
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
          className="mb-10 max-w-[700px] font-display text-[clamp(1.8rem,5vw,3.2rem)] font-bold tracking-[-0.01em] text-primary"
        >
          {contact.headline}
        </h2>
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
