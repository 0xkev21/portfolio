import Link from 'next/link';
import { ComponentPropsWithoutRef, ReactNode } from 'react';

type LinkBtn = {
  type?: 'primary' | 'secondary';
  children: ReactNode;
  isLinkBtn: true;
  href: string;
  className?: string;
} & Omit<ComponentPropsWithoutRef<typeof Link>, 'type' | 'href'>;

type Btn = {
  type?: 'primary' | 'secondary';
  children: ReactNode;
  isLinkBtn?: false;
  href?: never;
  className?: string;
} & Omit<ComponentPropsWithoutRef<'button'>, 'type'>;

type ButtonProps = LinkBtn | Btn;

const OMIT_LINK_KEYS = new Set(['isLinkBtn', 'type', 'className']);
const OMIT_BTN_KEYS = new Set(['isLinkBtn', 'type', 'href', 'className']);

const Button = (props: ButtonProps) => {
  const { type = 'primary', children, className = '' } = props;

  let classNameBtn =
    'bg-(--color-primary) text-(--background) border border-(--color-primary) hover:opacity-90';
  if (type === 'secondary') {
    classNameBtn =
      'text-(--foreground) bg-(--foreground)/[0.04] border border-(--foreground)/20 hover:border-(--color-primary)/60 hover:bg-(--foreground)/[0.07]';
  }

  const innerContent = (
    <span
      className={`h-full w-full whitespace-nowrap text-xs md:text-sm font-semibold flex gap-2 items-center justify-center px-4 sm:px-6 py-3 rounded-lg transition-colors ${classNameBtn}`}
    >
      {children}
    </span>
  );

  if (props.isLinkBtn) {
    const rest = Object.fromEntries(
      Object.entries(props).filter(([key]) => !OMIT_LINK_KEYS.has(key)),
    ) as Omit<LinkBtn, 'isLinkBtn' | 'type' | 'className'>;
    const resolvedRel =
      props.rel ??
      (props.target === '_blank' ? 'noopener noreferrer' : undefined);
    return (
      <Link className={`block ${className}`} {...rest} rel={resolvedRel}>
        {innerContent}
      </Link>
    );
  }

  const rest = Object.fromEntries(
    Object.entries(props).filter(([key]) => !OMIT_BTN_KEYS.has(key)),
  ) as Omit<Btn, 'isLinkBtn' | 'type' | 'href' | 'className'>;
  return (
    <button className={`block ${className}`} {...rest}>
      {innerContent}
    </button>
  );
};

export default Button;
