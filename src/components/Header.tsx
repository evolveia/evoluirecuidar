import { useEffect, useState } from 'react';
import { Menu, X, Phone, MapPin, CalendarCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CLINIC_INFO } from '../data/clinicData';

const NAV_LINKS = [
  { label: 'Sobre', href: '#sobre' },
  { label: 'Serviços', href: '#servicos' },
  { label: 'Profissionais', href: '#profissionais' },
  { label: 'Unidades', href: '#unidades' },
  { label: 'Contato', href: '#contato' },
];

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <>
      {/* Top Utility Contact Strip */}
      <div className="bg-[#1A343E] text-white/90 text-xs border-b border-[#42897F]/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0 truncate">
            <a
              href={`https://wa.me/${CLINIC_INFO.whatsappNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#F49A87] transition-colors whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-[#E56C53] shrink-0" aria-hidden="true" />
              <span className="tabular-nums">WhatsApp: {CLINIC_INFO.whatsappDisplay}</span>
            </a>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">|</span>
            <a
              href={CLINIC_INFO.landlineHref}
              className="hidden sm:inline-flex items-center gap-1.5 hover:text-[#F49A87] transition-colors whitespace-nowrap tabular-nums"
            >
              <span>Fixo: {CLINIC_INFO.landlineDisplay}</span>
            </a>
            <span className="hidden md:inline text-white/30" aria-hidden="true">|</span>
            <span className="hidden md:inline-flex items-center gap-1.5 whitespace-nowrap">
              <MapPin className="w-3.5 h-3.5 text-[#43A095] shrink-0" aria-hidden="true" />
              <span>{CLINIC_INFO.citiesSummary}</span>
            </span>
          </div>
          <span className="hidden lg:inline text-white/80 whitespace-nowrap">
            Fisioterapia · TEA · Síndrome de Down · Neurodivergência · Pediatria
          </span>
        </div>
      </div>

      {/* Main Sticky 3-Zone Header */}
      <header
        className={`sticky top-0 z-40 transition-all duration-200 border-b ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md border-[#1A343E]/12 shadow-sm'
            : 'bg-white border-[#1A343E]/10'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[72px] lg:h-[82px] flex items-center justify-between gap-6 lg:gap-8">
          {/* Zone 1: Official Brand Logo */}
          <a
            href="#inicio"
            className="flex items-center shrink-0 focus-visible:rounded-md"
            aria-label="Clínica Evoluir & Cuidar — Clínica Multidisciplinar"
          >
            <img
              src={CLINIC_INFO.logoSrc}
              alt="Clínica Evoluir & Cuidar — Clínica Multidisciplinar"
              decoding="async"
              className="h-10 sm:h-11 lg:h-[52px] w-auto object-contain select-none"
              referrerPolicy="no-referrer"
            />
          </a>

          {/* Zone 2: Center Single-Line Navigation */}
          <nav
            aria-label="Navegação principal"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#1A272C]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="relative py-1 whitespace-nowrap shrink-0 hover:text-[#1D645B] transition-colors duration-150 group"
              >
                <span>{link.label}</span>
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-[#E56C53] scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left rounded-full"
                />
              </a>
            ))}
          </nav>

          {/* Zone 3: Primary Action + Mobile Burger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#contato"
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#1A343E] rounded-lg shadow-xs hover:bg-[#234552] border border-[#E56C53]/65 hover:border-[#E56C53] active:scale-[0.98] transition-all duration-200 whitespace-nowrap shrink-0"
            >
              <CalendarCheck className="w-4 h-4 text-[#E56C53] shrink-0" aria-hidden="true" />
              <span>Agendar Avaliação</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#1A343E]/18 text-[#1A343E] hover:bg-[#F1F7F6] transition-colors"
              aria-label="Abrir menu de navegação"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Mobile Slide-In Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu de navegação"
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-50 bg-white flex flex-col justify-between p-6 lg:hidden"
          >
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-[#1A343E]/10">
                <img
                  src={CLINIC_INFO.logoSrc}
                  alt="Clínica Evoluir & Cuidar"
                  loading="lazy"
                  decoding="async"
                  className="h-10 w-auto object-contain"
                  referrerPolicy="no-referrer"
                />
                <button
                  type="button"
                  onClick={closeMenu}
                  className="inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#1A343E]/18 text-[#1A343E] hover:bg-[#F1F7F6] transition-colors"
                  aria-label="Fechar menu"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Menu móvel" className="mt-8 flex flex-col gap-2">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    className="py-3.5 px-4 rounded-xl text-lg font-medium text-[#1A272C] hover:bg-[#F1F7F6] hover:text-[#1D645B] transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="pt-6 border-t border-[#1A343E]/10 space-y-4">
              <div className="text-sm text-[#4D6068] space-y-1">
                <p className="font-semibold text-[#1A343E]">{CLINIC_INFO.citiesSummary}</p>
                <p className="tabular-nums">WhatsApp: {CLINIC_INFO.whatsappDisplay}</p>
                <p className="tabular-nums">Telefone Fixo: {CLINIC_INFO.landlineDisplay}</p>
              </div>
              <a
                href="#contato"
                onClick={closeMenu}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-base font-semibold text-white bg-[#1A343E] border border-[#E56C53]/70 rounded-xl shadow-sm"
              >
                <CalendarCheck className="w-5 h-5 text-[#E56C53]" aria-hidden="true" />
                <span>Agendar Avaliação</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
