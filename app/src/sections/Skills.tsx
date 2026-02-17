import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles, Zap, Code2, Database, Cloud, Wrench } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface Skill {
  name: string;
  level: number;
  category: string;
}

const Skills = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const skillsRef = useRef<HTMLDivElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  const skills: Skill[] = [
    { name: 'JavaScript', level: 95, category: 'Languages' },
    { name: 'TypeScript', level: 90, category: 'Languages' },
    { name: 'SQL', level: 85, category: 'Languages' },
    { name: 'ReactJS', level: 95, category: 'Frontend' },
    { name: 'NextJS', level: 88, category: 'Frontend' },
    { name: 'Angular', level: 80, category: 'Frontend' },
    { name: 'React Native', level: 75, category: 'Frontend' },
    { name: 'Node.js', level: 92, category: 'Backend' },
    { name: 'NestJS', level: 85, category: 'Backend' },
    { name: 'Express.js', level: 90, category: 'Backend' },
    { name: 'GraphQL', level: 82, category: 'Backend' },
    { name: 'MongoDB', level: 88, category: 'Database' },
    { name: 'Redis', level: 85, category: 'Database' },
    { name: 'MySQL', level: 80, category: 'Database' },
    { name: 'GCP', level: 82, category: 'Cloud' },
    { name: 'Kubernetes', level: 78, category: 'Cloud' },
    { name: 'Firebase', level: 85, category: 'Cloud' },
    { name: 'Docker', level: 80, category: 'DevOps' },
    { name: 'Git', level: 90, category: 'Tools' },
    { name: 'Jest', level: 82, category: 'Tools' },
    { name: 'Storybook', level: 78, category: 'Tools' },
    { name: 'Postman', level: 88, category: 'Tools' },
  ];

  const categories = [
    { name: 'Languages', icon: Code2 },
    { name: 'Frontend', icon: Zap },
    { name: 'Backend', icon: Code2 },
    { name: 'Database', icon: Database },
    { name: 'Cloud', icon: Cloud },
    { name: 'DevOps', icon: Wrench },
    { name: 'Tools', icon: Wrench },
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Heading animation
      gsap.fromTo(
        headingRef.current,
        { y: 50, opacity: 0, filter: 'blur(10px)' },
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

      // Orbit rings animation
      const orbits = orbitRef.current?.querySelectorAll('.orbit-ring');
      orbits?.forEach((orbit, index) => {
        gsap.to(orbit, {
          rotation: index % 2 === 0 ? 360 : -360,
          duration: 25 + index * 10,
          repeat: -1,
          ease: 'none',
        });
      });

      // Skill nodes pop-in animation with enhanced effect
      const skillNodes = skillsRef.current?.querySelectorAll('.skill-node');
      if (skillNodes) {
        gsap.fromTo(
          skillNodes,
          { scale: 0, opacity: 0, rotation: -20 },
          {
            scale: 1,
            opacity: 1,
            rotation: 0,
            duration: 0.6,
            stagger: {
              each: 0.03,
              from: 'random',
            },
            ease: 'elastic.out(1, 0.5)',
            scrollTrigger: {
              trigger: skillsRef.current,
              start: 'top 70%',
              toggleActions: 'play none none none',
            },
          }
        );
      }

      // Floating animation for skill nodes with varied timing
      skillNodes?.forEach((node, index) => {
        gsap.to(node, {
          y: Math.sin(index * 0.8) * 12,
          x: Math.cos(index * 0.6) * 8,
          duration: 2.5 + index * 0.2,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

      // Progress bars animation with glow effect
      const progressBars = progressRef.current?.querySelectorAll('.skill-progress');
      progressBars?.forEach((bar, index) => {
        const target = bar.getAttribute('data-level') || '0';
        gsap.fromTo(
          bar,
          { width: '0%', opacity: 0 },
          {
            width: `${target}%`,
            opacity: 1,
            duration: 1.5,
            delay: index * 0.08,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: bar,
              start: 'top 85%',
              toggleActions: 'play none none none',
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Languages: 'from-amber-500 to-orange-500',
      Frontend: 'from-blue-500 to-cyan-500',
      Backend: 'from-green-500 to-emerald-500',
      Database: 'from-purple-500 to-violet-500',
      Cloud: 'from-orange-500 to-red-500',
      DevOps: 'from-pink-500 to-rose-500',
      Tools: 'from-gray-500 to-slate-500',
    };
    return colors[category] || 'from-primary-purple to-secondary-blue';
  };

  const getCategoryBg = (category: string) => {
    const colors: Record<string, string> = {
      Languages: 'bg-amber-500/10 border-amber-500/20',
      Frontend: 'bg-blue-500/10 border-blue-500/20',
      Backend: 'bg-green-500/10 border-green-500/20',
      Database: 'bg-purple-500/10 border-purple-500/20',
      Cloud: 'bg-orange-500/10 border-orange-500/20',
      DevOps: 'bg-pink-500/10 border-pink-500/20',
      Tools: 'bg-gray-500/10 border-gray-500/20',
    };
    return colors[category] || 'bg-primary-purple/10 border-primary-purple/20';
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="relative min-h-screen w-full py-20 sm:py-32 lg:py-40 bg-white overflow-hidden"
    >
      {/* Background orbits */}
      <div
        ref={orbitRef}
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
      >
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="orbit-ring absolute rounded-full border border-primary-purple/10"
            style={{
              width: `${i * 280}px`,
              height: `${i * 280}px`,
            }}
          />
        ))}
      </div>

      {/* Gradient overlays */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-purple/5 rounded-full blur-3xl pointer-events-none animate-morph" />
      <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-secondary-blue/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full px-6 sm:px-8 lg:px-16 xl:px-24 relative z-10">
        {/* Header */}
        <div ref={headingRef} className="text-center mb-16 sm:mb-20 lg:mb-24">
          <div className="flex items-center justify-center gap-4 mb-4">
            <Sparkles className="w-5 h-5 text-primary-purple" />
            <span className="text-primary-purple text-sm tracking-[0.2em] uppercase font-medium">Expertise</span>
            <Sparkles className="w-5 h-5 text-primary-purple" />
          </div>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-light text-gray-900">
            My
            <span className="text-gradient-purple ml-4">Toolkit</span>
          </h2>
          <p className="text-gray-500 text-lg mt-6 max-w-2xl mx-auto">
            Technologies I use to build scalable, high-performance applications
          </p>
        </div>

        {/* Skills Grid */}
        <div ref={skillsRef} className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Skill Nodes - Visual Representation */}
          <div className="relative">
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {skills.map((skill, index) => (
                <div
                  key={skill.name}
                  className="skill-node group relative"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div
                    className={`aspect-square rounded-xl ${getCategoryBg(
                      skill.category
                    )} border flex flex-col items-center justify-center p-3 hover:border-primary-purple/50 hover:shadow-purple transition-all duration-300 cursor-pointer hover:scale-105`}
                  >
                    <span className="text-gray-700 font-medium text-xs sm:text-sm text-center group-hover:text-primary-purple transition-colors leading-tight">
                      {skill.name}
                    </span>
                    <span className="text-primary-purple text-xs mt-1 font-bold">{skill.level}%</span>
                  </div>
                  
                  {/* Tooltip */}
                  <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-gray-900 text-white rounded-lg text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none z-20 shadow-lg">
                    {skill.category}
                    <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 rotate-45" />
                  </div>
                </div>
              ))}
            </div>

            {/* Category legend */}
            <div className="mt-8 flex flex-wrap gap-2 justify-center">
              {categories.map((category) => (
                <div
                  key={category.name}
                  className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-full hover:bg-primary-purple/10 transition-colors cursor-default"
                >
                  <category.icon className="w-3 h-3 text-primary-purple" />
                  <div
                    className={`w-2 h-2 rounded-full bg-gradient-to-r ${getCategoryColor(
                      category.name
                    )}`}
                  />
                  <span className="text-xs text-gray-600">{category.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Skill Bars - Detailed View */}
          <div ref={progressRef} className="space-y-4">
            <h3 className="font-display text-2xl text-gray-900 mb-6 flex items-center gap-2">
              <Zap className="w-6 h-6 text-primary-purple" />
              Proficiency Levels
            </h3>
            {skills.slice(0, 10).map((skill) => (
              <div key={skill.name} className="space-y-1.5 group">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 font-medium text-sm group-hover:text-primary-purple transition-colors">{skill.name}</span>
                  <span className="text-primary-purple text-sm font-bold">{skill.level}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="skill-progress h-full bg-gradient-purple rounded-full relative"
                    data-level={skill.level}
                    style={{ width: '0%' }}
                  >
                    <div className="absolute inset-0 bg-white/30 animate-shimmer" />
                  </div>
                </div>
              </div>
            ))}

            {/* Additional info */}
            <div className="mt-10 p-6 bg-gradient-to-br from-primary-purple/5 to-secondary-blue/5 border border-primary-purple/10 rounded-2xl hover:shadow-purple transition-shadow duration-300">
              <h4 className="font-display text-xl text-gray-900 mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary-purple" />
                Always Learning
              </h4>
              <p className="text-gray-600 text-sm leading-relaxed">
                Technology evolves rapidly, and so do I. I&apos;m constantly exploring new
                frameworks, tools, and methodologies to stay at the forefront of web
                development. Currently diving deeper into cloud-native architectures and 
                AI/ML integration.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
