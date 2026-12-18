import { useEffect, useState } from 'react';
import { Award, HeartHandshake, ShieldPlus, ArrowRight, X, CheckCircle2, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CLINIC_INFO, TRAJECTORY_MILESTONES } from '../data/clinicData';

export function AboutSection() {
  const [trajectoryOpen, setTrajectoryOpen] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (!trajectoryOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setTrajectoryOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [trajectoryOpen]);

  return (
    <section
      id="sobre"
      className="relative py-20 lg:py-28 bg-[#F1F7F6] overflow-hidden scroll-mt-24"
    >
      {/* Subtle Architectural Geometry */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#E56C53]/10 blur-3xl" />
        <div className="absolute -bottom-32 -left-24 w-[420px] h-[420px] rounded-full bg-[#42897F]/12 blur-3xl" />
        <svg
          className="absolute top-12 right-0 w-[480px] h-[480px] text-[#1A343E]/[0.05]"
          viewBox="0 0 400 400"
          fill="none"
        >
          <circle cx="240" cy="160" r="140" stroke="currentColor" strokeWidth="1" />
          <circle cx="240" cy="160" r="96" stroke="currentColor" strokeWidth="1" />
          <path d="M40 320 H360 M240 20 V360" stroke="currentColor" strokeWidth="0.75" />
        </svg>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Left Column: Realistic Clinic Photo + Emblem Caption */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex flex-col"
          >
            <div className="relative flex-1 min-h-[420px] lg:min-h-[520px] rounded-2xl overflow-hidden border border-[#1A343E]/14 bg-white shadow-sm">
              {!imageError ? (
                <img
                  src={CLINIC_INFO.stimulationSceneSrc}
                  alt="Ambiente acolhedor da Clínica Evoluir & Cuidar com terapeuta auxiliando criança em equipamento montessoriano"
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 bg-gradient-to-br from-[#F1F7F6] to-white text-center">
                  <Sparkles className="w-12 h-12 text-[#E56C53] mb-3" aria-hidden="true" />
                  <p className="font-serif text-xl font-semibold text-[#1A343E]">
                    {CLINIC_INFO.brandName}
                  </p>
                  <p className="text-sm text-[#4D6068] mt-1">Clínica Multidisciplinar</p>
                </div>
              )}

              {/* Subtle Bottom Institutional Caption */}
              <div className="absolute inset-x-4 bottom-4 rounded-xl bg-white/95 backdrop-blur-sm border border-[#42897F]/35 px-5 py-4 shadow-sm flex items-center gap-3.5">
                <img
                  src={CLINIC_INFO.emblemSrc}
                  alt="Emblema Clínica Evoluir & Cuidar"
                  className="w-11 h-11 object-contain shrink-0"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0">
                  <p className="font-serif text-lg font-semibold text-[#1A343E] leading-snug">
                    {CLINIC_INFO.brandName}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#4D6068] font-medium">
                    <span className="text-[#1D645B] font-semibold">Clínica Multidisciplinar</span>
                    <span aria-hidden="true" className="text-[#1A343E]/30">·</span>
                    <span>Belém e Ananindeua</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Narrative & Institutional Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col justify-center"
          >
            <p className="text-sm font-semibold text-[#C44D35] tracking-wide mb-3">
              Sobre a Clínica · {CLINIC_INFO.valueProposition}
            </p>

            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A343E] leading-tight mb-6">
              Cuidado Multidisciplinar Feito para Cada Fase do Desenvolvimento
            </h2>

            <div className="space-y-4 text-base sm:text-[17px] text-[#4D6068] leading-relaxed max-w-2xl">
              <p>{CLINIC_INFO.siteDescription}</p>
              <p>
                Com atuação coordenada entre <strong className="font-semibold text-[#1A272C]">Pediatria, Fisioterapia e Intervenções em Neurodesenvolvimento</strong>, recebemos famílias com conforto e fácil acesso nas unidades dos <strong className="font-semibold text-[#1A272C]">shoppings Metrópole, Bosque Grão-Pará e Boulevard</strong>.
              </p>
              <p className="text-sm text-[#4D6068] pt-1">
                <strong className="font-semibold text-[#1A343E]">Razão Social:</strong> {CLINIC_INFO.legalName} ·{' '}
                <strong className="font-semibold text-[#1A343E]">CNPJ:</strong>{' '}
                <span className="tabular-nums">{CLINIC_INFO.cnpj}</span>
              </p>
            </div>

            {/* Clean Typographic Institutional Pillars */}
            <div className="mt-8 pt-8 border-t border-[#1A343E]/12 grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <div className="flex items-center gap-2 text-[#1D645B] mb-1.5">
                  <HeartHandshake className="w-4 h-4 text-[#E56C53] shrink-0" aria-hidden="true" />
                  <span className="text-xs font-semibold uppercase tracking-wider">Acolhimento TEA &amp; T21</span>
                </div>
                <p className="text-sm font-semibold text-[#1A343E]">
                  Inclusão e Autonomia
                </p>
                <p className="text-xs text-[#4D6068] mt-0.5">
                  Protocolos individualizados para Autismo (TEA), Síndrome de Down e neurodivergências
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-[#1D645B] mb-1.5">
                  <Award className="w-4 h-4 text-[#42897F] shrink-0" aria-hidden="true" />
                  <span className="text-xs font-semibold uppercase tracking-wider">Fisioterapia &amp; Pediatria</span>
                </div>
                <p className="text-sm font-semibold text-[#1A343E]">
                  Equipe Integrada
                </p>
                <p className="text-xs text-[#4D6068] mt-0.5">
                  Reabilitação neurofuncional, estimulação precoce e acompanhamento pediátrico
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-[#1D645B] mb-1.5">
                  <ShieldPlus className="w-4 h-4 text-[#E56C53] shrink-0" aria-hidden="true" />
                  <span className="text-xs font-semibold uppercase tracking-wider">3 Unidades em Shoppings</span>
                </div>
                <p className="text-sm font-semibold text-[#1A343E]">
                  Acessibilidade e Segurança
                </p>
                <p className="text-xs text-[#4D6068] mt-0.5">
                  Metrópole, Bosque Grão-Pará e Boulevard com estacionamento e horário estendido
                </p>
              </div>
            </div>

            <div className="mt-9">
              <button
                type="button"
                onClick={() => setTrajectoryOpen(true)}
                className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-[#1A343E] bg-white border border-[#1A343E]/20 hover:border-[#42897F] hover:bg-[#F1F7F6] shadow-xs hover:shadow-sm transition-all duration-200 whitespace-nowrap"
              >
                <span>Conhecer Pilares do Atendimento</span>
                <ArrowRight
                  className="w-4 h-4 text-[#E56C53] transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Institutional Details Modal Drawer */}
      <AnimatePresence>
        {trajectoryOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-end bg-[#11242B]/55 backdrop-blur-xs">
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="trajectory-title"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-lg h-full bg-white shadow-2xl overflow-y-auto p-6 sm:p-8 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#1A343E]/10">
                  <div>
                    <p className="text-xs font-semibold text-[#C44D35] uppercase tracking-wider">
                      Modelo Assistencial Multidisciplinar
                    </p>
                    <h3
                      id="trajectory-title"
                      className="font-serif text-2xl font-semibold text-[#1A343E] mt-1"
                    >
                      {CLINIC_INFO.brandName}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTrajectoryOpen(false)}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#1A343E]/15 text-[#1A343E] hover:bg-[#F1F7F6] transition-colors shrink-0"
                    aria-label="Fechar detalhes institucionais"
                  >
                    <X className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-7 space-y-6">
                  {TRAJECTORY_MILESTONES.map((item, idx) => (
                    <div
                      key={item.period}
                      className="pb-6 border-b border-[#1A343E]/10 last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#1D645B]">
                        <CheckCircle2 className="w-4 h-4 text-[#E56C53] shrink-0" aria-hidden="true" />
                        <span>
                          0{idx + 1}. {item.period}
                        </span>
                      </div>
                      <h4 className="font-serif text-lg font-semibold text-[#1A343E] mt-1.5">
                        {item.title}
                      </h4>
                      <p className="text-sm text-[#4D6068] leading-relaxed mt-1.5">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-[#1A343E]/10">
                <a
                  href="#contato"
                  onClick={() => setTrajectoryOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-white bg-[#1A343E] border border-[#E56C53]/60 hover:bg-[#234552] transition-all"
                >
                  <span>Agendar na Clínica Evoluir &amp; Cuidar</span>
                  <ArrowRight className="w-4 h-4 text-[#E56C53]" aria-hidden="true" />
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
