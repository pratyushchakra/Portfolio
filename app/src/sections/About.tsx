import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award, Briefcase, Users, Sparkles, MapPin } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const About = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const decorRef = useRef<HTMLDivElement>(null);

  const stats = [
    { icon: Award, value: 7, suffix: '+', label: 'Years Experience' },
    { icon: Briefcase, value: 10, suffix: '+', label: 'Projects Delivered' },
    { icon: Users, value: 5, suffix: '+', label: 'Clients Served' },
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Decorative elements floating animation
      const decorElements = decorRef.current?.querySelectorAll('.decor-element');
      decorElements?.forEach((el, index) => {
        gsap.to(el, {
          y: Math.sin(index * 1.5) * 20,
          x: Math.cos(index * 1.2) * 15,
          rotation: index * 30,
          duration: 3 + index * 0.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

      // Image mask reveal animation with enhanced effect
      gsap.fromTo(
        imageRef.current,
        { clipPath: 'circle(0% at 50% 50%)', opacity: 0 },
        {
          clipPath: 'circle(100% at 50% 50%)',
          opacity: 1,
          duration: 1.5,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 70%',
            toggleActions: 'play none none none',
          },
        }
      );

      // Image parallax scale
      const imgElement = imageRef.current?.querySelector('img');
      if (imgElement) {
        gsap.fromTo(
          imgElement,
          { scale: 1.3 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }

      // Heading animation with split words
      gsap.fromTo(
        headingRef.current,
        { x: -80, opacity: 0, filter: 'blur(20px)' },
        {
          x: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 1,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 60%',
            toggleActions: 'play none none none',
          },
        }
      );

      // Content paragraphs animation with stagger
      const paragraphs = contentRef.current?.querySelectorAll('p');
      if (paragraphs) {
        gsap.fromTo(
          paragraphs,
          { y: 40, opacity: 0, x: -20 },
          {
            y: 0,
            opacity: 1,
            x: 0,
            duration: 0.8,
            stagger: 0.2,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 50%',
              toggleActions: 'play none none none',
            },
          }
        );
      }

      // Stats counter animation with enhanced effect
      const statValues = statsRef.current?.querySelectorAll('.stat-value');
      statValues?.forEach((stat, index) => {
        const target = parseInt(stat.getAttribute('data-value') || '0');
        const obj = { value: 0 };
        
        gsap.to(obj, {
          value: target,
          duration: 2.5,
          delay: index * 0.2,
          ease: 'power2.out',
          onUpdate: () => {
            stat.textContent = Math.round(obj.value).toString();
          },
          scrollTrigger: {
            trigger: statsRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        });
      });

      // Stats items animation with 3D effect
      gsap.fromTo(
        statsRef.current?.children || [],
        { y: 50, opacity: 0, rotateX: -30 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 0.8,
          stagger: 0.15,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: statsRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative min-h-screen w-full py-20 sm:py-32 lg:py-40 bg-white overflow-hidden"
    >
      {/* Decorative floating elements */}
      <div ref={decorRef} className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="decor-element absolute top-20 right-1/4 w-16 h-16 bg-primary-purple/10 rounded-full blur-xl" />
        <div className="decor-element absolute bottom-40 left-10 w-24 h-24 bg-secondary-blue/10 rounded-full blur-2xl" />
        <div className="decor-element absolute top-1/2 right-10 w-12 h-12 bg-accent-pink/10 rounded-full blur-lg" />
      </div>

      {/* Background gradient */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary-purple/5 to-transparent pointer-events-none" />

      <div className="w-full px-6 sm:px-8 lg:px-16 xl:px-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Image Column */}
          <div className="lg:col-span-5 relative">
            <div
              ref={imageRef}
              className="relative aspect-[3/4] overflow-hidden rounded-3xl shadow-purple-lg hover:shadow-glow transition-shadow duration-500"
            >
              <img
                src="/profile.jpg"
                alt="Pratyush Chakra - Tech Lead & Full Stack Engineer"
                className="w-full h-full object-cover"
              />
              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-primary-purple/30 via-transparent to-transparent" />
            </div>

            {/* Floating badge */}
            <div className="absolute -bottom-6 -right-6 sm:bottom-8 sm:-right-8 bg-gradient-purple text-white p-5 sm:p-6 rounded-2xl shadow-purple-lg animate-float">
              <Sparkles className="w-6 h-6 mb-2" />
              <div className="text-3xl sm:text-4xl font-display font-bold">7+</div>
              <div className="text-xs sm:text-sm font-medium uppercase tracking-wider opacity-80">Years</div>
            </div>

            {/* Decorative line */}
            <svg
              className="absolute -top-8 -left-8 w-32 h-32 pointer-events-none"
              viewBox="0 0 100 100"
              fill="none"
            >
              <path
                d="M0 100 L0 0 L100 0"
                stroke="url(#gradient2)"
                strokeWidth="1"
                strokeDasharray="4 4"
                opacity="0.5"
              />
              <defs>
                <linearGradient id="gradient2" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#7c3aed" />
                  <stop offset="100%" stopColor="#4f46e5" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Content Column */}
          <div className="lg:col-span-7 lg:pl-12 xl:pl-20">
            {/* Section label */}
            <div className="flex items-center gap-4 mb-6">
              <span className="w-12 h-px bg-gradient-purple" />
              <span className="text-primary-purple text-sm tracking-[0.2em] uppercase font-medium">About Me</span>
            </div>

            {/* Heading */}
            <h2
              ref={headingRef}
              className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-light text-gray-900 mb-8"
            >
              Tech Lead &
              <span className="text-gradient-purple block">Full Stack Engineer</span>
            </h2>

            {/* Content */}
            <div ref={contentRef} className="space-y-4 text-gray-600 text-base sm:text-lg leading-relaxed mb-10">
              <p>
                Experienced Full Stack Software Engineer with 7+ years of success in designing 
                and scaling full-stack web applications and backend services. Based in Bangalore, 
                I specialize in building reliable, user-centric solutions and solving complex technical problems.
              </p>
              <p>
                Strong background in front-end (React, Next.js, Angular) and back-end (Node.js, 
                NestJS, Express) technologies. Proven record in system design, data aggregation, 
                microservices architecture, and agile development.
              </p>
              <p>
                Currently leading cross-functional teams at Falabella India, where I&apos;ve delivered 
                scalable solutions that reduced infrastructure costs by $2,500/month and improved 
                system performance by 40%.
              </p>
            </div>

            {/* Location */}
            <div className="flex items-center gap-2 text-gray-500 mb-8">
              <MapPin className="w-5 h-5 text-primary-purple" />
              <span>Bangalore, India</span>
            </div>

            {/* Signature */}
            <div className="mb-12">
              <span className="font-script text-4xl text-gradient-purple">Pratyush</span>
            </div>

            {/* Stats */}
            <div
              ref={statsRef}
              className="grid grid-cols-3 gap-6 sm:gap-8"
            >
              {stats.map((stat, index) => (
                <div 
                  key={index} 
                  className="text-center sm:text-left p-4 bg-gray-50 rounded-2xl hover:bg-primary-purple/5 hover:shadow-purple-sm transition-all duration-300 group"
                >
                  <stat.icon className="w-6 h-6 text-primary-purple mb-3 mx-auto sm:mx-0 group-hover:scale-110 transition-transform" />
                  <div className="flex items-baseline justify-center sm:justify-start gap-1">
                    <span
                      className="stat-value text-3xl sm:text-4xl lg:text-5xl font-display text-gray-900"
                      data-value={stat.value}
                    >
                      0
                    </span>
                    <span className="text-2xl sm:text-3xl font-display text-primary-purple">
                      {stat.suffix}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm text-gray-500 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
