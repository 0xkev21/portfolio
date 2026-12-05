import { jetBrainsMono } from '@/lib/fonts';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';

interface SectionProps extends ComponentPropsWithoutRef<'div'> {
  children: ReactNode;
  id?: string;
  sectionNumber: string;
  title: string;
  description: string;
  sectionClassName?: string;
}

const Section = ({
  children,
  id,
  sectionNumber,
  title,
  description,
  sectionClassName = 'py-[clamp(4rem,6vw,7rem)]',
  ...delegated
}: SectionProps) => {
  return (
    <section
      className={`gap-4 flex flex-col scroll-mt-16 ${sectionClassName}`}
      id={id}
    >
      <div {...delegated}>
        <div
          className={`${jetBrainsMono.className} flex gap-2 items-center text-(--color-primary) font-bold`}
        >
          {sectionNumber} <span className="w-8 h-0.5 bg-(--color-primary)" />
        </div>
        <h2 className="text-[clamp(1.5rem,3vw,2.5rem)] font-bold">{title}</h2>
        <p>{description}</p>
      </div>
      {children}
    </section>
  );
};

export default Section;
