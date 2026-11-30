import React, { useState, useEffect } from 'react';
import { X, MessageCircle, Phone, Check, MapPin, Clock } from 'lucide-react';
import { Business } from '../types';
import { buildBusinessWhatsAppMessage, buildTelUrl, buildWhatsAppUrl } from '../utils/whatsapp';

interface WhatsAppModalProps {
  business: Business | null;
  includePromo?: boolean;
  onClose: () => void;
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({
  business,
  includePromo = true,
  onClose,
}) => {
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (business) {
      setMessage(buildBusinessWhatsAppMessage(business, includePromo));
      setCopied(false);
    }
  }, [business, includePromo]);

  if (!business) return null;

  const waUrl = buildWhatsAppUrl(business.whatsapp, message);
  const telUrl = buildTelUrl(business.phone);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-[#E2E9E8] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-[#D4DFDE] rounded-full mx-auto mt-3 sm:hidden" />

        <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3 border-b border-[#EEF2F1]">
          <div>
            <p className="text-xs font-medium text-[#2F7879]">
              Contacto directo · {business.zone}
            </p>
            <h3 className="text-lg font-bold text-[#142323] leading-snug mt-0.5">
              {business.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="min-h-[44px] min-w-[44px] -mr-2 -mt-1 flex items-center justify-center rounded-xl text-[#5F7373] hover:bg-[#F2F6F5] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#546A6A]">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#2F7879]" />
              {business.address}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[#DF8A4D]" />
              {business.hours}
            </span>
          </div>

          {business.promotion && business.promotion.active && (
            <div className="rounded-2xl bg-[#FDF4EC] border border-[#F5D8BF] px-4 py-3">
              <p className="text-xs font-semibold text-[#C56D30]">
                Promoción activa ({business.promotion.discountBadge})
              </p>
              <p className="text-sm font-bold text-[#142323] mt-0.5">
                {business.promotion.title}
              </p>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="wa-message-preview"
                className="text-xs font-semibold text-[#3A5656]"
              >
                Mensaje prellenado para WhatsApp
              </label>
              <button
                type="button"
                onClick={handleCopy}
                className="text-xs font-medium text-[#2F7879] hover:underline inline-flex items-center gap-1"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Copiado
                  </>
                ) : (
                  'Copiar texto'
                )}
              </button>
            </div>
            <textarea
              id="wa-message-preview"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-2xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 py-2.5 text-sm text-[#142323] focus:outline-none focus:ring-2 focus:ring-[#2F7879]/30 focus:border-[#2F7879]"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="flex-1 min-h-[48px] rounded-xl bg-[#22A958] hover:bg-[#1B904A] text-white font-semibold text-sm flex items-center justify-center gap-2 px-4 transition-colors shadow-sm"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Abrir WhatsApp ({business.whatsapp})</span>
            </a>
            <a
              href={telUrl}
              className="min-h-[48px] rounded-xl bg-[#F0F5F4] hover:bg-[#E2ECEB] text-[#1F5758] font-semibold text-sm flex items-center justify-center gap-2 px-4 transition-colors whitespace-nowrap shrink-0"
            >
              <Phone className="w-4 h-4" />
              <span>Llamar</span>
            </a>
          </div>
          <p className="text-[11px] text-center text-[#6A7F7F]">
            La atención, citas y pagos se coordinan directamente con el negocio local.
          </p>
        </div>
      </div>
    </div>
  );
};
