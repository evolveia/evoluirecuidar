import { useState } from 'react';
import { CalendarCheck, MapPin, Stethoscope } from 'lucide-react';
import { motion } from 'motion/react';
import { CLINIC_PROFESSIONALS, ClinicProfessional } from '../data/clinicData';

interface ProfessionalsSectionProps {
  onSelectProfessionalForBooking: (professional: ClinicProfessional) => void;
}

export function ProfessionalsSection({
  onSelectProfessionalForBooking,
}: ProfessionalsSectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const handleBookProfessional = (professional: ClinicProfessional) => {
    onSelectProfessionalForBooking(professional);
    const target = document.getElementById('contato');
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="profissionais"
      className="py-20 lg:py-28 bg-[#F1F7F6] border-t border-[#1A343E]/10 scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12 lg:mb-16">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#C44D35] tracking-wide mb-3">
              Corpo Clínico · Equipe Multidisciplinar
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A343E] leading-tight">
              Profissionais Dedicados ao Desenvolvimento da Sua Família
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#4D6068] leading-relaxed">
              Conheça os especialistas da Clínica Evoluir &amp; Cuidar em Pediatria, Fisioterapia Pediátrica, Autismo (TEA), Síndrome de Down e Neurodivergência.
            </p>
          </div>
          <p className="text-xs sm:text-sm font-medium text-[#1D645B] whitespace-nowrap">
            Atendimento integrado entre especialidades
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {CLINIC_PROFESSIONALS.map((prof, index) => (
            <motion.article
              key={prof.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: index * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="bg-white rounded-2xl border border-[#1A343E]/12 overflow-hidden shadow-xs hover:shadow-md hover:border-[#42897F] transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                {/* Realistic 3:4 Portrait */}
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#E7F1EF] border-b border-[#1A343E]/10">
                  {!failedImages[prof.id] ? (
                    <img
                      src={prof.imageSrc}
                      alt={prof.imageAlt}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [prof.id]: true }))
                      }
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-[#F1F7F6] to-white text-center">
                      <Stethoscope className="w-10 h-10 text-[#42897F] mb-2" aria-hidden="true" />
                      <span className="font-serif text-lg font-semibold text-[#1A343E]">
                        {prof.name}
                      </span>
                    </div>
                  )}
                </div>

                {/* Professional Details */}
                <div className="p-6 sm:p-7">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-[#1D645B] mb-2">
                    <span className="tabular-nums">{prof.credential}</span>
                    <span aria-hidden="true" className="text-[#1A343E]/30">·</span>
                    <span className="inline-flex items-center gap-1 text-[#4D6068] font-medium">
                      <MapPin className="w-3.5 h-3.5 text-[#E56C53] shrink-0" aria-hidden="true" />
                      <span>{prof.unitsSummary}</span>
                    </span>
                  </div>

                  <h3 className="font-serif text-2xl font-semibold text-[#1A343E] leading-snug">
                    {prof.name}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-[#C44D35]">
                    {prof.specialty}
                  </p>

                  <p className="mt-3.5 text-sm text-[#4D6068] leading-relaxed">
                    {prof.bio}
                  </p>

                  <p className="mt-4 text-xs font-medium text-[#1A272C]/75">
                    {prof.focusAreas.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="px-6 sm:px-7 pb-6 sm:pb-7">
                <button
                  type="button"
                  onClick={() => handleBookProfessional(prof)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white bg-[#1A343E] hover:bg-[#234552] border border-[#E56C53]/60 hover:border-[#E56C53] transition-all duration-200 whitespace-nowrap"
                >
                  <CalendarCheck className="w-4 h-4 text-[#E56C53] shrink-0" aria-hidden="true" />
                  <span>Agendar com {prof.name.split(' ').slice(0, 2).join(' ')}</span>
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
