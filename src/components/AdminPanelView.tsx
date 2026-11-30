import React, { useState } from 'react';
import {
  Plus,
  Check,
  RefreshCw,
  Trash2,
  Star,
  Store,
  Wallet,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  AlertItem,
  Business,
  BusinessCategory,
  CommunityPost,
  PlanTier,
  SubscriptionStatus,
  Zone,
} from '../types';
import { PLAN_PRICES_MXN, formatShortDate } from '../utils/whatsapp';

interface AdminPanelViewProps {
  brandName: string;
  onUpdateBrandName: (name: string) => void;
  businesses: Business[];
  alerts: AlertItem[];
  posts: CommunityPost[];
  onChangeBusinessPlan: (businessId: string, plan: PlanTier) => void;
  onChangeBusinessStatus: (businessId: string, status: SubscriptionStatus) => void;
  onRenewBusinessCycle: (businessId: string) => void;
  onCreateBusiness: (biz: Omit<Business, 'id' | 'monthlyViews' | 'whatsappClicks' | 'savedPromosCount' | 'rating' | 'distanceKm' | 'mapCoords' | 'promotion'>) => void;
  onApproveAlert: (alertId: string) => void;
  onToggleAlertFeatured: (alertId: string) => void;
  onDeleteAlert: (alertId: string) => void;
  onDeletePost: (postId: string) => void;
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  brandName,
  onUpdateBrandName,
  businesses,
  alerts,
  posts,
  onChangeBusinessPlan,
  onChangeBusinessStatus,
  onRenewBusinessCycle,
  onCreateBusiness,
  onApproveAlert,
  onToggleAlertFeatured,
  onDeleteAlert,
  onDeletePost,
}) => {
  const [adminTab, setAdminTab] = useState<'comercios' | 'moderacion'>('comercios');
  const [statusFilter, setStatusFilter] = useState<SubscriptionStatus | 'Todos'>('Todos');
  const [newBizOpen, setNewBizOpen] = useState(false);
  const [brandDraft, setBrandDraft] = useState(brandName);

  // Alta comercio form
  const [bizName, setBizName] = useState('');
  const [bizCategory, setBizCategory] = useState<BusinessCategory>('Veterinaria');
  const [bizZone, setBizZone] = useState<Zone>('Los Reyes Ixtacala');
  const [bizAddress, setBizAddress] = useState('');
  const [bizHours, setBizHours] = useState('Lun–Sáb 9:00 a 19:00');
  const [bizWhatsapp, setBizWhatsapp] = useState('');
  const [bizPlan, setBizPlan] = useState<PlanTier>('Destacado');

  const activeBusinesses = businesses.filter((b) => b.status === 'Activo');
  const monthlyMRR = businesses
    .filter((b) => b.status !== 'Suspendido')
    .reduce((acc, b) => acc + PLAN_PRICES_MXN[b.plan], 0);
  const totalWhatsAppLeads = businesses.reduce(
    (acc, b) => acc + b.whatsappClicks,
    0
  );
  const pendingAlerts = alerts.filter((a) => a.moderationStatus === 'pending');

  const zoneBreakdown = (['Los Reyes Ixtacala', 'Tlalnepantla', 'Coacalco'] as Zone[]).map(
    (z) => ({
      zone: z,
      count: businesses.filter((b) => b.zone === z && b.status !== 'Suspendido').length,
      clicks: businesses
        .filter((b) => b.zone === z)
        .reduce((sum, b) => sum + b.whatsappClicks, 0),
    })
  );

  const maxZoneClicks = Math.max(1, ...zoneBreakdown.map((z) => z.clicks));

  const visibleBusinesses = businesses.filter(
    (b) => statusFilter === 'Todos' || b.status === statusFilter
  );

  const handleCreateBiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bizName.trim() || !bizWhatsapp.trim()) return;
    onCreateBusiness({
      name: bizName.trim(),
      category: bizCategory,
      zone: bizZone,
      address: bizAddress.trim() || `${bizZone}, Estado de México`,
      hours: bizHours.trim(),
      isOpenNow: true,
      hasEmergency: bizCategory === 'Veterinaria',
      whatsapp: bizWhatsapp.trim(),
      phone: bizWhatsapp.trim(),
      services: [bizCategory, 'Atención por WhatsApp'],
      description: `Servicio local de ${bizCategory.toLowerCase()} en ${bizZone}.`,
      plan: bizPlan,
      status: 'Activo',
      renewalDate: '2026-12-30',
    });
    setBizName('');
    setBizAddress('');
    setBizWhatsapp('');
    setNewBizOpen(false);
  };

  const handleSaveBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (brandDraft.trim()) {
      onUpdateBrandName(brandDraft.trim());
    }
  };

  return (
    <div className="space-y-6">
      {/* Cabecera Admin */}
      <section className="rounded-3xl bg-[#1F5758] text-white p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#CFE7E6]">
              Consola de Administración y Suscripciones
            </p>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight mt-0.5">
              Gestión de Comercios, Planes y Moderación
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setNewBizOpen(true)}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#DF8A4D] hover:bg-[#C56D30] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Alta de comercio</span>
          </button>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-white/15">
          <button
            type="button"
            onClick={() => setAdminTab('comercios')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              adminTab === 'comercios' ? 'bg-white text-[#1F5758]' : 'text-white'
            }`}
          >
            Comercios y Planes ({businesses.length})
          </button>
          <button
            type="button"
            onClick={() => setAdminTab('moderacion')}
            className={`min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              adminTab === 'moderacion' ? 'bg-white text-[#1F5758]' : 'text-white'
            }`}
          >
            Moderación y Marca ({pendingAlerts.length} pendientes)
          </button>
        </div>
      </section>

      {/* KPIs Generales */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-3xl bg-white border border-[#E2E9E8] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#546A6A]">
            <span>Comercios activos</span>
            <Store className="w-4 h-4 text-[#2F7879]" />
          </div>
          <p className="text-3xl font-extrabold text-[#142323] mt-2 tabular-nums">
            {activeBusinesses.length} / {businesses.length}
          </p>
          <p className="text-xs text-[#5F7373] mt-1">
            {businesses.filter((b) => b.status === 'Por vencer').length} por vencer este ciclo
          </p>
        </div>

        <div className="rounded-3xl bg-white border border-[#E2E9E8] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#546A6A]">
            <span>Recurrencia mensual (MRR)</span>
            <Wallet className="w-4 h-4 text-[#DF8A4D]" />
          </div>
          <p className="text-3xl font-extrabold text-[#DF8A4D] mt-2 tabular-nums">
            ${monthlyMRR.toLocaleString('es-MX')}
          </p>
          <p className="text-xs text-[#5F7373] mt-1">MXN proyectados este mes</p>
        </div>

        <div className="rounded-3xl bg-white border border-[#E2E9E8] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#546A6A]">
            <span>Clics totales a WhatsApp</span>
            <MessageCircle className="w-4 h-4 text-[#22A958]" />
          </div>
          <p className="text-3xl font-extrabold text-[#142323] mt-2 tabular-nums">
            {totalWhatsAppLeads}
          </p>
          <p className="text-xs text-[#5F7373] mt-1">Conversiones directas locales</p>
        </div>

        <div className="rounded-3xl bg-white border border-[#E2E9E8] p-4 sm:p-5 space-y-2">
          <p className="text-xs font-medium text-[#546A6A]">Demanda por zona</p>
          {zoneBreakdown.map((item) => (
            <div key={item.zone} className="space-y-1">
              <div className="flex justify-between text-[11px] font-semibold text-[#142323]">
                <span className="truncate">{item.zone}</span>
                <span className="tabular-nums text-[#2F7879]">{item.clicks} clics</span>
              </div>
              <div className="h-1.5 rounded-full bg-[#EDF2F1] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#2F7879]"
                  style={{ width: `${Math.round((item.clicks / maxZoneClicks) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {adminTab === 'comercios' ? (
        <section className="rounded-3xl bg-white border border-[#E2E9E8] p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#142323]">
              Suscripciones de Negocios
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {(['Todos', 'Activo', 'Por vencer', 'Suspendido'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
                      statusFilter === st
                        ? 'bg-[#2F7879] border-[#2F7879] text-white'
                        : 'bg-white border-[#D4DFDE] text-[#4B6363]'
                    }`}
                  >
                    {st}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="divide-y divide-[#EEF2F1]">
            {visibleBusinesses.map((biz) => (
              <div
                key={biz.id}
                className="py-4 first:pt-1 last:pb-1 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#546A6A]">
                    <span className="font-bold text-sm text-[#142323]">
                      {biz.name}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{biz.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{biz.zone}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5F7373] tabular-nums">
                    <span>WhatsApp: {biz.whatsapp}</span>
                    <span aria-hidden="true">·</span>
                    <span>{biz.whatsappClicks} clics este mes</span>
                    <span aria-hidden="true">·</span>
                    <span>Vence: {formatShortDate(biz.renewalDate)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <select
                    value={biz.plan}
                    onChange={(e) =>
                      onChangeBusinessPlan(biz.id, e.target.value as PlanTier)
                    }
                    aria-label={`Plan de ${biz.name}`}
                    className="min-h-[42px] px-3 rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] text-xs font-semibold text-[#142323]"
                  >
                    <option value="Básico">Básico ($299)</option>
                    <option value="Destacado">Destacado ($599)</option>
                    <option value="Pro">Pro ($999)</option>
                  </select>

                  <select
                    value={biz.status}
                    onChange={(e) =>
                      onChangeBusinessStatus(
                        biz.id,
                        e.target.value as SubscriptionStatus
                      )
                    }
                    aria-label={`Estatus de ${biz.name}`}
                    className={`min-h-[42px] px-3 rounded-xl border text-xs font-bold ${
                      biz.status === 'Activo'
                        ? 'bg-[#E6F4EC] border-[#B4DFC6] text-[#1B7A43]'
                        : biz.status === 'Por vencer'
                        ? 'bg-[#FDF4EC] border-[#F3CEAE] text-[#C56D30]'
                        : 'bg-[#F0F2F2] border-[#D0D7D7] text-[#5F6C6C]'
                    }`}
                  >
                    <option value="Activo">Activo</option>
                    <option value="Por vencer">Por vencer</option>
                    <option value="Suspendido">Suspendido</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => onRenewBusinessCycle(biz.id)}
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#2F7879] hover:bg-[#1F5758] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Renovar mes</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Moderación de alertas */}
          <section className="lg:col-span-8 rounded-3xl bg-white border border-[#E2E9E8] p-5 space-y-4">
            <h2 className="text-lg font-bold text-[#142323]">
              Moderación de Alertas y Avisos
            </h2>
            <div className="divide-y divide-[#EEF2F1]">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span
                        className={`font-bold ${
                          alert.moderationStatus === 'pending'
                            ? 'text-[#C56D30]'
                            : 'text-[#1B7A43]'
                        }`}
                      >
                        {alert.moderationStatus === 'pending'
                          ? 'Pendiente de revisión'
                          : 'Publicada'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-semibold text-[#142323]">
                        {alert.type === 'lost' ? 'Perdido' : 'Adopción'}: {alert.petName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#546A6A]">{alert.zone}</span>
                    </div>
                    <p className="text-xs text-[#4B6363]">{alert.locationRef}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {alert.moderationStatus === 'pending' && (
                      <button
                        type="button"
                        onClick={() => onApproveAlert(alert.id)}
                        className="min-h-[38px] px-3 rounded-xl bg-[#22A958] text-white text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Aprobar</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleAlertFeatured(alert.id)}
                      className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-1 ${
                        alert.featured
                          ? 'bg-[#FDF4EC] border-[#DF8A4D] text-[#C56D30]'
                          : 'border-[#D4DFDE] text-[#4B6363]'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" />
                      <span>{alert.featured ? 'Destacada' : 'Destacar'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteAlert(alert.id)}
                      aria-label={`Eliminar alerta de ${alert.petName}`}
                      className="min-h-[38px] min-w-[38px] rounded-xl border border-[#F0D4D4] text-[#B33A3A] hover:bg-[#FDF2F2] flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#EEF2F1] space-y-2">
              <h3 className="text-sm font-bold text-[#142323]">
                Publicaciones del Feed Local ({posts.length})
              </h3>
              <div className="divide-y divide-[#EEF2F1]">
                {posts.map((post) => (
                  <div
                    key={post.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#142323] truncate">
                        {post.title}
                      </p>
                      <p className="text-[11px] text-[#546A6A]">
                        {post.authorName} · {post.zone} · {post.category}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeletePost(post.id)}
                      aria-label="Eliminar publicación"
                      className="min-h-[38px] min-w-[38px] rounded-xl border border-[#F0D4D4] text-[#B33A3A] hover:bg-[#FDF2F2] flex items-center justify-center shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Nombre editable de la comunidad */}
          <aside className="lg:col-span-4 rounded-3xl bg-white border border-[#E2E9E8] p-5 space-y-3">
            <h2 className="text-base font-bold text-[#142323]">
              Identidad de la Comunidad
            </h2>
            <p className="text-xs text-[#546A6A]">
              Puedes personalizar el nombre visible de la aplicación para tus zonas locales.
            </p>
            <form onSubmit={handleSaveBrand} className="space-y-3">
              <input
                type="text"
                required
                value={brandDraft}
                onChange={(e) => setBrandDraft(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm font-semibold"
              />
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-[#2F7879] hover:bg-[#1F5758] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Actualizar nombre</span>
              </button>
            </form>
          </aside>
        </div>
      )}

      {/* Modal Alta de Comercio */}
      {newBizOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setNewBizOpen(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#142323]">
                Alta de nuevo comercio
              </h2>
              <button
                type="button"
                onClick={() => setNewBizOpen(false)}
                aria-label="Cerrar"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5F7373] hover:bg-[#F2F6F5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateBiz} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                  Nombre comercial
                </label>
                <input
                  type="text"
                  required
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                  placeholder="Ej. Veterinaria El Mirador"
                  className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Categoría
                  </label>
                  <select
                    value={bizCategory}
                    onChange={(e) =>
                      setBizCategory(e.target.value as BusinessCategory)
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                  >
                    <option value="Veterinaria">Veterinaria</option>
                    <option value="Estética Canina">Estética Canina</option>
                    <option value="Pet Shop">Pet Shop</option>
                    <option value="Paseos">Paseos</option>
                    <option value="Pensión">Pensión</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Zona
                  </label>
                  <select
                    value={bizZone}
                    onChange={(e) => setBizZone(e.target.value as Zone)}
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                  >
                    <option value="Los Reyes Ixtacala">Los Reyes Ixtacala</option>
                    <option value="Tlalnepantla">Tlalnepantla</option>
                    <option value="Coacalco">Coacalco</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    value={bizWhatsapp}
                    onChange={(e) => setBizWhatsapp(e.target.value)}
                    placeholder="55 1234 5678"
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Plan mensual
                  </label>
                  <select
                    value={bizPlan}
                    onChange={(e) => setBizPlan(e.target.value as PlanTier)}
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                  >
                    <option value="Básico">Básico ($299)</option>
                    <option value="Destacado">Destacado ($599)</option>
                    <option value="Pro">Pro ($999)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                  Dirección y horarios
                </label>
                <input
                  type="text"
                  value={bizAddress}
                  onChange={(e) => setBizAddress(e.target.value)}
                  placeholder="Calle / Avenida de referencia"
                  className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm mb-2"
                />
                <input
                  type="text"
                  value={bizHours}
                  onChange={(e) => setBizHours(e.target.value)}
                  placeholder="Horarios"
                  className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#2F7879] hover:bg-[#1F5758] text-white font-bold text-sm transition-colors"
              >
                Registrar comercio y activar
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
