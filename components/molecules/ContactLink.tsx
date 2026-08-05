import { GithubIcon, LinkedinIcon, MailIcon } from "@/components/atoms/Icons";
import type { ContactLink as ContactLinkData } from "@/types/portfolio";

const icons = {
  email: MailIcon,
  github: GithubIcon,
  linkedin: LinkedinIcon,
};

export const ContactLink = ({
  item,
  externalLinkLabel,
}: {
  item: ContactLinkData;
  externalLinkLabel: string;
}) => {
  const Icon = icons[item.type];
  const content = (
    <>
      <Icon aria-hidden="true" className="size-[15px] text-teal" />
      {item.label}
    </>
  );
  const className = "flex items-center gap-2 font-mono text-[13px] text-muted";

  if (!item.href) {
    return <span className={className}>{content}</span>;
  }

  const isExternal = item.href.startsWith("http");
  return (
    <a
      href={item.href}
      className={`${className} transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal`}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      aria-label={isExternal ? `${item.label} ${externalLinkLabel}` : undefined}
    >
      {content}
    </a>
  );
};
