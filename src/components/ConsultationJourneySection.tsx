import { motion } from 'motion/react';
import { CONSULTATION_JOURNEY } from '../data/clinicData';

export function ConsultationJourneySection() {
  return (
    <section
      id="jornada"
      className="py-20 lg:py-24 bg-white border-t border-[#1A343E]/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold text-[#C44D35] tracking-wide mb-3">
            Atendimento Integrado · Cuidado Contínuo
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A343E] leading-tight">
            Como Acompanhamos Cada Passo do Desenvolvimento
          </h2>
          <p className="mt-4 text-base text-[#4D6068] leading-relaxed">
            Da avaliação inicial à evolução contínua, conectamos fisioterapia, terapias para autismo (TEA), Síndrome de Down, neurodivergência e pediatria em um plano único com a família.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {CONSULTATION_JOURNEY.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.45,
                delay: idx * 0.08,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="bg-[#F1F7F6] rounded-2xl border border-[#1A343E]/12 p-6 sm:p-7 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="w-12 h-12 rounded-xl bg-white border border-[#42897F]/40 text-[#1A343E] font-serif text-lg font-semibold flex items-center justify-center shrink-0 tabular-nums">
                  0{idx + 1}
                </div>
                <span className="text-xs font-semibold text-[#1D645B] text-right">
                  {item.step}
                </span>
              </div>

              <div className="min-w-0">
                <p className="text-xs font-medium text-[#C44D35] mb-1">
                  {item.durationHint}
                </p>
                <h3 className="font-serif text-xl font-semibold text-[#1A343E]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-[#4D6068] leading-relaxed">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
