import CertStories from '../components/CertStories';
import Hero from '../components/Hero';
import MaxWidthWrapper from '../components/MaxWidthWrapper';
import MileStones from '../components/MileStones';
import Projects from '../components/Projects';
import ResumeForm from '../components/ResumeForm';
import ResumeSection from '../components/ResumeSection';
import Section from '../components/Section';
import Skills from '../components/Skills';

export const revalidate = 86400;

const HomePage = async () => {
  return (
    <>
      <MaxWidthWrapper>
        <main className="flex flex-col gap-6">
          <Hero />
          <Section
            sectionNumber="01"
            title="Featured Projects"
            description="A selection of things I've designed, built, and shipped."
            id="projects"
          >
            <Projects />
          </Section>
          <div className="max-w-220 m-auto w-full">
            <Section
              sectionNumber="02"
              title="Academic Milestones"
              description="A non-linear route into engineering, marked by certifications and global rankings."
              id="academics"
            >
              <MileStones />
            </Section>
          </div>
          <Section
            sectionNumber="03"
            title="Continuous Learning"
            description="Self-paced deep dives. Tap a story to see exactly what was mastered."
            id="learning"
          >
            <CertStories />
          </Section>
          <Section
            sectionNumber="04"
            title="Technical Arsenal"
            description="The tools I reach for across the stack and the terminal."
            id="skills"
          >
            <Skills />
          </Section>
          <div
            className="grid md:grid-cols-2 gap-8 md:gap-12 items-center scroll-mt-16 py-[clamp(4rem,6vw,7rem)]"
            id="resume"
          >
            <Section
              sectionNumber="05"
              title="Request the Resume"
              description="Enter your details and the site emails my full resume automatically."
              sectionClassName="py-0"
            >
              <ResumeSection />
            </Section>
            <ResumeForm />
          </div>
        </main>
      </MaxWidthWrapper>
    </>
  );
};

export default HomePage;
