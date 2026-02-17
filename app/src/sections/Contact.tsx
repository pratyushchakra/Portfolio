import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Mail, Phone, MapPin, Send, CheckCircle, Loader2, Sparkles, MessageCircle, Linkedin } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const Contact = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const decorRef = useRef<HTMLDivElement>(null);

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const contactInfo = [
    { icon: Mail, label: 'Email', value: 'pratyushkumarchakra@gmail.com', href: 'mailto:pratyushkumarchakra@gmail.com' },
    { icon: Phone, label: 'Phone', value: '+91 7205763936', href: 'tel:+917205763936' },
    { icon: MapPin, label: 'Location', value: 'Bangalore, India', href: '#' },
    { icon: Linkedin, label: 'LinkedIn', value: 'pratyush-chakra', href: 'https://linkedin.com/in/pratyush-chakra-115745136/' },
  ];

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Decorative floating elements
      const decorElements = decorRef.current?.querySelectorAll('.decor-element');
      decorElements?.forEach((el, index) => {
        gsap.to(el, {
          y: Math.sin(index) * 25,
          x: Math.cos(index) * 15,
          duration: 4 + index,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
      });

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

      // Info cards animation with 3D effect
      gsap.fromTo(
        infoRef.current?.children || [],
        { x: -50, opacity: 0, rotateY: -30 },
        {
          x: 0,
          opacity: 1,
          rotateY: 0,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: infoRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );

      // Form fields animation with enhanced stagger
      const formFields = formRef.current?.querySelectorAll('.form-field');
      if (formFields) {
        gsap.fromTo(
          formFields,
          { y: 60, opacity: 0, x: 30 },
          {
            y: 0,
            opacity: 1,
            x: 0,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power4.out',
            scrollTrigger: {
              trigger: formRef.current,
              start: 'top 80%',
              toggleActions: 'play none none none',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate form submission
    await new Promise((resolve) => setTimeout(resolve, 2000));

    setIsSubmitting(false);
    setIsSubmitted(true);

    // Reset after showing success
    setTimeout(() => {
      setIsSubmitted(false);
      setFormState({ name: '', email: '', message: '' });
    }, 3000);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormState((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="relative min-h-screen w-full py-20 sm:py-32 lg:py-40 bg-gradient-to-b from-white via-gray-50 to-white overflow-hidden"
    >
      {/* Decorative elements */}
      <div ref={decorRef} className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="decor-element absolute top-20 right-1/4 w-20 h-20 bg-primary-purple/10 rounded-full blur-xl" />
        <div className="decor-element absolute bottom-40 left-10 w-28 h-28 bg-secondary-blue/10 rounded-full blur-2xl" />
        <div className="decor-element absolute top-1/3 right-10 w-14 h-14 bg-accent-pink/10 rounded-full blur-lg" />
      </div>

      {/* Background elements */}
      <div className="absolute top-1/4 right-0 w-96 h-96 bg-primary-purple/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-64 h-64 bg-secondary-blue/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full px-6 sm:px-8 lg:px-16 xl:px-24 relative z-10">
        {/* Header */}
        <div ref={headingRef} className="text-center mb-16 sm:mb-20">
          <div className="flex items-center justify-center gap-4 mb-4">
            <MessageCircle className="w-5 h-5 text-primary-purple" />
            <span className="text-primary-purple text-sm tracking-[0.2em] uppercase font-medium">Get In Touch</span>
            <MessageCircle className="w-5 h-5 text-primary-purple" />
          </div>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-light text-gray-900">
            Let&apos;s Create
            <span className="text-gradient-purple ml-4">Together</span>
          </h2>
          <p className="text-gray-500 text-lg mt-6 max-w-2xl mx-auto">
            Have a project in mind? I&apos;d love to hear about it. Let&apos;s discuss how we can
            bring your vision to life.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16 max-w-7xl mx-auto">
          {/* Contact Info - Left Side */}
          <div ref={infoRef} className="lg:col-span-2 space-y-6">
            <div>
              <h3 className="font-display text-2xl text-gray-900 mb-6">Contact Information</h3>
              <p className="text-gray-600 leading-relaxed">
                Feel free to reach out through any of these channels. I&apos;m always open to
                discussing new projects, creative ideas, or opportunities to be part of
                your vision.
              </p>
            </div>

            {/* Contact cards */}
            <div className="space-y-4">
              {contactInfo.map((item, index) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.label === 'LinkedIn' ? '_blank' : undefined}
                  rel={item.label === 'LinkedIn' ? 'noopener noreferrer' : undefined}
                  className="flex items-center gap-4 p-5 bg-white shadow-lg rounded-2xl hover:shadow-purple hover:border-primary-purple/30 border border-transparent transition-all duration-300 group hover:-translate-y-1"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="p-3 bg-primary-purple/10 rounded-xl group-hover:bg-primary-purple group-hover:scale-110 transition-all duration-300">
                    <item.icon className="w-5 h-5 text-primary-purple group-hover:text-white transition-colors" />
                  </div>
                  <div>
                    <span className="text-gray-400 text-sm block">{item.label}</span>
                    <span className="text-gray-700 font-medium group-hover:text-primary-purple transition-colors">
                      {item.value}
                    </span>
                  </div>
                </a>
              ))}
            </div>

            {/* Availability badge */}
            <div className="p-5 bg-gradient-to-r from-green-500/10 to-green-600/10 border border-green-500/20 rounded-2xl">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse" />
                <span className="text-green-600 font-medium">Open to new opportunities</span>
              </div>
              <p className="text-gray-500 text-sm mt-2">
                Currently looking for senior/lead engineering roles
              </p>
            </div>
          </div>

          {/* Contact Form - Right Side */}
          <div className="lg:col-span-3">
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="space-y-6 bg-white p-8 sm:p-10 rounded-3xl shadow-lg"
            >
              {/* Name Field */}
              <div className="form-field relative">
                <label
                  htmlFor="name"
                  className={`absolute left-0 transition-all duration-300 ${
                    focusedField === 'name' || formState.name
                      ? '-top-6 text-sm text-primary-purple font-medium'
                      : 'top-4 text-gray-400'
                  }`}
                >
                  Your Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formState.name}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('name')}
                  onBlur={() => setFocusedField(null)}
                  required
                  className="w-full bg-transparent border-b-2 border-gray-200 focus:border-primary-purple py-4 text-gray-700 outline-none transition-colors"
                />
                <div
                  className={`absolute bottom-0 left-0 h-0.5 bg-gradient-purple transition-all duration-500 ${
                    focusedField === 'name' ? 'w-full' : 'w-0'
                  }`}
                />
              </div>

              {/* Email Field */}
              <div className="form-field relative">
                <label
                  htmlFor="email"
                  className={`absolute left-0 transition-all duration-300 ${
                    focusedField === 'email' || formState.email
                      ? '-top-6 text-sm text-primary-purple font-medium'
                      : 'top-4 text-gray-400'
                  }`}
                >
                  Your Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formState.email}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('email')}
                  onBlur={() => setFocusedField(null)}
                  required
                  className="w-full bg-transparent border-b-2 border-gray-200 focus:border-primary-purple py-4 text-gray-700 outline-none transition-colors"
                />
                <div
                  className={`absolute bottom-0 left-0 h-0.5 bg-gradient-purple transition-all duration-500 ${
                    focusedField === 'email' ? 'w-full' : 'w-0'
                  }`}
                />
              </div>

              {/* Message Field */}
              <div className="form-field relative">
                <label
                  htmlFor="message"
                  className={`absolute left-0 transition-all duration-300 ${
                    focusedField === 'message' || formState.message
                      ? '-top-6 text-sm text-primary-purple font-medium'
                      : 'top-4 text-gray-400'
                  }`}
                >
                  Your Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formState.message}
                  onChange={handleChange}
                  onFocus={() => setFocusedField('message')}
                  onBlur={() => setFocusedField(null)}
                  required
                  rows={5}
                  className="w-full bg-transparent border-b-2 border-gray-200 focus:border-primary-purple py-4 text-gray-700 outline-none transition-colors resize-none"
                />
                <div
                  className={`absolute bottom-0 left-0 h-0.5 bg-gradient-purple transition-all duration-500 ${
                    focusedField === 'message' ? 'w-full' : 'w-0'
                  }`}
                />
              </div>

              {/* Submit Button */}
              <div className="form-field pt-6">
                <button
                  type="submit"
                  disabled={isSubmitting || isSubmitted}
                  className={`relative w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-full font-medium transition-all duration-500 overflow-hidden ${
                    isSubmitted
                      ? 'bg-green-500 text-white'
                      : 'bg-gradient-purple text-white hover:shadow-purple-lg hover:scale-105'
                  }`}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Sending...
                    </>
                  ) : isSubmitted ? (
                    <>
                      <CheckCircle className="w-5 h-5" />
                      Message Sent!
                    </>
                  ) : (
                    <>
                      Send Message
                      <Send className="w-5 h-5" />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Privacy note */}
            <p className="text-gray-400 text-sm mt-6 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              Your information is secure and will never be shared with third parties.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
