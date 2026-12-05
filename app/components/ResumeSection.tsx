import { jetBrainsMono } from '@/lib/fonts';
import { CheckCircle, Mail } from 'react-feather';

const ResumeSection = ({ ...delegated }) => {
  return (
    <div {...delegated}>
      <div className="flex flex-col gap-2">
        <p className="flex gap-2">
          <Mail className="stroke-(--color-primary)" />
          <a
            href="mailto:contact@hellokev.me"
            className={`${jetBrainsMono.className} hover:text-(--color-primary) hover:underline underline-offset-4 transition-colors`}
          >
            contact@hellokev.me
          </a>
        </p>
        <p className="flex gap-2">
          <CheckCircle className="stroke-(--color-primary)" />
          <span className={`${jetBrainsMono.className}`}>
            replies within 24 hours
          </span>
        </p>
      </div>
    </div>
  );
};

export default ResumeSection;
