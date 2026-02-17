import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Github, Linkedin, Twitter } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const Hero = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<SVGSVGElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const subheadingRef = useRef<HTMLParagraphElement>(null);
  const scriptRef = useRef<HTMLSpanElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const socialsRef = useRef<HTMLDivElement>(null);
  const floatingShapesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Background zoom and unblur animation
      gsap.fromTo(
        bgRef.current,
        { scale: 1.3, filter: 'blur(15px)' },
        { scale: 1, filter: 'blur(0px)', duration: 2, ease: 'power3.out' }
      );

      // Floating shapes animation
      const shapes = floatingShapesRef.current?.querySelectorAll('.floating-shape');
      shapes?.forEach((shape, index) => {
        gsap.to(shape, {
          y: Math.sin(index) * 30,
          x: Math.cos(index) * 20,
          rotation: index * 45,
          duration: 4 + index,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

      // Frame SVG stroke draw animation
      if (frameRef.current) {
        const paths = frameRef.current.querySelectorAll('path');
        paths.forEach((path) => {
          const length = path.getTotalLength?.() || 1000;
          gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
          gsap.to(path, {
            strokeDashoffset: 0,
            duration: 2,
            delay: 0.3,
            ease: 'power3.out',
          });
        });
      }

      // Heading split character animation with stagger
      if (headingRef.current) {
        const text = headingRef.current.innerText;
        headingRef.current.innerHTML = text
          .split('')
          .map((char) => `<span class="inline-block">${char === ' ' ? '&nbsp;' : char}</span>`)
          .join('');
        
        gsap.fromTo(
          headingRef.current.querySelectorAll('span'),
          { y: '120%', opacity: 0, rotationX: -90 },
          {
            y: '0%',
            opacity: 1,
            rotationX: 0,
            duration: 1,
            stagger: 0.04,
            delay: 0.6,
            ease: 'power4.out',
          }
        );
      }

      // Subheading animation
      gsap.fromTo(
        subheadingRef.current,
        { y: 40, opacity: 0, filter: 'blur(10px)' },
        { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1, delay: 1, ease: 'power3.out' }
      );

      // Script text animation with glow
      gsap.fromTo(
        scriptRef.current,
        { opacity: 0, scale: 0.5, rotation: -10 },
        { opacity: 1, scale: 1, rotation: 0, duration: 1.2, delay: 1.2, ease: 'elastic.out(1, 0.5)' }
      );

      // CTA button animation with bounce
      gsap.fromTo(
        ctaRef.current,
        { scale: 0, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.8, delay: 1.5, ease: 'elastic.out(1, 0.3)' }
      );

      // Social links animation with stagger
      gsap.fromTo(
        socialsRef.current?.children || [],
        { x: -50, opacity: 0, rotation: -20 },
        {
          x: 0,
          opacity: 1,
          rotation: 0,
          duration: 0.6,
          stagger: 0.15,
          delay: 1.7,
          ease: 'power3.out',
        }
      );

      // Parallax scroll effect
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          if (contentRef.current) {
            gsap.set(contentRef.current, { y: self.progress * -150, opacity: 1 - self.progress * 0.5 });
          }
          if (bgRef.current) {
            gsap.set(bgRef.current, { y: self.progress * 80 });
          }
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative min-h-screen w-full overflow-hidden flex items-center justify-center bg-gradient-to-br from-white via-gray-50 to-primary-purple/5"
    >
      {/* Floating decorative shapes */}
      <div ref={floatingShapesRef} className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="floating-shape absolute top-20 left-10 w-20 h-20 bg-gradient-purple/10 rounded-full blur-xl animate-morph" />
        <div className="floating-shape absolute top-40 right-20 w-32 h-32 bg-secondary-blue/10 rounded-full blur-2xl animate-morph" style={{ animationDelay: '2s' }} />
        <div className="floating-shape absolute bottom-40 left-1/4 w-24 h-24 bg-accent-pink/10 rounded-full blur-xl animate-morph" style={{ animationDelay: '4s' }} />
        <div className="floating-shape absolute bottom-20 right-1/3 w-16 h-16 bg-gradient-purple/20 rounded-full blur-lg" />
      </div>

      {/* Background Image Layer */}
      <div
        ref={bgRef}
        className="absolute inset-0 w-full h-full"
        style={{ willChange: 'transform' }}
      >
        <img
          src="/hero-bg.jpg"
          alt="Hero background"
          className="w-full h-full object-cover opacity-10"
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/90 via-white/80 to-white" />
      </div>

      {/* Decorative Frame */}
      <svg
        ref={frameRef}
        className="absolute inset-4 sm:inset-8 lg:inset-16 w-[calc(100%-2rem)] sm:w-[calc(100%-4rem)] lg:w-[calc(100%-8rem)] h-[calc(100%-2rem)] sm:h-[calc(100%-4rem)] lg:h-[calc(100%-8rem)] pointer-events-none"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill="none"
      >
        <path
          d="M0 0 L20 0 M0 0 L0 20"
          stroke="url(#gradient1)"
          strokeWidth="0.3"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M100 0 L80 0 M100 0 L100 20"
          stroke="url(#gradient1)"
          strokeWidth="0.3"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M0 100 L20 100 M0 100 L0 80"
          stroke="url(#gradient1)"
          strokeWidth="0.3"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M100 100 L80 100 M100 100 L100 80"
          stroke="url(#gradient1)"
          strokeWidth="0.3"
          vectorEffect="non-scaling-stroke"
        />
        <defs>
          <linearGradient id="gradient1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#4f46e5" />
          </linearGradient>
        </defs>
      </svg>

      {/* Content Layer */}
      <div
        ref={contentRef}
        className="relative z-10 text-center px-6 max-w-5xl mx-auto"
        style={{ willChange: 'transform' }}
      >
        {/* Glass card effect */}
        <div className="glass-card rounded-3xl p-8 sm:p-12 lg:p-16 shadow-purple-lg hover:shadow-glow transition-shadow duration-500">
          {/* Pre-heading */}
          <p className="text-primary-purple text-sm sm:text-base tracking-[0.3em] uppercase mb-4 sm:mb-6 font-medium">
            Tech Lead & Full Stack Engineer
          </p>

          {/* Main Heading */}
          <h1
            ref={headingRef}
            className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl xl:text-9xl font-light text-gray-900 mb-4 overflow-hidden"
          >
            Hi, I&apos;m Pratyush
          </h1>

          {/* Script accent */}
          <span
            ref={scriptRef}
            className="font-script text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-gradient-purple block mb-6 sm:mb-8 animate-pulse-glow"
          >
            Chakra
          </span>

          {/* Subheading */}
          <p
            ref={subheadingRef}
            className="text-lg sm:text-xl md:text-2xl text-gray-600 font-light max-w-2xl mx-auto mb-8 sm:mb-10"
          >
            Building Scalable Solutions with 7+ Years of Excellence
          </p>

          {/* CTA Button */}
          <a
            ref={ctaRef}
            href="#projects"
            className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-purple text-white font-medium rounded-full hover:shadow-purple-lg hover:scale-105 transition-all duration-300 group magnetic-button animate-pulse-glow"
          >
            View My Work
            <ArrowDown className="w-5 h-5 group-hover:translate-y-1 transition-transform animate-bounce-subtle" />
          </a>
        </div>
      </div>

      {/* Social Links - Left Side */}
      <div
        ref={socialsRef}
        className="absolute left-6 sm:left-8 lg:left-16 bottom-20 sm:bottom-24 flex flex-col gap-4 z-20"
      >
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          className="p-3 bg-white shadow-lg rounded-full text-gray-500 hover:text-primary-purple hover:shadow-purple transition-all duration-300 hover:scale-110"
          aria-label="GitHub"
        >
          <Github className="w-5 h-5" />
        </a>
        <a
          href="https://linkedin.com/in/pratyush-chakra-115745136/"
          target="_blank"
          rel="noopener noreferrer"
          className="p-3 bg-white shadow-lg rounded-full text-gray-500 hover:text-primary-purple hover:shadow-purple transition-all duration-300 hover:scale-110"
          aria-label="LinkedIn"
        >
          <Linkedin className="w-5 h-5" />
        </a>
        <a
          href="https://twitter.com"
          target="_blank"
          rel="noopener noreferrer"
          className="p-3 bg-white shadow-lg rounded-full text-gray-500 hover:text-primary-purple hover:shadow-purple transition-all duration-300 hover:scale-110"
          aria-label="Twitter"
        >
          <Twitter className="w-5 h-5" />
        </a>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-20">
        <span className="text-xs text-gray-400 tracking-widest uppercase">Scroll</span>
        <div className="w-px h-12 bg-gradient-to-b from-primary-purple to-transparent animate-pulse" />
      </div>

      {/* Experience Badge */}
      <div className="absolute right-6 sm:right-8 lg:right-16 bottom-20 sm:bottom-24 z-20 text-right">
        <div className="glass-card px-6 py-4 rounded-2xl shadow-purple hover:shadow-purple-lg transition-shadow duration-300">
          <div className="text-5xl sm:text-6xl lg:text-7xl font-display text-gradient-purple">7+</div>
          <div className="text-sm text-gray-500 tracking-wider uppercase">Years Exp.</div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
