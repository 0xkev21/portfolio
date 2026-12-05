'use client';
import { ContinuousLearningCert } from '@/lib/data';
import { Dialog } from '@ark-ui/react/dialog';
import { Portal } from '@ark-ui/react/portal';
import { ArrowUp, Check, GitHub, Heart, X } from 'react-feather';
import MaxWidthWrapper from './MaxWidthWrapper';
import Image from 'next/image';
import Button from './Button';
import { motion, AnimatePresence } from 'motion/react';
import { getCertLikes, incrementLike } from '../actions/certReactions';
import { useCallback, useEffect, useRef, useState } from 'react';
import { jetBrainsMono } from '@/lib/fonts';

const GITHUB_URL = 'https://github.com/0xkev21';

function renderInlineCode(text: string) {
  return text.split(/(`[^`]+`)/g).map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={i}
          className={`${jetBrainsMono.className} text-[0.82em] text-(--color-primary) bg-(--color-primary)/10 px-1.5 py-0.5 rounded-md`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

const CertModal = ({
  isOpen,
  cert,
  handleClose,
}: {
  isOpen: boolean;
  cert: ContinuousLearningCert | null;
  handleClose: () => void;
}) => {
  const {
    id = '',
    title = '',
    focus = '',
    issuer = '',
    imagePath = '',
    imageWidth = 1200,
    imageHeight = 800,
    application = '',
    skills = [],
    link = '',
  } = cert || {};

  const [isLiking, setIsLiking] = useState(false);
  const [likeCount, setLikeCount] = useState<number>();

  const pendingLikes = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heartTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flushLikes = useCallback((certId: string) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    const likesToSend = pendingLikes.current;
    if (likesToSend > 0 && certId) {
      pendingLikes.current = 0;
      void incrementLike(certId, likesToSend);
    }
  }, []);

  useEffect(() => {
    if (!isOpen || !cert) return;

    let cancelled = false;
    const fetchLikes = async () => {
      const count = (await getCertLikes(cert.id)) || 0;
      if (!cancelled) {
        setLikeCount(count);
      }
    };
    void fetchLikes();

    return () => {
      cancelled = true;
      flushLikes(cert.id);
    };
  }, [isOpen, cert, flushLikes]);

  useEffect(() => {
    return () => {
      if (heartTimeoutRef.current) {
        clearTimeout(heartTimeoutRef.current);
      }
    };
  }, []);

  const handleLike = () => {
    if (!cert) return;

    setIsLiking(true);
    setLikeCount((prev) => (prev ?? 0) + 1);

    pendingLikes.current += 1;

    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    const targetCertId = cert.id;
    timeoutRef.current = setTimeout(() => {
      flushLikes(targetCertId);
    }, 500);

    if (heartTimeoutRef.current) {
      clearTimeout(heartTimeoutRef.current);
    }
    heartTimeoutRef.current = setTimeout(() => {
      setIsLiking(false);
    }, 1000);
  };

  const handleModalClose = () => {
    if (id) {
      flushLikes(id);
    }
    handleClose();
    setLikeCount(undefined);
  };

  return (
    <Dialog.Root
      onOpenChange={(details) => {
        if (!details.open) {
          handleModalClose();
        }
      }}
      open={isOpen}
      onEscapeKeyDown={handleModalClose}
      present={true}
    >
      <Portal>
        <AnimatePresence>
          {isOpen && cert && (
            <>
              <Dialog.Backdrop
                onClick={handleModalClose}
                asChild
                key="backdrop"
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  onClick={handleModalClose}
                  className="fixed z-50 w-full h-full top-0 left-0 bg-(--foreground)/20 backdrop-blur-sm"
                />
              </Dialog.Backdrop>

              <Dialog.Positioner key="positioner" asChild>
                <motion.div>
                  <Dialog.Content asChild>
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 20 }}
                      transition={{ duration: 0.4 }}
                      className="z-50 md:h-10/11 border rounded-2xl border-(--color-border) md:max-w-180 inset-0 m-auto fixed flex flex-col w-full h-full bg-(--background) overflow-hidden"
                    >
                      <div className="w-full shrink-0 px-5 flex py-3 justify-between items-center border-b border-(--color-border) bg-(--background)">
                        <Dialog.Title className="font-semibold text-(--color-primary) ">
                          {title} -{' '}
                          <span className="text-(--foreground)">{issuer}</span>
                        </Dialog.Title>
                        <button
                          type="button"
                          aria-label="Close certificate details"
                          onClick={handleModalClose}
                          className="p-2 border-(--color-border) border rounded-lg hover:bg-(--color-border)/50 transition-colors"
                        >
                          <X />
                        </button>
                      </div>

                      <div className="space-y-6 flex flex-1 flex-col gap-2 overflow-y-auto scrollbar-thin scrollbar-thumb-(--color-primary-subtle)">
                        <div className="shrink-0 w-full relative">
                          {imagePath && (
                            <Image
                              width={imageWidth}
                              height={imageHeight}
                              sizes="(max-width: 768px) 100vw, 720px"
                              src={imagePath}
                              alt={`${title} certificate from ${issuer}`}
                              className="w-full h-auto"
                            />
                          )}
                          <AnimatePresence>
                            {isLiking && (
                              <motion.div
                                initial={{ opacity: 1, scale: 0.5, y: 0 }}
                                animate={{ opacity: 0, scale: 1.5, y: -100 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.8, ease: 'easeOut' }}
                                className="absolute inset-0 m-auto flex items-center justify-center pointer-events-none text-(--color-error)"
                              >
                                <Heart size={80} fill="currentColor" />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                        <MaxWidthWrapper>
                          <div className="space-y-4 text-(--foreground)">
                            <div>
                              <strong className="text-(--heading) text-lg block mb-1">
                                The Focus:
                              </strong>
                              <Dialog.Description className=" leading-relaxed">
                                {focus}
                              </Dialog.Description>
                            </div>
                            <div>
                              <strong className="text-(--heading) text-lg block mb-1">
                                The Application:
                              </strong>
                              <p className="leading-relaxed">
                                {renderInlineCode(application)}
                              </p>
                            </div>
                          </div>
                          <div className="my-6 pt-4 border-t border-(--color-border) flex flex-col gap-2">
                            <strong className="text-(--heading) text-lg block">
                              What I Learned:
                            </strong>
                            <ul className="flex flex-col divide-y divide-(--color-border)/60">
                              {skills.map((skill) => (
                                <li
                                  key={skill}
                                  className="flex items-start gap-3 py-2.5 text-sm leading-relaxed text-(--foreground)"
                                >
                                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-(--color-primary-subtle) text-(--color-primary)">
                                    <Check size={12} strokeWidth={2.5} />
                                  </span>
                                  <span>{renderInlineCode(skill)}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </MaxWidthWrapper>
                      </div>

                      {/* FOOTER */}
                      <div className="gap-4 w-full shrink-0 px-5 py-3 flex border-t border-(--color-border) bg-(--background)">
                        <div className="flex w-full">
                          {link ? (
                            <Button
                              className="flex flex-1 justify-center"
                              href={link}
                              isLinkBtn={true}
                              type="primary"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <ArrowUp className="rotate-45" />
                              Check Certificate
                            </Button>
                          ) : (
                            <Button
                              className="flex flex-1 justify-center"
                              href={GITHUB_URL}
                              isLinkBtn={true}
                              type="primary"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <GitHub />
                              Check Projects on GitHub
                            </Button>
                          )}
                        </div>
                        <Button
                          type="secondary"
                          aria-label="Like certificate"
                          onClick={handleLike}
                          className="flex items-center justify-center gap-2 px-4"
                        >
                          <Heart className="text-(--color-error) fill-(--color-error) scale-110 transition-transform" />
                          {likeCount !== undefined && likeCount > 0 && (
                            <span className="font-semibold text-sm tabular-nums">
                              {likeCount}
                            </span>
                          )}
                        </Button>
                      </div>
                    </motion.div>
                  </Dialog.Content>
                </motion.div>
              </Dialog.Positioner>
            </>
          )}
        </AnimatePresence>
      </Portal>
    </Dialog.Root>
  );
};

export default CertModal;
