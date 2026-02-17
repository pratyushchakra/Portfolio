import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ExternalLink, Github, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface Project {
  id: number;
  title: string;
  category: string;
  description: string;
  image: string;
  technologies: string[];
  liveUrl: string;
  githubUrl: string;
}

const Projects = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const projects: Project[] = [
    {
      id: 1,
      title: 'E-Commerce Platform',
      category: 'Full Stack',
      description:
        'A comprehensive e-commerce solution featuring real-time inventory management, secure payment processing, and an intuitive admin dashboard. Built with scalability and performance in mind.',
      image: '/project-1.jpg',
      technologies: ['React', 'Node.js', 'PostgreSQL', 'Redis', 'Stripe'],
      liveUrl: '#',
      githubUrl: '#',
    },
    {
      id: 2,
      title: 'Portfolio Dashboard',
      category: 'Web Application',
      description:
        'An advanced analytics dashboard for tracking investment portfolios. Features real-time data visualization, risk analysis tools, and automated reporting capabilities.',
      image: '/project-2.jpg',
      technologies: ['Next.js', 'TypeScript', 'D3.js', 'Python', 'AWS'],
      liveUrl: '#',
      githubUrl: '#',
    },
    {
      id: 3,
      title: 'Mobile Banking App',
      category: 'Mobile & API',
      description:
        'A secure and user-friendly mobile banking application with biometric authentication, instant transfers, and comprehensive account management features.',
      image: '/project-3.jpg',
      technologies: ['React Native', 'Node.js', 'MongoDB', 'Firebase', 'Plaid'],
      liveUrl: '#',
      githubUrl: '#',
    },
    {
      id: 4,
      title: 'AI Analytics Tool',
      category: 'Machine Learning',
      description:
        'An intelligent analytics platform that leverages machine learning to provide predictive insights and automate data-driven decision making processes.',
      image: '/project-4.jpg',
      technologies: ['Python', 'TensorFlow', 'React', 'FastAPI', 'Docker'],
      liveUrl: '#',
      githubUrl: '#',
    },
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Heading animation with enhanced effect
      gsap.fromTo(
        headingRef.current,
        { y: 60, opacity: 0, filter: 'blur(15px)' },
        {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 1,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
            toggleActions: 'play none none none',
          },
        }
      );

      // Cards entrance animation with 3D effect
      const cards = cardsRef.current?.querySelectorAll('.project-card');
      if (cards) {
        gsap.fromTo(
          cards,
          { rotateY: 25, x: 150, opacity: 0, scale: 0.8 },
          {
            rotateY: 0,
            x: 0,
            opacity: 1,
            scale: 1,
            duration: 1.2,
            stagger: 0.15,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 60%',
              toggleActions: 'play none none none',
            },
          }
        );
      }

      // Parallax effect for project images
      const images = cardsRef.current?.querySelectorAll('.project-image');
      images?.forEach((img) => {
        gsap.to(img, {
          yPercent: -10,
          ease: 'none',
          scrollTrigger: {
            trigger: img,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const goToSlide = (index: number) => {
    if (index < 0) index = projects.length - 1;
    if (index >= projects.length) index = 0;
    setCurrentIndex(index);

    // Animate slider with enhanced easing
    if (sliderRef.current) {
      gsap.to(sliderRef.current, {
        x: `-${index * 100}%`,
        duration: 1,
        ease: 'power4.out',
      });
    }

    // Update progress bar with animation
    if (progressRef.current) {
      gsap.to(progressRef.current, {
        width: `${((index + 1) / projects.length) * 100}%`,
        duration: 0.8,
        ease: 'power3.out',
      });
    }
  };

  const nextSlide = () => goToSlide(currentIndex + 1);
  const prevSlide = () => goToSlide(currentIndex - 1);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative min-h-screen w-full py-20 sm:py-32 lg:py-40 bg-gradient-to-b from-white via-gray-50 to-white overflow-hidden"
    >
      {/* Background elements */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-primary-purple/5 rounded-full blur-3xl -translate-y-1/2 pointer-events-none animate-morph" />
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-secondary-blue/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full px-6 sm:px-8 lg:px-16 xl:px-24">
        {/* Header */}
        <div ref={headingRef} className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-12 sm:mb-16 lg:mb-20">
          <div>
            <div className="flex items-center gap-4 mb-4">
              <Sparkles className="w-5 h-5 text-primary-purple" />
              <span className="text-primary-purple text-sm tracking-[0.2em] uppercase font-medium">Portfolio</span>
            </div>
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-light text-gray-900">
              Selected
              <span className="text-gradient-purple block sm:inline sm:ml-4">Works</span>
            </h2>
          </div>

          {/* Navigation Arrows - Desktop */}
          <div className="hidden sm:flex items-center gap-4 mt-6 sm:mt-0">
            <button
              onClick={prevSlide}
              className="p-4 bg-white shadow-lg rounded-full text-gray-500 hover:text-primary-purple hover:shadow-purple transition-all duration-300 hover:scale-110"
              aria-label="Previous project"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={nextSlide}
              className="p-4 bg-white shadow-lg rounded-full text-gray-500 hover:text-primary-purple hover:shadow-purple transition-all duration-300 hover:scale-110"
              aria-label="Next project"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Projects Slider */}
        <div className="relative overflow-hidden" ref={cardsRef}>
          <div
            ref={sliderRef}
            className="flex transition-transform"
            style={{ width: `${projects.length * 100}%` }}
          >
            {projects.map((project, index) => (
              <div
                key={project.id}
                className="project-card w-full px-2"
                style={{ width: `${100 / projects.length}%`, perspective: '1000px' }}
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                  {/* Image */}
                  <div className="relative group overflow-hidden rounded-2xl aspect-video lg:aspect-[4/3] shadow-lg hover:shadow-purple-lg transition-shadow duration-500">
                    <div className="project-image absolute inset-0">
                      <img
                        src={project.image}
                        alt={project.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    </div>
                    {/* Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-dark/80 via-dark/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center gap-4">
                      <a
                        href={project.liveUrl}
                        className="p-4 bg-white text-primary-purple rounded-full hover:bg-gradient-purple hover:text-white transition-all duration-300 hover:scale-110 shadow-lg"
                        aria-label="View live site"
                      >
                        <ExternalLink className="w-5 h-5" />
                      </a>
                      <a
                        href={project.githubUrl}
                        className="p-4 bg-white/20 text-white rounded-full hover:bg-white hover:text-primary-purple transition-all duration-300 hover:scale-110"
                        aria-label="View source code"
                      >
                        <Github className="w-5 h-5" />
                      </a>
                    </div>
                    {/* Category badge */}
                    <div className="absolute top-4 left-4 px-4 py-2 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium text-primary-purple shadow-sm">
                      {project.category}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="space-y-6">
                    <div>
                      <span className="text-gray-400 text-sm font-medium">
                        {String(index + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
                      </span>
                      <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl text-gray-900 mt-2 group-hover:text-primary-purple transition-colors">
                        {project.title}
                      </h3>
                    </div>

                    <p className="text-gray-600 text-base sm:text-lg leading-relaxed">
                      {project.description}
                    </p>

                    {/* Technologies */}
                    <div>
                      <span className="text-gray-400 text-sm uppercase tracking-wider mb-3 block font-medium">
                        Technologies
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {project.technologies.map((tech) => (
                          <span
                            key={tech}
                            className="px-4 py-2 bg-primary-purple/10 text-primary-purple rounded-full text-sm font-medium hover:bg-primary-purple hover:text-white transition-all duration-300 cursor-default"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Links */}
                    <div className="flex items-center gap-4 pt-4">
                      <a
                        href={project.liveUrl}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-purple text-white font-medium rounded-full hover:shadow-purple-lg hover:scale-105 transition-all duration-300"
                      >
                        View Project
                        <ExternalLink className="w-4 h-4" />
                      </a>
                      <a
                        href={project.githubUrl}
                        className="inline-flex items-center gap-2 px-6 py-3 border-2 border-primary-purple/20 text-primary-purple rounded-full hover:bg-primary-purple hover:text-white transition-all duration-300"
                      >
                        Source Code
                        <Github className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="flex sm:hidden items-center justify-center gap-4 mt-8">
          <button
            onClick={prevSlide}
            className="p-4 bg-white shadow-lg rounded-full text-gray-500 hover:text-primary-purple transition-all"
            aria-label="Previous project"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextSlide}
            className="p-4 bg-white shadow-lg rounded-full text-gray-500 hover:text-primary-purple transition-all"
            aria-label="Next project"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mt-12 sm:mt-16">
          <div className="h-1 bg-gray-200 rounded-full relative overflow-hidden">
            <div
              ref={progressRef}
              className="absolute top-0 left-0 h-full bg-gradient-purple rounded-full transition-all"
              style={{ width: `${(1 / projects.length) * 100}%` }}
            />
          </div>
          <div className="flex justify-between mt-4 text-sm text-gray-400 font-medium">
            <span>01</span>
            <span>{String(projects.length).padStart(2, '0')}</span>
          </div>
        </div>

        {/* Dot Indicators */}
        <div className="flex justify-center gap-3 mt-8">
          {projects.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-2 rounded-full transition-all duration-500 ${
                index === currentIndex
                  ? 'w-10 bg-gradient-purple'
                  : 'w-2 bg-gray-300 hover:bg-primary-purple/50'
              }`}
              aria-label={`Go to project ${index + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Projects;
