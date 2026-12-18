import { useState } from 'react';
import { ChevronDown, Check, Copy, ClipboardCheck, MessageCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CLINIC_INFO, FAQ_ITEMS, PRE_VISIT_CHECKLIST } from '../data/clinicData';

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0].id);
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const toggleChecklistItem = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedCount = PRE_VISIT_CHECKLIST.filter(
    (item) => checkedIds[item.id]
  ).length;

  const handleCopyChecklist = async () => {
    const text = [
      `Checklist Pré-Atendimento — ${CLINIC_INFO.brandName}:`,
      ...PRE_VISIT_CHECKLIST.map(
        (item) => `${checkedIds[item.id] ? '[x]' : '[ ]'} ${item.label}`
      ),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section id="duvidas" className="py-20 lg:py-24 bg-white border-t border-[#1A343E]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left: FAQ Accordion */}
          <div className="lg:col-span-7">
            <div className="mb-10">
              <p className="text-sm font-semibold text-[#C44D35] tracking-wide mb-3">
                Dúvidas Frequentes · Orientações às Famílias
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1A343E]">
                Perguntas Comuns sobre Atendimentos e Unidades
              </h2>
            </div>

            <div className="divide-y divide-[#1A343E]/12 border-y border-[#1A343E]/12">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => toggleItem(item.id)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${item.id}`}
                      className="w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left group"
                    >
                      <span className="font-serif text-lg sm:text-xl font-medium text-[#1A343E] group-hover:text-[#1D645B] transition-colors">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[#E56C53] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`faq-panel-${item.id}`}
                          initial={{ opacity: 0, y: -4 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                          className="pb-6 pr-6 text-sm sm:text-base text-[#4D6068] leading-relaxed"
                        >
                          {item.answer}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right: Interactive Pre-Visit Checklist */}
          <div className="lg:col-span-5 bg-[#F1F7F6] rounded-2xl border border-[#1A343E]/12 p-6 sm:p-8 shadow-xs">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#1D645B]">
                  Guia Prático Pré-Consulta
                </p>
                <h3 className="font-serif text-2xl font-semibold text-[#1A343E] mt-1">
                  O que Levar na Primeira Avaliação
                </h3>
              </div>
              <span className="text-xs font-semibold tabular-nums text-[#1A343E] whitespace-nowrap pt-1">
                {completedCount} de {PRE_VISIT_CHECKLIST.length}
              </span>
            </div>

            <p className="mt-2.5 text-sm text-[#4D6068] leading-relaxed">
              Marque os itens separados para tornar a chegada da criança tranquila e acolhedora:
            </p>

            <ul className="mt-6 space-y-3">
              {PRE_VISIT_CHECKLIST.map((item) => {
                const isChecked = Boolean(checkedIds[item.id]);
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => toggleChecklistItem(item.id)}
                      role="checkbox"
                      aria-checked={isChecked}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                        isChecked
                          ? 'bg-white border-[#42897F]'
                          : 'bg-white border-[#1A343E]/12 hover:border-[#42897F]/70'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                          isChecked
                            ? 'bg-[#1A343E] border-[#1A343E] text-[#E56C53]'
                            : 'border-[#1A343E]/25 bg-white'
                        }`}
                        aria-hidden="true"
                      >
                        {isChecked && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`block text-sm font-semibold transition-colors ${
                            isChecked
                              ? 'text-[#1A343E] line-through opacity-75'
                              : 'text-[#1A272C]'
                          }`}
                        >
                          {item.label}
                        </span>
                        <span className="block text-xs text-[#4D6068] mt-0.5">
                          {item.helper}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 pt-5 border-t border-[#1A343E]/10 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleCopyChecklist}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-[#1A343E] bg-white border border-[#1A343E]/20 hover:border-[#42897F] hover:bg-[#E7F1EF] transition-colors"
              >
                {copied ? (
                  <>
                    <ClipboardCheck className="w-4 h-4 text-[#1D645B]" aria-hidden="true" />
                    <span>Lista Copiada!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#E56C53]" aria-hidden="true" />
                    <span>Copiar Checklist</span>
                  </>
                )}
              </button>

              <a
                href={`https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent(
                  'Olá! Tenho uma dúvida sobre a primeira avaliação na Clínica Evoluir & Cuidar.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold text-white bg-[#1A343E] border border-[#E56C53]/60 hover:bg-[#234552] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#E56C53] shrink-0" aria-hidden="true" />
                <span>Tirar Dúvida</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
