import { ArrowRight } from 'react-feather';
import { getFeaturedProjectList, getProjectList } from '@/lib/file-helpers';
import Button from './Button';
import ProjectCard from './ProjectCard';

const Projects = async () => {
  const [projects, allProjects] = await Promise.all([
    getFeaturedProjectList(4),
    getProjectList(),
  ]);

  return (
    <div className="flex flex-col gap-6">
      <div className="md:grid flex flex-col md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-3 gap-4">
        {projects.map(({ slug, frontmatter }, index) => {
          return (
            <ProjectCard
              key={slug}
              slug={slug}
              frontmatter={frontmatter}
              index={index}
            />
          );
        })}
      </div>

      <div className="flex justify-center md:justify-end">
        <Button isLinkBtn type="secondary" href="/projects">
          <span>See All Projects ({allProjects.length})</span>
          <ArrowRight size={14} />
        </Button>
      </div>
    </div>
  );
};

export default Projects;
