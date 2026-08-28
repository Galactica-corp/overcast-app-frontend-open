import type { FunctionComponent, SVGProps } from "react";

import GithubIcon from "shared/assets/svgs/github.svg?react";
import ManifestoIcon from "shared/assets/svgs/manifesto.svg?react";
import TechnicalPaperIcon from "shared/assets/svgs/technical-paper.svg?react";
import { cn } from "shared/utils/cn";

type ResourceLink = {
  href: string;
  label: string;
  Icon: FunctionComponent<SVGProps<SVGSVGElement>>;
};

const LINKS: ResourceLink[] = [
  {
    href: "https://overcast.fi/Technical_Paper.pdf",
    label: "Technical paper",
    Icon: TechnicalPaperIcon,
  },
  {
    href: "https://overcast.fi/Manifesto.pdf",
    label: "Manifesto",
    Icon: ManifestoIcon,
  },
  {
    href: "https://github.com/Galactica-corp/aztec-zkkyc",
    label: "Github",
    Icon: GithubIcon,
  },
];

type Props = {
  className?: string;
};

export const ResourceLinks = (props: Props) => {
  const { className } = props;
  return (
    <div className={cn("flex items-center gap-[22px]", className)}>
      {LINKS.map(({ href, label, Icon }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noreferrer"
          className="group flex items-center gap-1.5"
        >
          <Icon className="shrink-0 text-gray-400/35 transition-colors group-hover:text-gray-400" />
          <span className="font-inter text-xs font-light text-gray-400 transition-colors group-hover:text-gray-300">
            {label}
          </span>
        </a>
      ))}
    </div>
  );
};
