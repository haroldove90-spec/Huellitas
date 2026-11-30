import React, { useState, useEffect } from 'react';
import {
  TrendingUp,
  MessageCircle,
  Plus,
  Pause,
  Play,
  Eye,
  Bookmark,
  Check,
  X,
  Pencil,
} from 'lucide-react';
import { Business, BusinessCategory, Promotion, Zone } from '../types';
import { MediaThumb } from './MediaThumb';
import { PLAN_PRICES_MXN, formatShortDate } from '../utils/whatsapp';

interface BusinessPanelViewProps {
  businesses: Business[];
  activeBusinessId: string;
  onSelectBusinessId: (id: string) => void;
  onUpdateBusiness: (businessId: string, patch: Partial<Business>) => void;
  onSavePromotion: (businessId: string, promo: Promotion) => void;
  onTogglePromoActive: (businessId: string) => void;
  onToggleAutoRenew: (businessId: string) => void;
}

export const BusinessPanelView: React.FC<BusinessPanelViewProps> = ({
  businesses,
  activeBusinessId,
  onSelectBusinessId,
  onUpdateBusiness,
  onSavePromotion,
  onTogglePromoActive,
  onToggleAutoRenew,
}) => {
  const business =
    businesses.find((b) => b.id === activeBusinessId) ?? businesses[0];

  const [section, setSection] = useState<'resumen' | 'ficha'>('resumen');
  const [promoModalOpen, setPromoModalOpen] = useState(false);

  // Promo form
  const [promoTitle, setPromoTitle] = useState('');
  const [promoBadge, setPromoBadge] = useState('');
  const [promoDesc, setPromoDesc] = useState('');
  const [promoValidUntil, setPromoValidUntil] = useState('2026-12-31');

  // Business profile form
  const [name, setName] = useState(business?.name ?? '');
  const [category, setCategory] = useState<BusinessCategory>(
    business?.category ?? 'Veterinaria'
  );
  const [zone, setZone] = useState<Zone>(business?.zone ?? 'Los Reyes Ixtacala');
  const [address, setAddress] = useState(business?.address ?? '');
  const [hours, setHours] = useState(business?.hours ?? '');
  const [whatsapp, setWhatsapp] = useState(business?.whatsapp ?? '');
  const [servicesText, setServicesText] = useState(
    business?.services.join(', ') ?? ''
  );
  const [description, setDescription] = useState(business?.description ?? '');
  const [isOpenNow, setIsOpenNow] = useState(business?.isOpenNow ?? true);
  const [hasEmergency, setHasEmergency] = useState(
    business?.hasEmergency ?? false
  );
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    if (!business) return;
    setName(business.name);
    setCategory(business.category);
    setZone(business.zone);
    setAddress(business.address);
    setHours(business.hours);
    setWhatsapp(business.whatsapp);
    setServicesText(business.services.join(', '));
    setDescription(business.description);
    setIsOpenNow(business.isOpenNow);
    setHasEmergency(business.hasEmergency);
  }, [business]);

  if (!business) return null;

  const openPromoModal = () => {
    setPromoTitle(business.promotion?.title ?? '');
    setPromoBadge(business.promotion?.discountBadge ?? '');
    setPromoDesc(business.promotion?.description ?? '');
    setPromoValidUntil(business.promotion?.validUntil ?? '2026-12-31');
    setPromoModalOpen(true);
  };

  const handleCreateOrEditPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoTitle.trim() || !promoBadge.trim()) return;
    onSavePromotion(business.id, {
      id: business.promotion?.id ?? `promo-${Date.now()}`,
      title: promoTitle.trim(),
      discountBadge: promoBadge.trim(),
      description: promoDesc.trim() || 'Promoción exclusiva para vecinos de Huellitas Locales.',
      validUntil: promoValidUntil,
      active: true,
      autoRenew: business.promotion?.autoRenew ?? true,
      redemptions: business.promotion?.redemptions ?? 0,
      saves: business.promotion?.saves ?? 0,
    });
    setPromoModalOpen(false);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateBusiness(business.id, {
      name: name.trim(),
      category,
      zone,
      address: address.trim(),
      hours: hours.trim(),
      whatsapp: whatsapp.trim(),
      phone: whatsapp.trim(),
      services: servicesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      description: description.trim(),
      isOpenNow,
      hasEmergency,
    });
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  const statusClasses =
    business.status === 'Activo'
      ? 'bg-[#2F7879] text-white'
      : business.status === 'Por vencer'
      ? 'bg-[#DF8A4D] text-white'
      : 'bg-[#5F6C6C] text-white';

  return (
    <div className="space-y-5">
      {/* Cabecera estilo Mi Negocio (captura 1) */}
      <section className="rounded-3xl bg-[#2F7879] text-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#CFE7E6]">
              Panel del Negocio · Suscripción Mensual ({business.plan} · ${PLAN_PRICES_MXN[business.plan]} MXN/mes)
            </p>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight mt-0.5">
              Mi Negocio: {business.name}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={business.id}
              onChange={(e) => onSelectBusinessId(e.target.value)}
              aria-label="Cambiar comercio simulado"
              className="min-h-[42px] px-3 rounded-xl bg-white text-[#142323] text-xs font-semibold"
            >
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.plan})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white/15">
          <button
            type="button"
            onClick={() => setSection('resumen')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              section === 'resumen' ? 'bg-white text-[#1F5758]' : 'text-white'
            }`}
          >
            Resumen y Promociones
          </button>
          <button
            type="button"
            onClick={() => setSection('ficha')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              section === 'ficha' ? 'bg-white text-[#1F5758]' : 'text-white'
            }`}
          >
            Editar Ficha Pública
          </button>
        </div>
      </section>

      {section === 'resumen' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Columna izquierda: Resumen Mensual (captura 1) */}
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-lg font-bold text-[#142323]">
              Resumen Mensual
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-stretch">
              {/* Tarjeta principal 234 Clicks a WhatsApp */}
              <div className="sm:col-span-7 rounded-3xl bg-white border border-[#E2E9E8] p-5 flex flex-col justify-between shadow-xs">
                <div className="flex items-start justify-between">
                  <span className="text-5xl font-extrabold text-[#DF8A4D] tracking-tight tabular-nums font-display">
                    {business.whatsappClicks}
                  </span>
                  <TrendingUp className="w-8 h-8 text-[#2F7879]" />
                </div>
                <div className="mt-4 flex items-end justify-between gap-2">
                  <p className="text-sm font-semibold text-[#142323] leading-snug">
                    Clicks a WhatsApp
                    <br />
                    este mes
                  </p>
                  <span className="w-9 h-9 rounded-full bg-[#E5F6EB] text-[#22A958] flex items-center justify-center shrink-0">
                    <MessageCircle className="w-5 h-5" />
                  </span>
                </div>
              </div>

              {/* Tarjetas apiladas derecha: Estado + Promoción */}
              <div className="sm:col-span-5 flex flex-col gap-3.5">
                <div className={`rounded-3xl p-4 flex-1 flex flex-col justify-center ${statusClasses}`}>
                  <span className="text-xs opacity-90 font-medium">Estado de membresía</span>
                  <span className="text-xl font-bold mt-0.5">{business.status}</span>
                  <span className="text-[11px] opacity-85 mt-1 tabular-nums">
                    Renueva: {formatShortDate(business.renewalDate)}
                  </span>
                </div>
                <div className="rounded-3xl bg-white border border-[#E2E9E8] p-4 flex-1 flex flex-col justify-center">
                  <span className="text-xs text-[#546A6A] font-medium">Promoción</span>
                  <span className="text-base font-bold text-[#142323] mt-0.5 truncate">
                    {business.promotion?.active
                      ? business.promotion.discountBadge
                      : 'Sin oferta activa'}
                  </span>
                </div>
              </div>
            </div>

            {/* Métricas complementarias para justificar renovación */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className="rounded-2xl bg-white border border-[#E2E9E8] p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EAF3F3] text-[#2F7879] flex items-center justify-center shrink-0">
                  <Eye className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xl font-bold text-[#142323] tabular-nums">
                    {business.monthlyViews}
                  </p>
                  <p className="text-xs text-[#546A6A]">Vistas de ficha</p>
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-[#E2E9E8] p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FDF4EC] text-[#DF8A4D] flex items-center justify-center shrink-0">
                  <Bookmark className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xl font-bold text-[#142323] tabular-nums">
                    {business.savedPromosCount}
                  </p>
                  <p className="text-xs text-[#546A6A]">Ofertas guardadas</p>
                </div>
              </div>
            </div>
          </div>

          {/* Columna derecha: Promoción Activa (captura 1) */}
          <div className="lg:col-span-6 space-y-4">
            <h2 className="text-lg font-bold text-[#142323]">
              Promoción Activa
            </h2>

            {business.promotion ? (
              <div className="rounded-3xl bg-white border border-[#E2E9E8] p-5 space-y-4 shadow-xs">
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden bg-[#F2F6F5] shrink-0">
                    <MediaThumb
                      src={business.image}
                      alt={business.name}
                      category={business.category}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-xs font-bold ${
                          business.promotion.active
                            ? 'text-[#1B7A43]'
                            : 'text-[#6E7C7C]'
                        }`}
                      >
                        {business.promotion.active ? 'Promoción vigente' : 'Pausada'} · {business.promotion.discountBadge}
                      </span>
                      <button
                        type="button"
                        onClick={openPromoModal}
                        aria-label="Editar promoción"
                        className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold text-[#2F7879] hover:bg-[#F2F6F5] inline-flex items-center gap-1"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Editar</span>
                      </button>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-[#142323] leading-snug mt-0.5">
                      {business.promotion.title}
                    </h3>
                    <p className="text-xs text-[#546A6A] mt-1">
                      {business.promotion.description}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 text-sm text-[#142323] pt-1 border-t border-[#EEF2F1]">
                  <p className="tabular-nums">
                    <span className="font-semibold">Válido hasta:</span>{' '}
                    {formatShortDate(business.promotion.validUntil)}
                  </p>
                  <p className="tabular-nums">
                    <span className="font-semibold">Redenciones estimadas:</span>{' '}
                    {business.promotion.redemptions}
                  </p>
                </div>

                {/* Toggle Renovación Automática */}
                <div className="flex items-center justify-between pt-2 border-t border-[#EEF2F1]">
                  <span className="text-sm font-semibold text-[#142323]">
                    Renovación Automática
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={business.promotion.autoRenew}
                    onClick={() => onToggleAutoRenew(business.id)}
                    className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center ${
                      business.promotion.autoRenew
                        ? 'bg-[#DF8A4D] justify-end'
                        : 'bg-[#CBD6D5] justify-start'
                    }`}
                  >
                    <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                  </button>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => onTogglePromoActive(business.id)}
                    className="flex-1 min-h-[46px] px-4 rounded-xl border border-[#D4DFDE] hover:bg-[#F2F6F5] text-[#142323] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    {business.promotion.active ? (
                      <>
                        <Pause className="w-4 h-4 text-[#C56D30]" />
                        <span>Pausar promoción</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 text-[#1B7A43]" />
                        <span>Reactivar promoción</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl bg-white border border-[#E2E9E8] p-6 text-center space-y-2">
                <p className="text-sm font-semibold text-[#142323]">
                  Aún no tienes una promoción activa
                </p>
                <p className="text-xs text-[#546A6A]">
                  Publica un descuento de bienvenida para destacar en {business.zone} y recibir más clics a WhatsApp.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={openPromoModal}
              className="w-full min-h-[52px] rounded-2xl bg-[#DF8A4D] hover:bg-[#C56D30] text-white font-bold text-base inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>Crear Nueva Promoción</span>
            </button>
          </div>
        </div>
      ) : (
        /* Editor de ficha pública */
        <form
          onSubmit={handleSaveProfile}
          className="rounded-3xl bg-white border border-[#E2E9E8] p-5 sm:p-6 space-y-4 max-w-3xl"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#142323]">
              Ficha Pública en el Directorio
            </h2>
            {savedFeedback && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1B7A43]">
                <Check className="w-4 h-4" />
                Cambios guardados
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                Nombre del negocio
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                Categoría
              </label>
              <select
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as BusinessCategory)
                }
                className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
              >
                <option value="Veterinaria">Veterinaria</option>
                <option value="Estética Canina">Estética Canina</option>
                <option value="Pet Shop">Pet Shop</option>
                <option value="Paseos">Paseos</option>
                <option value="Pensión">Pensión</option>
                <option value="Parque Pet-Friendly">Parque Pet-Friendly</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                Zona de cobertura
              </label>
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value as Zone)}
                className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
              >
                <option value="Los Reyes Ixtacala">Los Reyes Ixtacala</option>
                <option value="Tlalnepantla">Tlalnepantla</option>
                <option value="Coacalco">Coacalco</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                WhatsApp de contacto
              </label>
              <input
                type="tel"
                required
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                Dirección o referencia
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                Horarios de atención
              </label>
              <input
                type="text"
                value={hours}
                onChange={(e) => setHours(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3A5656] mb-1">
              Servicios (separados por coma)
            </label>
            <input
              type="text"
              value={servicesText}
              onChange={(e) => setServicesText(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3A5656] mb-1">
              Descripción breve
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-4 pt-1">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#142323] min-h-[44px] cursor-pointer">
              <input
                type="checkbox"
                checked={isOpenNow}
                onChange={(e) => setIsOpenNow(e.target.checked)}
                className="w-4 h-4 accent-[#2F7879]"
              />
              <span>Mostrar como Abierto ahora</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[#142323] min-h-[44px] cursor-pointer">
              <input
                type="checkbox"
                checked={hasEmergency}
                onChange={(e) => setHasEmergency(e.target.checked)}
                className="w-4 h-4 accent-[#DF8A4D]"
              />
              <span>Atiende Urgencias 24h</span>
            </label>
          </div>

          <button
            type="submit"
            className="min-h-[48px] px-6 rounded-xl bg-[#2F7879] hover:bg-[#1F5758] text-white font-bold text-sm transition-colors"
          >
            Guardar cambios de ficha pública
          </button>
        </form>
      )}

      {/* Modal Crear / Editar Promoción */}
      {promoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setPromoModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#142323]">
                Publicar o actualizar promoción
              </h2>
              <button
                type="button"
                onClick={() => setPromoModalOpen(false)}
                aria-label="Cerrar"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5F7373] hover:bg-[#F2F6F5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateOrEditPromo} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                  Título de la promoción
                </label>
                <input
                  type="text"
                  required
                  value={promoTitle}
                  onChange={(e) => setPromoTitle(e.target.value)}
                  placeholder="Ej. ¡20% de descuento en baño y corte!"
                  className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Etiqueta corta
                  </label>
                  <input
                    type="text"
                    required
                    value={promoBadge}
                    onChange={(e) => setPromoBadge(e.target.value)}
                    placeholder="Ej. 20% Desct."
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Válido hasta
                  </label>
                  <input
                    type="date"
                    required
                    value={promoValidUntil}
                    onChange={(e) => setPromoValidUntil(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                  Condiciones o detalles
                </label>
                <textarea
                  rows={2}
                  value={promoDesc}
                  onChange={(e) => setPromoDesc(e.target.value)}
                  placeholder="Aplica presentando tu ficha de mascota o agendando por WhatsApp..."
                  className="w-full rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#DF8A4D] hover:bg-[#C56D30] text-white font-bold text-sm transition-colors"
              >
                Activar promoción ahora
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
