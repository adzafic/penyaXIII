import React, { useState } from 'react';
import { Button } from '../atoms/Button';

export interface WhatsAppShareButtonProps {
  matchTitle: string;
  matchDate: string;
  location: string;
  yellowTeam: { name: string; position: string }[];
  blueTeam: { name: string; position: string }[];
  planType?: 'Plan A' | 'Plan B';
  className?: string;
}

export const WhatsAppShareButton: React.FC<WhatsAppShareButtonProps> = ({
  matchTitle,
  matchDate,
  location,
  yellowTeam,
  blueTeam,
  planType = 'Plan A',
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const generateWhatsAppMessage = () => {
    const yellowList = yellowTeam.map((p) => `  ▫️ ${p.name} (${p.position})`).join('\n');
    const blueList = blueTeam.map((p) => `  ▫️ ${p.name} (${p.position})`).join('\n');

    return `⚽ *${matchTitle.toUpperCase()}* ⚽
📅 ${matchDate} (1 hora de partido)
📍 ${location}
🏟️ *Fútbol Sala: 5 vs 5 (1 Portero + 4 de campo)*

📋 *ALINEACIONES (${planType})*

🟡 *EQUIPO AMARILLO (${yellowTeam.length})*
${yellowList}

🔵 *EQUIPO AZUL (${blueTeam.length})*
${blueList}

💬 *Recordatorio:*
- Viernes a las 20:30h empieza a rodar el balón en pista.
- Peto amarillo para el equipo amarillo. ¡A darlo todo! 🔥`;
  };

  const handleShare = () => {
    const text = generateWhatsAppMessage();
    const encoded = encodeURIComponent(text);
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encoded}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleCopy = async () => {
    const text = generateWhatsAppMessage();
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <Button
        type="button"
        onClick={handleShare}
        className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold shadow-lg shadow-emerald-600/30 flex-1 sm:flex-none"
      >
        <span>📱</span> Publicar en WhatsApp ({planType})
      </Button>
      <button
        type="button"
        onClick={handleCopy}
        className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition flex items-center gap-1.5 cursor-pointer"
        title="Copiar texto formateado"
      >
        <span>{copied ? '✅' : '📋'}</span>
        <span>{copied ? 'Copiado!' : 'Copiar texto'}</span>
      </button>
    </div>
  );
};
