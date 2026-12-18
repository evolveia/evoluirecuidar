import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  MessageCircle,
  HeartHandshake,
  Activity,
  Brain,
  MapPin,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CLINIC_INFO, HERO_SLIDES } from '../data/clinicData';

export function HeroCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});
  const dragStartX = useRef<number | null>(null);

  const totalSlides = HERO_SLIDES.length;

  const goTo = useCallback(
    (index: number) => {
      setActiveIndex(((index % totalSlides) + totalSlides) % totalSlides);
    },
    [totalSlides]
  );

  const nextSlide = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const prevSlide = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, totalSlides]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    dragStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (dragStartX.current === null) return;
    const deltaX = e.clientX - dragStartX.current;
    dragStartX.current = null;
    if (Math.abs(deltaX) > 48) {
      if (deltaX < 0) nextSlide();
      else prevSlide();
    }
  };

  const currentSlide = HERO_SLIDES[activeIndex];
  const isLightLeft = currentSlide.theme === 'light-left';

  return (
    <section id="inicio" aria-label="Destaques da Clínica" className="relative bg-white overflow-hidden">
      <div
        className="relative w-full min-h-[540px] sm:min-h-[580px] lg:aspect-[16/9] lg:max-h-[680px] select-none cursor-grab active:cursor-grabbing"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onFocusCapture={() => setIsPaused(true)}
        onBlurCapture={() => setIsPaused(false)}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        {/* Slide Photographic Backdrop */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0.25, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.25 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            {!imgErrors[currentSlide.id] ? (
              <img
                src={currentSlide.imageSrc}
                alt={currentSlide.imageAlt}
                loading={activeIndex === 0 ? 'eager' : 'lazy'}
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() =>
                  setImgErrors((prev) => ({ ...prev, [currentSlide.id]: true }))
                }
                className="w-full h-full object-cover"
                style={{ objectPosition: currentSlide.objectPosition }}
                draggable={false}
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#F1F7F6] via-white to-[#DCECE9]" />
            )}

            {/* Measured Contrast Scrim */}
            {isLightLeft ? (
              <>
                <div
                  aria-hidden="true"
                  className="hidden lg:block absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(90deg, #FFFFFF 0%, #FFFFFF 34%, rgba(255,255,255,0.93) 45%, rgba(255,255,255,0.38) 58%, rgba(255,255,255,0) 72%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="lg:hidden absolute inset-0 bg-gradient-to-t from-white via-white/92 to-white/30"
                />
              </>
            ) : (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#11242B]/95 via-[#1A343E]/82 to-[#1A343E]/30 lg:bg-gradient-to-r lg:from-[#11242B]/92 lg:via-[#1A343E]/74 lg:to-[#1A343E]/20"
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Foreground Content Container */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full min-h-[540px] sm:min-h-[580px] lg:min-h-0 flex items-end lg:items-center pb-20 pt-12 lg:py-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide.id + '-copy'}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-xl"
            >
              <p
                className={`text-xs sm:text-sm font-semibold tracking-wide mb-3 ${
                  isLightLeft ? 'text-[#1D645B]' : 'text-[#F49A87]'
                }`}
              >
                {currentSlide.kicker}
              </p>

              <h1
                className={`font-serif font-semibold leading-[1.12] tracking-tight text-3xl sm:text-4xl lg:text-[50px] mb-5 ${
                  isLightLeft ? 'text-[#1A343E]' : 'text-white'
                }`}
              >
                {currentSlide.title}
              </h1>

              <p
                className={`text-base sm:text-lg leading-relaxed mb-8 max-w-lg ${
                  isLightLeft ? 'text-[#4D6068]' : 'text-white/90'
                }`}
              >
                {currentSlide.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3.5">
                <a
                  href={currentSlide.primaryCtaTarget}
                  className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold shadow-sm hover:shadow-md transition-all duration-200 whitespace-nowrap shrink-0 ${
                    isLightLeft
                      ? 'bg-[#1A343E] text-white hover:bg-[#234552] border border-[#E56C53]/70'
                      : 'bg-[#E56C53] text-white hover:bg-[#D1573E]'
                  }`}
                >
                  <span>{currentSlide.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </a>

                {currentSlide.secondaryCtaLabel && currentSlide.secondaryCtaHref && (
                  <a
                    href={currentSlide.secondaryCtaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm sm:text-base font-semibold border transition-all duration-200 whitespace-nowrap shrink-0 ${
                      isLightLeft
                        ? 'border-[#1A343E]/25 text-[#1A343E] bg-white/90 hover:bg-[#F1F7F6] hover:border-[#42897F]'
                        : 'border-white/40 text-white bg-white/10 hover:bg-white/20 backdrop-blur-sm'
                    }`}
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{currentSlide.secondaryCtaLabel}</span>
                  </a>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Carousel Navigation Arrows & Pagination Dots */}
        <div className="absolute bottom-5 inset-x-0 z-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
            {/* Pagination Dots */}
            <div className="flex items-center gap-2.5" role="tablist" aria-label="Slides do banner">
              {HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Ir para slide ${idx + 1}: ${slide.title}`}
                    onClick={() => goTo(idx)}
                    className="p-1.5 -m-1.5 focus-visible:rounded-full"
                  >
                    <span
                      className={`block h-2.5 rounded-full transition-all duration-300 ${
                        isActive
                          ? 'w-8 bg-[#E56C53]'
                          : isLightLeft
                          ? 'w-2.5 bg-[#1A343E]/25 hover:bg-[#1A343E]/50'
                          : 'w-2.5 bg-white/45 hover:bg-white/80'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            {/* Prev / Next Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Slide anterior"
                className={`inline-flex items-center justify-center w-11 h-11 rounded-full border transition-colors ${
                  isLightLeft
                    ? 'border-[#1A343E]/20 bg-white/95 text-[#1A343E] hover:bg-[#F1F7F6] hover:border-[#42897F]'
                    : 'border-white/30 bg-[#1A343E]/70 text-white hover:bg-[#1A343E]/95 backdrop-blur-sm'
                }`}
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Próximo slide"
                className={`inline-flex items-center justify-center w-11 h-11 rounded-full border transition-colors ${
                  isLightLeft
                    ? 'border-[#1A343E]/20 bg-white/95 text-[#1A343E] hover:bg-[#F1F7F6] hover:border-[#42897F]'
                    : 'border-white/30 bg-[#1A343E]/70 text-white hover:bg-[#1A343E]/95 backdrop-blur-sm'
                }`}
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Clinical Trust Strip below Hero */}
      <div className="border-y border-[#1A343E]/10 bg-[#F1F7F6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm text-[#1A272C]">
          <div className="flex items-center gap-2.5">
            <Activity className="w-4 h-4 text-[#C44D35] shrink-0" aria-hidden="true" />
            <span className="font-medium">Fisioterapia Pediátrica e Motora</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Brain className="w-4 h-4 text-[#1D645B] shrink-0" aria-hidden="true" />
            <span className="font-medium">Autismo (TEA), Down e Neurodivergência</span>
          </div>
          <div className="flex items-center gap-2.5">
            <HeartHandshake className="w-4 h-4 text-[#C44D35] shrink-0" aria-hidden="true" />
            <span className="font-medium">Pediatria e Cuidado Familiar</span>
          </div>
          <div className="flex items-center gap-2.5 pr-16 sm:pr-0">
            <MapPin className="w-4 h-4 text-[#1D645B] shrink-0" aria-hidden="true" />
            <span className="font-medium">{CLINIC_INFO.citiesSummary}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
