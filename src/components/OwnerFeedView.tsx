import React, { useState } from 'react';
import {
  Heart,
  MessageSquare,
  MapPin,
  Plus,
  MessageCircle,
  BellRing,
  CalendarClock,
  ChevronRight,
  X,
} from 'lucide-react';
import {
  AlertItem,
  Business,
  CommunityPost,
  OwnerTab,
  PetProfile,
  Zone,
} from '../types';
import { MediaThumb } from './MediaThumb';
import { formatShortDate } from '../utils/whatsapp';

interface OwnerFeedViewProps {
  posts: CommunityPost[];
  alerts: AlertItem[];
  businesses: Business[];
  pets: PetProfile[];
  selectedZone: Zone | 'Todas';
  onSelectZone: (zone: Zone | 'Todas') => void;
  onToggleLike: (postId: string) => void;
  onCreatePost: (post: Omit<CommunityPost, 'id' | 'createdAt' | 'likes' | 'commentsCount' | 'moderationStatus'>) => void;
  onContactBusiness: (business: Business) => void;
  onNavigateTab: (tab: OwnerTab) => void;
}

const ZONES: Array<Zone | 'Todas'> = [
  'Todas',
  'Los Reyes Ixtacala',
  'Tlalnepantla',
  'Coacalco',
];

const CATEGORIES: Array<CommunityPost['category'] | 'Todo'> = [
  'Todo',
  'Comunidad',
  'Perdidos',
  'Veterinarias',
  'Adopciones',
];

export const OwnerFeedView: React.FC<OwnerFeedViewProps> = ({
  posts,
  alerts,
  businesses,
  pets,
  selectedZone,
  onSelectZone,
  onToggleLike,
  onCreatePost,
  onContactBusiness,
  onNavigateTab,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<CommunityPost['category'] | 'Todo'>('Todo');
  const [composerOpen, setComposerOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newZone, setNewZone] = useState<Zone>('Los Reyes Ixtacala');
  const [newCategory, setNewCategory] = useState<CommunityPost['category']>('Comunidad');

  const visiblePosts = posts.filter((post) => {
    if (post.moderationStatus !== 'approved') return false;
    if (selectedZone !== 'Todas' && post.zone !== selectedZone) return false;
    if (categoryFilter !== 'Todo' && post.category !== categoryFilter) return false;
    return true;
  });

  const activeLostAlerts = alerts.filter(
    (a) => a.type === 'lost' && a.status === 'active' && a.moderationStatus === 'approved'
  );

  const featuredPromos = businesses
    .filter((b) => b.status === 'Activo' && b.promotion?.active)
    .slice(0, 3);

  const upcomingReminders = pets
    .flatMap((pet) =>
      pet.records
        .filter((r) => !r.completed)
        .map((r) => ({ ...r, petName: pet.name, petBreed: pet.breed }))
    )
    .sort((a, b) => a.nextDueDate.localeCompare(b.nextDueDate))
    .slice(0, 3);

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newBody.trim()) return;
    onCreatePost({
      authorName: 'Mariana G.',
      authorRoleLabel: `Vecina de ${newZone}`,
      zone: newZone,
      category: newCategory,
      title: newTitle.trim(),
      body: newBody.trim(),
    });
    setNewTitle('');
    setNewBody('');
    setComposerOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Zona y acción rápida */}
      <section className="rounded-3xl bg-gradient-to-br from-[#2F7879] to-[#1F5758] text-white p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#CFE7E6]">
              Red vecinal de mascotas · Estado de México
            </p>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight mt-1 text-balance">
              Tu comunidad pet en Los Reyes Ixtacala, Tlalnepantla y Coacalco
            </h1>
            <p className="text-sm text-[#DCEEEC] mt-1.5 leading-relaxed">
              Reportes vecinales, alertas rápidas y contacto directo por WhatsApp con veterinarias y servicios de confianza.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#DF8A4D] hover:bg-[#C56D30] text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Publicar aviso</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab('alerts')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <BellRing className="w-4 h-4" />
              <span>Ver alertas ({activeLostAlerts.length})</span>
            </button>
          </div>
        </div>

        {/* Filtros de zona */}
        <div className="mt-5 pt-4 border-t border-white/15 flex items-center gap-2 overflow-x-auto no-scrollbar">
          <MapPin className="w-4 h-4 text-[#F8C39C] shrink-0" />
          {ZONES.map((zone) => {
            const active = selectedZone === zone;
            return (
              <button
                key={zone}
                type="button"
                onClick={() => onSelectZone(zone)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#1F5758]'
                    : 'bg-white/10 text-white/90 hover:bg-white/20'
                }`}
              >
                {zone === 'Todas' ? 'Todas las zonas' : zone}
              </button>
            );
          })}
        </div>
      </section>

      {/* Layout 2 columnas en desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna principal: filtros rápidos + feed */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center gap-1.5 p-1 bg-white rounded-2xl border border-[#E2E9E8] overflow-x-auto no-scrollbar">
            {CATEGORIES.map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#2F7879] text-white'
                      : 'text-[#4B6363] hover:bg-[#F2F6F5]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {activeLostAlerts.length > 0 && (categoryFilter === 'Todo' || categoryFilter === 'Perdidos') && (
            <div className="rounded-3xl bg-[#FDF4EC] border border-[#F3CEAE] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 bg-white">
                  <MediaThumb
                    src={activeLostAlerts[0].image}
                    alt={activeLostAlerts[0].petName}
                    category={activeLostAlerts[0].species}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#C56D30]">
                    Alerta urgente · {activeLostAlerts[0].zone}
                  </p>
                  <h2 className="text-base font-bold text-[#142323]">
                    Se busca a {activeLostAlerts[0].petName} ({activeLostAlerts[0].breed})
                  </h2>
                  <p className="text-xs text-[#546A6A] mt-0.5 line-clamp-2">
                    Visto cerca de {activeLostAlerts[0].locationRef}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTab('alerts')}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[#DF8A4D] hover:bg-[#C56D30] text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Ver tablón de alertas</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {visiblePosts.length === 0 ? (
            <div className="rounded-3xl bg-white border border-[#E2E9E8] p-8 text-center">
              <p className="text-base font-semibold text-[#142323]">
                No hay avisos en esta categoría o zona todavía
              </p>
              <p className="text-sm text-[#5F7373] mt-1">
                Prueba seleccionando Todas las zonas o publica un aviso para tus vecinos.
              </p>
              <button
                type="button"
                onClick={() => {
                  onSelectZone('Todas');
                  setCategoryFilter('Todo');
                }}
                className="mt-4 min-h-[44px] px-4 py-2 rounded-xl bg-[#2F7879] text-white text-sm font-semibold"
              >
                Mostrar todo el feed
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {visiblePosts.map((post) => {
                const linkedBusiness = post.linkedBusinessId
                  ? businesses.find((b) => b.id === post.linkedBusinessId)
                  : undefined;
                return (
                  <article
                    key={post.id}
                    className="rounded-3xl bg-white border border-[#E2E9E8] overflow-hidden shadow-xs"
                  >
                    <div className="p-4 sm:p-5 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#546A6A]">
                            <span className="font-semibold text-[#142323]">
                              {post.authorName}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{post.authorRoleLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span>{post.zone}</span>
                            <span aria-hidden="true">·</span>
                            <span>{post.createdAt}</span>
                          </div>
                          <h3 className="text-base sm:text-lg font-bold text-[#142323] mt-1.5 leading-snug">
                            {post.title}
                          </h3>
                        </div>
                        <span className="text-xs font-semibold text-[#2F7879] whitespace-nowrap shrink-0">
                          {post.category}
                        </span>
                      </div>

                      <p className="text-sm text-[#394D4D] leading-relaxed">
                        {post.body}
                      </p>

                      {post.image && (
                        <div className="rounded-2xl overflow-hidden bg-[#F2F6F5]">
                          <MediaThumb
                            src={post.image}
                            alt={post.title}
                            className="w-full h-56 sm:h-64 object-cover"
                          />
                        </div>
                      )}

                      <div className="pt-2 border-t border-[#EEF2F1] flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onToggleLike(post.id)}
                            className={`min-h-[44px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                              post.likedByMe
                                ? 'bg-[#FDF4EC] text-[#C56D30]'
                                : 'text-[#4B6363] hover:bg-[#F2F6F5]'
                            }`}
                          >
                            <Heart
                              className={`w-4 h-4 ${post.likedByMe ? 'fill-[#DF8A4D] text-[#DF8A4D]' : ''}`}
                            />
                            <span className="tabular-nums">{post.likes} útiles</span>
                          </button>
                          <span className="min-h-[44px] px-2 text-xs text-[#5F7373] inline-flex items-center gap-1.5">
                            <MessageSquare className="w-4 h-4" />
                            <span className="tabular-nums">{post.commentsCount} respuestas</span>
                          </span>
                        </div>

                        {linkedBusiness && (
                          <button
                            type="button"
                            onClick={() => onContactBusiness(linkedBusiness)}
                            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#22A958] hover:bg-[#1B904A] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span>WhatsApp directo</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Columna derecha en desktop / resumen abajo en móvil */}
        <aside className="lg:col-span-4 space-y-4">
          {/* Próximos recordatorios */}
          <div className="rounded-3xl bg-white border border-[#E2E9E8] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#142323]">
                Recordatorios de salud
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab('pets')}
                className="text-xs font-semibold text-[#2F7879] hover:underline whitespace-nowrap shrink-0"
              >
                Ver carnet
              </button>
            </div>
            {upcomingReminders.length === 0 ? (
              <p className="text-xs text-[#5F7373]">
                Todas las vacunas y desparasitaciones están al día.
              </p>
            ) : (
              <div className="divide-y divide-[#EEF2F1]">
                {upcomingReminders.map((rem) => (
                  <div key={rem.id} className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-[#142323]">
                        {rem.petName} · {rem.name}
                      </p>
                      <p className="text-xs text-[#5F7373] mt-0.5">
                        {rem.kind} · {rem.clinic}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#C56D30] whitespace-nowrap shrink-0 tabular-nums">
                      <CalendarClock className="w-3.5 h-3.5" />
                      {formatShortDate(rem.nextDueDate)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Promociones destacadas */}
          <div className="rounded-3xl bg-white border border-[#E2E9E8] p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#142323]">
                Promociones de la zona
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab('directory')}
                className="text-xs font-semibold text-[#2F7879] hover:underline whitespace-nowrap shrink-0"
              >
                Directorio
              </button>
            </div>
            <div className="space-y-3">
              {featuredPromos.map((biz) => (
                <div
                  key={biz.id}
                  className="p-3.5 rounded-2xl bg-[#F7FAF9] border border-[#E6EEEE] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#546A6A]">
                    <span className="font-medium">{biz.zone}</span>
                    <span className="font-bold text-[#C56D30]">
                      {biz.promotion?.discountBadge}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#142323] leading-snug">
                    {biz.promotion?.title}
                  </p>
                  <p className="text-xs text-[#4B6363]">{biz.name}</p>
                  <button
                    type="button"
                    onClick={() => onContactBusiness(biz)}
                    className="w-full min-h-[44px] mt-1 rounded-xl bg-[#22A958] hover:bg-[#1B904A] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Pedir promo por WhatsApp</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {/* Modal para publicar aviso */}
      {composerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setComposerOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#142323]">
                Publicar aviso vecinal
              </h2>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                aria-label="Cerrar"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5F7373] hover:bg-[#F2F6F5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitPost} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Zona
                  </label>
                  <select
                    value={newZone}
                    onChange={(e) => setNewZone(e.target.value as Zone)}
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                  >
                    <option value="Los Reyes Ixtacala">Los Reyes Ixtacala</option>
                    <option value="Tlalnepantla">Tlalnepantla</option>
                    <option value="Coacalco">Coacalco</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Categoría
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) =>
                      setNewCategory(e.target.value as CommunityPost['category'])
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                  >
                    <option value="Comunidad">Comunidad</option>
                    <option value="Veterinarias">Veterinarias</option>
                    <option value="Perdidos">Perdidos</option>
                    <option value="Adopciones">Adopciones</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                  Título del aviso
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Paseo grupal sabatino en Parque Central"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                  Detalles para tus vecinos
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Comparte ubicación de referencia, horarios o recomendaciones..."
                  value={newBody}
                  onChange={(e) => setNewBody(e.target.value)}
                  className="w-full rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 py-2.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#2F7879] hover:bg-[#1F5758] text-white font-semibold text-sm transition-colors"
              >
                Publicar en la comunidad
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
