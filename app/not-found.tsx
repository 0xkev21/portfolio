import { ArrowLeft, Folder } from 'react-feather';
import Button from './components/Button';
import MaxWidthWrapper from './components/MaxWidthWrapper';
import { jetBrainsMono } from '@/lib/fonts';

export default function NotFound() {
  return (
    <MaxWidthWrapper>
      <main className="flex min-h-[70vh] flex-col items-start justify-center gap-6 py-16">
        <p
          className={`${jetBrainsMono.className} rounded-full border border-(--color-border) bg-(--color-primary-subtle) px-3 py-1 text-xs font-semibold text-(--color-primary)`}
        >
          404 // PAGE NOT FOUND
        </p>
        <h1 className="text-3xl font-bold tracking-tight md:text-5xl">
          This route doesn&apos;t exist.
        </h1>
        <p className="max-w-lg text-base leading-relaxed text-(--foreground)/80">
          The page or project case study you&apos;re looking for may have moved
          or never existed.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button isLinkBtn href="/" type="primary">
            <ArrowLeft size={16} />
            Back Home
          </Button>
          <Button isLinkBtn href="/projects" type="secondary">
            <Folder size={16} />
            Browse All Projects
          </Button>
        </div>
      </main>
    </MaxWidthWrapper>
  );
}
