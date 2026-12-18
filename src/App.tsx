/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Header } from './components/Header';
import { HeroCarousel } from './components/HeroCarousel';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { ProfessionalsSection } from './components/ProfessionalsSection';
import { ConsultationJourneySection } from './components/ConsultationJourneySection';
import { BookingSection } from './components/BookingSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { ChatbotWidget } from './components/ChatbotWidget';
import { ClinicProfessional } from './data/clinicData';

export default function App() {
  const [preselectedService, setPreselectedService] = useState<string>(
    'Atendimento para Autismo (TEA)'
  );
  const [preselectedProfessional, setPreselectedProfessional] = useState<string>('');

  const handleSelectProfessionalForBooking = (professional: ClinicProfessional) => {
    setPreselectedService(professional.serviceBookingValue);
    setPreselectedProfessional(professional.name);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1A272C]">
      <Header />

      <main className="flex-1">
        <HeroCarousel />
        <AboutSection />
        <ServicesSection
          onSelectServiceForBooking={(serviceValue) => {
            setPreselectedService(serviceValue);
            setPreselectedProfessional('');
          }}
        />
        <ProfessionalsSection
          onSelectProfessionalForBooking={handleSelectProfessionalForBooking}
        />
        <ConsultationJourneySection />
        <BookingSection
          preselectedService={preselectedService}
          preselectedProfessional={preselectedProfessional}
        />
        <FaqSection />
      </main>

      <Footer />
      <ChatbotWidget />
    </div>
  );
}
