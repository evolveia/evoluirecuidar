import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, X, CalendarCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { MEDICAL_SERVICES, MedicalService, ServiceIconType } from '../data/clinicData';

interface ServicesSectionProps {
  onSelectServiceForBooking: (serviceValue: string) => void;
}

function ServiceLineIcon({ type }: { type: ServiceIconType }) {
  switch (type) {
    case 'physiotherapy':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" aria-hidden="true">
          <circle cx="20" cy="11" r="3.2" stroke="#1A343E" strokeWidth="1.75" />
          <path
            d="M12 20.5C14.5 17.5 17 16.5 20 16.5C23 16.5 25.5 17.5 28 20.5"
            stroke="#42897F"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M20 16.5V25.5M20 25.5L14.5 31.5M20 25.5L25.5 31.5"
            stroke="#1A343E"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="11.5" cy="21.5" r="1.5" fill="#E56C53" />
          <circle cx="28.5" cy="21.5" r="1.5" fill="#E56C53" />
        </svg>
      );
    case 'tea':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" aria-hidden="true">
          <path
            d="M10.5 22.5C10.5 16.5 14.8 11 20 11C25.2 11 29.5 16.5 29.5 22.5C29.5 27.5 25.4 30.5 20 30.5C14.6 30.5 10.5 27.5 10.5 22.5Z"
            stroke="#1A343E"
            strokeWidth="1.75"
          />
          <path
            d="M16 20.5C16 18.3 17.8 16.5 20 16.5C22.2 16.5 24 18.3 24 20.5C24 22.7 22.2 24.5 20 24.5"
            stroke="#E56C53"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <circle cx="20" cy="27" r="1.3" fill="#42897F" />
        </svg>
      );
    case 'down-neuro':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" aria-hidden="true">
          <path
            d="M12.5 27.5C10.2 24 10 19 12.5 15.2C14.5 12.1 17.6 10.5 20 10.5C22.4 10.5 25.5 12.1 27.5 15.2C30 19 29.8 24 27.5 27.5"
            stroke="#42897F"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M20 13.5V29.5M14.5 20.5L20 26L25.5 20.5"
            stroke="#1A343E"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="20" cy="10.5" r="2" fill="#E56C53" />
        </svg>
      );
    case 'pediatrics':
      return (
        <svg viewBox="0 0 40 40" fill="none" className="w-10 h-10" aria-hidden="true">
          <path
            d="M13 10V16.5C13 20.4 16.1 23.5 20 23.5C23.9 23.5 27 20.4 27 16.5V10"
            stroke="#1A343E"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <path
            d="M20 23.5V27.5C20 30 22 32 24.5 32C27 32 29 30 29 27.5V24.5"
            stroke="#42897F"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <circle cx="29" cy="22" r="2.3" stroke="#E56C53" strokeWidth="1.75" />
          <path d="M11 10H15M25 10H29" stroke="#1A343E" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
  }
}

export function ServicesSection({ onSelectServiceForBooking }: ServicesSectionProps) {
  const [selectedService, setSelectedService] = useState<MedicalService | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!selectedService) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedService(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedService]);

  const handleScheduleFromDrawer = (service: MedicalService) => {
    onSelectServiceForBooking(service.bookingValue);
    setSelectedService(null);
    const el = document.getElementById('contato');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="servicos" className="py-20 lg:py-28 bg-white border-t border-[#1A343E]/10 scroll-mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl mb-12 lg:mb-16">
          <p className="text-sm font-semibold text-[#C44D35] tracking-wide mb-3">
            Especialidades e Terapias · Cuidado Multidisciplinar
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A343E] leading-tight">
            Fisioterapia, Autismo (TEA), Síndrome de Down, Neurodivergência e Pediatria
          </h2>
          <p className="mt-4 text-base sm:text-lg text-[#4D6068] leading-relaxed">
            Selecione qualquer área de atendimento abaixo para conhecer as abordagens clínicas, indicações e agendar sua avaliação diretamente pelo WhatsApp.
          </p>
        </div>

        {/* Asymmetric Editorial Bento Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {MEDICAL_SERVICES.map((service, index) => {
            const spanClass =
              index === 0 || index === 3 ? 'lg:col-span-7' : 'lg:col-span-5';
            const surfaceClass = service.featured
              ? 'bg-[#F1F7F6] border-[#42897F]/35'
              : 'bg-[#F1F7F6]/65 border-[#1A343E]/12';

            return (
              <motion.article
                key={service.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: index * 0.06,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className={`${spanClass}`}
              >
                <button
                  type="button"
                  onClick={() => setSelectedService(service)}
                  className={`group w-full h-full text-left rounded-2xl border overflow-hidden ${surfaceClass} hover:bg-white hover:border-[#E56C53] hover:-translate-y-1 hover:shadow-lg transition-all duration-200 flex flex-col justify-between`}
                >
                  <div className="w-full">
                    {/* Dedicated Service Photography Header */}
                    <div className="relative h-56 sm:h-64 w-full overflow-hidden bg-[#F1F7F6] border-b border-[#1A343E]/10">
                      {!failedImages[service.id] ? (
                        <img
                          src={service.imageSrc}
                          alt={service.imageAlt}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [service.id]: true }))
                          }
                          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#F1F7F6] to-white">
                          <ServiceLineIcon type={service.icon} />
                        </div>
                      )}
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#1A343E]/25 to-transparent pointer-events-none"
                      />
                    </div>

                    <div className="p-6 sm:p-8 pb-5">
                      <div className="flex items-center justify-between gap-4">
                        <div className="w-12 h-12 rounded-xl bg-white border border-[#1A343E]/12 flex items-center justify-center shrink-0 group-hover:border-[#E56C53] transition-colors">
                          <ServiceLineIcon type={service.icon} />
                        </div>
                        <span className="text-xs font-semibold tabular-nums text-[#1D645B] tracking-wider">
                          {service.number} · {service.category}
                        </span>
                      </div>

                      <div className="mt-5">
                        <p className="text-xs font-medium text-[#4D6068] mb-1.5">
                          {service.audience}
                        </p>
                        <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#1A343E] group-hover:text-[#1D645B] transition-colors">
                          {service.title}
                        </h3>
                        <p className="mt-3 text-sm sm:text-base text-[#4D6068] leading-relaxed">
                          {service.shortDescription}
                        </p>
                        <p className="mt-3 text-xs sm:text-sm font-medium text-[#1A272C]/80">
                          {service.highlights.join(' · ')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 sm:px-8 pb-6 sm:pb-8">
                    <div className="pt-4 border-t border-[#1A343E]/10 flex items-center justify-between text-sm font-semibold text-[#1A343E] group-hover:text-[#C44D35] transition-colors">
                      <span>Ver detalhes e agendar</span>
                      <ArrowUpRight
                        className="w-4 h-4 text-[#E56C53] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                </button>
              </motion.article>
            );
          })}
        </div>
      </div>

      {/* Interactive Service Preview Drawer */}
      <AnimatePresence>
        {selectedService && (
          <div className="fixed inset-0 z-50 flex items-center justify-end bg-[#11242B]/55 backdrop-blur-xs">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="service-drawer-title"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-xl h-full bg-white shadow-2xl overflow-y-auto p-6 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#1A343E]/10">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-[#F1F7F6] border border-[#42897F]/35 flex items-center justify-center shrink-0">
                      <ServiceLineIcon type={selectedService.icon} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-[#1D645B]">
                        {selectedService.number} · {selectedService.audience}
                      </p>
                      <h3
                        id="service-drawer-title"
                        className="font-serif text-2xl font-semibold text-[#1A343E]"
                      >
                        {selectedService.title}
                      </h3>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedService(null)}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#1A343E]/15 text-[#1A343E] hover:bg-[#F1F7F6] transition-colors shrink-0"
                    aria-label="Fechar detalhes do serviço"
                  >
                    <X className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-6 space-y-7">
                  {!failedImages[selectedService.id] && (
                    <div className="aspect-[16/9] w-full rounded-xl overflow-hidden border border-[#1A343E]/10 bg-[#F1F7F6]">
                      <img
                        src={selectedService.imageSrc}
                        alt={selectedService.imageAlt}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  )}

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#C44D35] mb-2">
                      Visão Geral do Atendimento
                    </h4>
                    <p className="text-base text-[#4D6068] leading-relaxed">
                      {selectedService.fullDescription}
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#C44D35] mb-3">
                      Indicações e Objetivos Clínicos
                    </h4>
                    <ul className="space-y-2.5">
                      {selectedService.indications.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm sm:text-base text-[#1A272C]"
                        >
                          <Check
                            className="w-4 h-4 text-[#E56C53] shrink-0 mt-1"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-5 rounded-xl bg-[#F1F7F6] border border-[#1A343E]/12">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#1A343E] mb-3">
                      Diferenciais deste Atendimento
                    </h4>
                    <ul className="space-y-2">
                      {selectedService.includes.map((inc) => (
                        <li
                          key={inc}
                          className="flex items-start gap-2.5 text-sm text-[#4D6068]"
                        >
                          <Check
                            className="w-4 h-4 text-[#1D645B] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-8 border-t border-[#1A343E]/10 flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => handleScheduleFromDrawer(selectedService)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-[#1A343E] border border-[#E56C53]/70 hover:bg-[#234552] transition-all"
                >
                  <CalendarCheck className="w-4 h-4 text-[#E56C53] shrink-0" aria-hidden="true" />
                  <span>Agendar via WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  className="px-5 py-3.5 rounded-xl text-sm font-semibold text-[#1A343E] border border-[#1A343E]/20 hover:bg-[#F1F7F6] transition-colors"
                >
                  Fechar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
