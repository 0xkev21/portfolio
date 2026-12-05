'use client';
import Link from 'next/link';
import Logo from './Logo';
import MaxWidthWrapper from './MaxWidthWrapper';
import { Menu, X } from 'react-feather';
import { jetBrainsMono } from '@/lib/fonts';
import Navbar from './Navbar';
import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import ThemeToggle from './ThemeToggle';

function Header() {
  const [isOpen, setIsOpen] = React.useState(false);
  const headerRef = React.useRef<HTMLElement | null>(null);

  return (
    <header
      id="main-nav-header"
      ref={headerRef}
      className={`${jetBrainsMono.className} z-40 border-b border-(--color-border) py-2 text-sm fixed top-0 inset-x-0 w-full bg-(--background)/80 backdrop-blur-md`}
    >
      <MaxWidthWrapper>
        <div className="flex flex-row justify-between items-center gap-4">
          <div className="flex-1">
            <Link href="/" className="flex flex-row align-center">
              <Logo />
              <div className="ml-2 self-center font-semibold">
                <span className="text-(--color-primary)">hellokev</span>.me
              </div>
            </Link>
          </div>
          <Navbar
            headerRef={headerRef}
            isOpen={isOpen}
            handleClose={() => {
              setIsOpen(false);
            }}
          />
          <div className="flex-1 flex justify-end">
            <ThemeToggle />
          </div>
          <div className="md:hidden block">
            <button
              type="button"
              aria-label={
                isOpen ? 'Close navigation menu' : 'Open navigation menu'
              }
              aria-expanded={isOpen}
              onClick={() => {
                setIsOpen(!isOpen);
              }}
              className="border-(--color-border) border p-2 rounded-lg"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isOpen ? (
                  <motion.div
                    key="close"
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    exit={{ scaleY: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <X className="w-5 stroke-(--foreground)" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="menu"
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    exit={{ scaleY: 0 }}
                    transition={{ duration: 0.15 }}
                  >
                    <Menu className="w-5 stroke-(--foreground)" />
                  </motion.div>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </MaxWidthWrapper>
    </header>
  );
}

export default Header;
