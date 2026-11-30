import React, { useState } from 'react';
import {
  Search,
  MapPin,
  Star,
  MessageCircle,
  Phone,
  Bookmark,
  Map as MapIcon,
  List,
  Clock,
  ShieldAlert,
} from 'lucide-react';
import { Business, BusinessCategory, Zone } from '../types';
import { MediaThumb } from './MediaThumb';
import { PLAN_WEIGHT, buildTelUrl } from '../utils/whatsapp';

interface DirectoryViewProps {
  businesses: Business[];
  savedPromoIds: string[];
  selectedZone: Zone | 'Todas';
  onSelectZone: (zone: Zone | 'Todas') => void;
  onToggleSavePromo: (businessId: string) => void;
  onContactBusiness: (business: Business, includePromo?: boolean) => void;
}

const CATEGORIES: Array<BusinessCategory | 'Todas'> = [
  'Todas',
  'Veterinaria',
  'Estética Canina',
  'Pet Shop',
  'Paseos',
  'Pensión',
  'Parque Pet-Friendly',
];

const ZONES: Array<Zone | 'Todas'> = [
  'Todas',
  'Los Reyes Ixtacala',
  'Tlalnepantla',
  'Coacalco',
];

export const DirectoryView: React.FC<DirectoryViewProps> = ({
  businesses,
  savedPromoIds,
  selectedZone,
  onSelectZone,
  onToggleSavePromo,
  onContactBusiness,
}) => {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<BusinessCategory | 'Todas'>('Todas');
  const [onlyPromos, setOnlyPromos] = useState(false);
  const [onlyEmergency, setOnlyEmergency] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [selectedMapBizId, setSelectedMapBizId] = useState<string>(businesses[0]?.id ?? '');

  const filteredBusinesses = businesses
    .filter((b) => {
      if (b.status === 'Suspendido') return false;
      if (selectedZone !== 'Todas' && b.zone !== selectedZone) return false;
      if (categoryFilter !== 'Todas' && b.category !== categoryFilter) return false;
      if (onlyPromos && (!b.promotion || !b.promotion.active)) return false;
      if (onlyEmergency && !b.hasEmergency) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${b.name} ${b.category} ${b.zone} ${b.services.join(' ')} ${b.promotion?.title ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const planDiff = PLAN_WEIGHT[b.plan] - PLAN_WEIGHT[a.plan];
      if (planDiff !== 0) return planDiff;
      return a.distanceKm - b.distanceKm;
    });

  const activeMapBiz =
    filteredBusinesses.find((b) => b.id === selectedMapBizId) ??
    filteredBusinesses[0] ??
    null;

  return (
    <div className="space-y-5">
      {/* Cabecera buscador inspirada en la captura 3 */}
      <section className="rounded-3xl bg-[#2F7879] text-white p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              Directorio y Promociones Locales
            </h1>
            <p className="text-xs sm:text-sm text-[#D6ECEB] mt-0.5">
              Contacto directo por WhatsApp sin comisiones ni intermediarios
            </p>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-white/15 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'list' ? 'bg-white text-[#1F5758]' : 'text-white'
              }`}
            >
              <List className="w-4 h-4" />
              <span>Lista</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'map' ? 'bg-white text-[#1F5758]' : 'text-white'
              }`}
            >
              <MapIcon className="w-4 h-4" />
              <span>Mapa</span>
            </button>
          </div>
        </div>

        {/* Barra de búsqueda */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5F7373] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="¿Qué servicio necesitas? (vacunas, baño, paseos...)"
              className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl bg-white text-[#142323] placeholder:text-[#6B7F7F] text-sm focus:outline-none focus:ring-2 focus:ring-[#DF8A4D]"
            />
          </div>
          <div className="relative sm:w-56">
            <MapPin className="w-4 h-4 text-[#2F7879] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedZone}
              onChange={(e) => onSelectZone(e.target.value as Zone | 'Todas')}
              aria-label="Filtrar por zona"
              className="w-full min-h-[46px] pl-10 pr-4 rounded-2xl bg-white text-[#142323] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#DF8A4D]"
            >
              {ZONES.map((z) => (
                <option key={z} value={z}>
                  {z === 'Todas' ? 'Todas las zonas' : z}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Filtros de categoría y switches */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          {CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#DF8A4D] text-white'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Subfiltros rápidos */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnlyPromos((v) => !v)}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
              onlyPromos
                ? 'bg-[#DF8A4D] border-[#DF8A4D] text-white'
                : 'bg-white border-[#D4DFDE] text-[#3A5656] hover:bg-[#F2F6F5]'
            }`}
          >
            Solo con promoción activa
          </button>
          <button
            type="button"
            onClick={() => setOnlyEmergency((v) => !v)}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
              onlyEmergency
                ? 'bg-[#2F7879] border-[#2F7879] text-white'
                : 'bg-white border-[#D4DFDE] text-[#3A5656] hover:bg-[#F2F6F5]'
            }`}
          >
            Urgencias 24h
          </button>
        </div>
        <p className="text-xs font-medium text-[#546A6A] tabular-nums">
          {filteredBusinesses.length} negocios disponibles
        </p>
      </div>

      {/* Vista Mapa Interactiva (inspirada en captura 3) */}
      {viewMode === 'map' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          <div className="lg:col-span-8 relative rounded-3xl overflow-hidden border border-[#D4DFDE] bg-[#E8EFEA] min-h-[420px] sm:min-h-[480px]">
            {/* Mapa estilizado de calles locales Los Reyes Ixtacala / Tlalnepantla / Coacalco */}
            <svg
              viewBox="0 0 800 520"
              className="w-full h-full object-cover absolute inset-0"
              aria-hidden="true"
            >
              <rect width="800" height="520" fill="#EAEFE8" />
              {/* Áreas verdes de parques */}
              <path d="M 460 310 Q 560 280 620 380 L 580 460 L 420 430 Z" fill="#C7DFC6" />
              <path d="M 100 70 Q 200 50 240 150 L 140 190 Z" fill="#CBE2CA" />
              <path d="M 600 40 L 760 40 L 760 150 L 630 140 Z" fill="#D4E6D2" />
              {/* Calles secundarias */}
              <g stroke="#FFFFFF" strokeWidth="7" fill="none" opacity="0.9">
                <path d="M 0 110 L 800 180" />
                <path d="M 0 260 L 800 220" />
                <path d="M 0 390 L 800 350" />
                <path d="M 160 0 L 130 520" />
                <path d="M 350 0 L 390 520" />
                <path d="M 550 0 L 520 520" />
                <path d="M 700 0 L 730 520" />
              </g>
              {/* Avenidas principales (Av. López Portillo / Av. de los Barrios) */}
              <g stroke="#FAF6E8" strokeWidth="14" fill="none">
                <path d="M -20 310 Q 380 270 820 150" />
                <path d="M 240 -10 Q 290 260 330 530" />
              </g>
              <text x="415" y="218" fill="#6F867D" fontSize="13" fontWeight="600" transform="rotate(-10 415 218)">
                Av. José López Portillo
              </text>
              <text x="200" y="450" fill="#6F867D" fontSize="13" fontWeight="600" transform="rotate(-82 200 450)">
                Av. de los Barrios
              </text>
              <text x="480" y="390" fill="#3E6E58" fontSize="14" fontWeight="700">
                Parque Central
              </text>
            </svg>

            {/* Pines clicables */}
            {filteredBusinesses.map((biz) => {
              const isSelected = activeMapBiz?.id === biz.id;
              const isOrange = biz.category === 'Estética Canina' || biz.category === 'Pet Shop';
              return (
                <button
                  key={biz.id}
                  type="button"
                  onClick={() => setSelectedMapBizId(biz.id)}
                  style={{
                    left: `${biz.mapCoords.x}%`,
                    top: `${biz.mapCoords.y}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 min-h-[40px] px-3 py-1.5 rounded-2xl text-xs font-bold shadow-md transition-transform flex items-center gap-1.5 whitespace-nowrap ${
                    isSelected
                      ? 'scale-110 z-20 ring-2 ring-white'
                      : 'z-10 hover:scale-105'
                  } ${
                    isOrange
                      ? 'bg-[#DF8A4D] text-white'
                      : 'bg-[#2F7879] text-white'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="max-w-[140px] truncate">{biz.name}</span>
                </button>
              );
            })}
          </div>

          {/* Tarjeta flotante / lateral del pin seleccionado */}
          <div className="lg:col-span-4">
            {activeMapBiz ? (
              <div className="rounded-3xl bg-white border border-[#E2E9E8] overflow-hidden shadow-sm h-full flex flex-col">
                <MediaThumb
                  src={activeMapBiz.image}
                  alt={activeMapBiz.name}
                  category={activeMapBiz.category}
                  className="w-full h-48 object-cover"
                />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#546A6A]">
                      <span className="font-semibold text-[#2F7879]">
                        {activeMapBiz.category}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#142323] tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-[#DF8A4D] text-[#DF8A4D]" />
                        {activeMapBiz.rating.toFixed(1)} · a {activeMapBiz.distanceKm} km
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-[#142323]">
                      {activeMapBiz.name}
                    </h2>
                    <p className="text-xs text-[#4B6363]">{activeMapBiz.address}</p>
                    <p className="text-xs text-[#546A6A]">{activeMapBiz.hours}</p>

                    {activeMapBiz.promotion?.active && (
                      <div className="rounded-2xl bg-[#FDF4EC] border border-[#F5D8BF] px-3.5 py-2.5">
                        <p className="text-xs font-bold text-[#C56D30]">
                          {activeMapBiz.promotion.discountBadge}
                        </p>
                        <p className="text-xs font-semibold text-[#142323] mt-0.5">
                          {activeMapBiz.promotion.title}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onContactBusiness(activeMapBiz, true)}
                      className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#22A958] hover:bg-[#1B904A] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp {activeMapBiz.whatsapp}</span>
                    </button>
                    <a
                      href={buildTelUrl(activeMapBiz.phone)}
                      aria-label={`Llamar a ${activeMapBiz.name}`}
                      className="min-h-[48px] min-w-[48px] rounded-xl bg-[#F0F5F4] hover:bg-[#E2ECEB] text-[#1F5758] flex items-center justify-center transition-colors"
                    >
                      <Phone className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl bg-white border border-[#E2E9E8] p-6 text-center text-sm text-[#5F7373]">
                No hay negocios que coincidan con tu búsqueda en el mapa.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Vista Lista (tarjetas jerarquizadas con contacto WhatsApp directo) */}
      {viewMode === 'list' && (
        <>
          {filteredBusinesses.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#E2E9E8] p-8 text-center">
              <p className="text-base font-semibold text-[#142323]">
                No encontramos negocios con esos filtros
              </p>
              <p className="text-sm text-[#5F7373] mt-1">
                Intenta ampliando a todas las zonas o limpiando la búsqueda.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategoryFilter('Todas');
                  onSelectZone('Todas');
                  setOnlyPromos(false);
                  setOnlyEmergency(false);
                }}
                className="mt-4 min-h-[44px] px-4 py-2 rounded-xl bg-[#2F7879] text-white text-sm font-semibold"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredBusinesses.map((biz) => {
                const isSaved = savedPromoIds.includes(biz.id);
                return (
                  <article
                    key={biz.id}
                    className="rounded-3xl bg-white border border-[#E2E9E8] overflow-hidden shadow-xs flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-44 bg-[#F2F6F5]">
                        <MediaThumb
                          src={biz.image}
                          alt={biz.name}
                          category={biz.category}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/30 to-transparent flex items-end justify-between p-3.5">
                          <span className="text-xs font-semibold text-white">
                            {biz.category} · {biz.zone}
                          </span>
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-white tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-[#F7B55E] text-[#F7B55E]" />
                            {biz.rating.toFixed(1)}
                          </span>
                        </div>
                      </div>

                      <div className="p-4 sm:p-5 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h2 className="text-base font-bold text-[#142323] leading-snug">
                              {biz.name}
                            </h2>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#546A6A] mt-1">
                              <span
                                className={
                                  biz.isOpenNow
                                    ? 'font-semibold text-[#1B7A43]'
                                    : 'font-semibold text-[#6E7C7C]'
                                }
                              >
                                {biz.isOpenNow ? 'Abierto ahora' : 'Cerrado'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">a {biz.distanceKm} km</span>
                              {biz.hasEmergency && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="inline-flex items-center gap-1 font-semibold text-[#C56D30]">
                                    <ShieldAlert className="w-3.5 h-3.5" />
                                    Urgencias 24h
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                          {biz.promotion?.active && (
                            <button
                              type="button"
                              onClick={() => onToggleSavePromo(biz.id)}
                              aria-label={isSaved ? 'Quitar promoción guardada' : 'Guardar promoción'}
                              className={`min-h-[44px] min-w-[44px] -mt-1 -mr-1 rounded-xl flex items-center justify-center transition-colors ${
                                isSaved
                                  ? 'bg-[#FDF4EC] text-[#DF8A4D]'
                                  : 'text-[#5F7373] hover:bg-[#F2F6F5]'
                              }`}
                            >
                              <Bookmark
                                className={`w-5 h-5 ${isSaved ? 'fill-[#DF8A4D]' : ''}`}
                              />
                            </button>
                          )}
                        </div>

                        <p className="text-xs text-[#4B6363] line-clamp-2 leading-relaxed">
                          {biz.description}
                        </p>

                        <div className="flex items-center gap-1.5 text-xs text-[#546A6A]">
                          <Clock className="w-3.5 h-3.5 text-[#2F7879] shrink-0" />
                          <span className="truncate">{biz.hours}</span>
                        </div>

                        <p className="text-xs text-[#546A6A] truncate">
                          Servicios: {biz.services.slice(0, 3).join(' · ')}
                        </p>

                        {biz.promotion && biz.promotion.active && (
                          <div className="rounded-2xl bg-[#FDF4EC] border border-[#F5D8BF] px-3.5 py-2.5">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-[#C56D30]">
                                Promoción activa · {biz.promotion.discountBadge}
                              </span>
                              {biz.plan !== 'Básico' && (
                                <span className="text-[11px] font-medium text-[#7C5332]">
                                  {biz.plan}
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-semibold text-[#142323] mt-0.5">
                              {biz.promotion.title}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="px-4 sm:px-5 pb-4 sm:pb-5 flex gap-2">
                      <button
                        type="button"
                        onClick={() => onContactBusiness(biz, true)}
                        className="flex-1 min-h-[46px] px-4 rounded-xl bg-[#22A958] hover:bg-[#1B904A] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>WhatsApp · {biz.whatsapp}</span>
                      </button>
                      <a
                        href={buildTelUrl(biz.phone)}
                        aria-label={`Llamar a ${biz.name}`}
                        className="min-h-[46px] min-w-[46px] rounded-xl bg-[#F0F5F4] hover:bg-[#E2ECEB] text-[#1F5758] flex items-center justify-center transition-colors shrink-0"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
