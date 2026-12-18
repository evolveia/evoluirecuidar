import { useMemo } from 'react';
import { Mail, Phone, MapPin, Share2, Youtube } from 'lucide-react';
import { CLINIC_INFO, CLINIC_UNITS } from '../data/clinicData';

const FOOTER_LINKS = [
  { label: 'Início', href: '#inicio' },
  { label: 'Sobre', href: '#sobre' },
  { label: 'Serviços', href: '#servicos' },
  { label: 'Profissionais', href: '#profissionais' },
  { label: 'Unidades', href: '#unidades' },
  { label: 'Contato', href: '#contato' },
];

function InstagramSocialIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Footer() {
  const currentYear = new Date().getFullYear();

  const whatsappShareUrl = useMemo(() => {
    const pageUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : '';
    const shareMessage = [
      `*${CLINIC_INFO.brandTitle}*`,
      CLINIC_INFO.siteDescription,
      `Unidades: ${CLINIC_INFO.citiesSummary}.`,
      `Conheça e agende pelo site: ${pageUrl}`,
    ].join('\n');
    return `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
  }, []);

  return (
    <footer className="bg-[#1A343E] text-white border-t border-[#42897F]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left: Official Logo + Legal & Technical Info */}
          <div className="md:col-span-4 space-y-4">
            <a
              href="#inicio"
              className="inline-flex items-center bg-white rounded-xl px-4 py-2.5 shadow-xs focus-visible:rounded-xl"
              aria-label="Voltar ao início"
            >
              <img
                src={CLINIC_INFO.logoSrc}
                alt="Clínica Evoluir & Cuidar — Clínica Multidisciplinar"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-9 sm:h-10 w-auto object-contain select-none"
              />
            </a>
            <div className="space-y-1.5 text-sm text-white/85">
              <p className="font-semibold text-white">{CLINIC_INFO.brandTitle}</p>
              <p className="text-xs text-white/75">{CLINIC_INFO.legalName}</p>
              <p className="text-xs text-white/75 tabular-nums">CNPJ: {CLINIC_INFO.cnpj}</p>
              <p className="text-xs text-[#F49A87] font-medium pt-1">
                {CLINIC_INFO.specialtyLine}
              </p>
            </div>
          </div>

          {/* Center: Navigation side-by-side with Contacts & Shopping Units */}
          <div className="md:col-span-5 grid grid-cols-2 gap-5 sm:gap-8">
            <div className="min-w-0">
              <h3 className="font-serif text-base font-semibold text-white mb-4">
                Navegação
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-white/75">
                {FOOTER_LINKS.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className="hover:text-[#F49A87] transition-colors"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="min-w-0">
              <h3 className="font-serif text-base font-semibold text-white mb-4">
                Contato e Unidades
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-white/85">
                <li>
                  <a
                    href={`https://wa.me/${CLINIC_INFO.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-start gap-1.5 sm:gap-2 hover:text-[#F49A87] transition-colors tabular-nums"
                  >
                    <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E56C53] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{CLINIC_INFO.whatsappDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={CLINIC_INFO.landlineHref}
                    className="inline-flex items-start gap-1.5 sm:gap-2 hover:text-[#F49A87] transition-colors tabular-nums"
                  >
                    <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#43A095] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{CLINIC_INFO.landlineDisplay}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${CLINIC_INFO.email}`}
                    className="inline-flex items-start gap-1.5 sm:gap-2 hover:text-[#F49A87] transition-colors break-all"
                  >
                    <Mail className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E56C53] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{CLINIC_INFO.email}</span>
                  </a>
                </li>
                <li className="pt-1 space-y-1.5">
                  {CLINIC_UNITS.map((unit) => (
                    <a
                      key={unit.id}
                      href={unit.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-start gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-white/75 hover:text-[#8EE0D6] transition-colors"
                    >
                      <MapPin className="w-3.5 h-3.5 text-[#E56C53] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{unit.name}</span>
                    </a>
                  ))}
                </li>
              </ul>
            </div>
          </div>

          {/* Right: Social Channels */}
          <div className="md:col-span-3 md:text-right">
            <h3 className="font-serif text-base font-semibold text-white mb-4">
              Redes Sociais
            </h3>
            <div className="flex flex-row items-center md:justify-end gap-3">
              <a
                href={CLINIC_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Instagram ${CLINIC_INFO.instagramHandle}`}
                title={`Instagram ${CLINIC_INFO.instagramHandle}`}
                className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white text-[#1A343E] hover:bg-[#E56C53] hover:text-white transition-colors shadow-xs"
              >
                <InstagramSocialIcon />
              </a>

              <a
                href={CLINIC_INFO.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`YouTube ${CLINIC_INFO.youtubeChannel}`}
                title={`YouTube · ${CLINIC_INFO.youtubeChannel}`}
                className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/10 border border-white/20 text-white hover:bg-[#42897F] hover:text-white hover:border-[#42897F] transition-colors"
              >
                <Youtube className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </div>
            <div className="mt-4 md:flex md:justify-end">
              <a
                href={whatsappShareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F49A87] hover:text-white transition-colors"
              >
                <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Compartilhar clínica no WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Regulatory Bar */}
        <div className="mt-12 pt-7 border-t border-white/12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-white/70">
          <p>
            © {currentYear} {CLINIC_INFO.brandName} — {CLINIC_INFO.legalName} Todos os direitos reservados.
          </p>
          <p>
            Atendimento multidisciplinar em conformidade com a LGPD (Lei nº 13.709/2018).
          </p>
        </div>
      </div>
    </footer>
  );
}
