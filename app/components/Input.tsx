import { jetBrainsMono } from '@/lib/fonts';
import { ComponentPropsWithoutRef } from 'react';

interface InputProps extends ComponentPropsWithoutRef<'input'> {
  label: string;
}

const Input = ({
  label,
  type = 'text',
  className = '',
  ...delegated
}: InputProps) => {
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      <span
        className={`${jetBrainsMono.className} uppercase text-sm font-bold`}
      >
        {label}
      </span>
      <input
        className="text-sm md:text-md font-semibold bg-(--foreground)/[0.03] rounded-lg border-(--color-border) focus:border-(--color-primary) focus:ring-2 focus:ring-(--color-primary)/25 border p-2.5 outline-none transition-all duration-200"
        type={type}
        {...delegated}
      />
    </label>
  );
};

export default Input;
