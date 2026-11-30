import React, { useState, useEffect } from 'react';
import {
  Home,
  MapPin,
  Bell,
  PawPrint,
  Store,
  ShieldCheck,
  User,
  RotateCcw,
} from 'lucide-react';
import {
  AlertItem,
  AppState,
  Business,
  CommunityPost,
  OwnerTab,
  PetProfile,
  PlanTier,
  Promotion,
  Role,
  SubscriptionStatus,
  VaccineRecord,
  Zone,
} from './types';
import { SEED_STATE } from './data/seedData';
import { OwnerFeedView } from './components/OwnerFeedView';
import { DirectoryView } from './components/DirectoryView';
import { AlertsView } from './components/AlertsView';
import { MyPetsView } from './components/MyPetsView';
import { BusinessPanelView } from './components/BusinessPanelView';
import { AdminPanelView } from './components/AdminPanelView';
import { WhatsAppModal } from './components/WhatsAppModal';

const STORAGE_KEY = 'huellitas_locales_state_v1';

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (!parsed.businesses || !parsed.alerts || !parsed.pets) {
      return SEED_STATE;
    }
    return {
      ...SEED_STATE,
      ...parsed,
    };
  } catch {
    return SEED_STATE;
  }
}

export default function App() {
  const [state, setState] = useState<AppState>(loadInitialState);
  const [ownerTab, setOwnerTab] = useState<OwnerTab>('feed');
  const [selectedZone, setSelectedZone] = useState<Zone | 'Todas'>('Todas');
  const [waTarget, setWaTarget] = useState<{
    business: Business;
    includePromo: boolean;
  } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const activeAlertsCount = state.alerts.filter(
    (a) => a.type === 'lost' && a.status === 'active' && a.moderationStatus === 'approved'
  ).length;

  const handleResetDemo = () => {
    setState(SEED_STATE);
    setOwnerTab('feed');
    setSelectedZone('Todas');
  };

  const handleRoleChange = (role: Role) => {
    setState((prev) => ({ ...prev, role }));
  };

  const handleContactBusiness = (business: Business, includePromo = true) => {
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) =>
        b.id === business.id
          ? {
              ...b,
              whatsappClicks: b.whatsappClicks + 1,
              monthlyViews: b.monthlyViews + 1,
            }
          : b
      ),
    }));
    setWaTarget({ business, includePromo });
  };

  const handleToggleSavePromo = (businessId: string) => {
    setState((prev) => {
      const exists = prev.savedBusinessPromoIds.includes(businessId);
      const nextSaved = exists
        ? prev.savedBusinessPromoIds.filter((id) => id !== businessId)
        : [...prev.savedBusinessPromoIds, businessId];
      return {
        ...prev,
        savedBusinessPromoIds: nextSaved,
        businesses: prev.businesses.map((b) =>
          b.id === businessId
            ? {
                ...b,
                savedPromosCount: Math.max(
                  0,
                  b.savedPromosCount + (exists ? -1 : 1)
                ),
              }
            : b
        ),
      };
    });
  };

  const handleToggleLikePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              likedByMe: !p.likedByMe,
              likes: p.likes + (p.likedByMe ? -1 : 1),
            }
          : p
      ),
    }));
  };

  const handleCreatePost = (
    draft: Omit<
      CommunityPost,
      'id' | 'createdAt' | 'likes' | 'commentsCount' | 'moderationStatus'
    >
  ) => {
    const newPost: CommunityPost = {
      ...draft,
      id: `post-${Date.now()}`,
      createdAt: 'Ahora',
      likes: 1,
      likedByMe: true,
      commentsCount: 0,
      moderationStatus: 'approved',
    };
    setState((prev) => ({ ...prev, posts: [newPost, ...prev.posts] }));
  };

  const handleCreateAlert = (
    draft: Omit<AlertItem, 'id' | 'status' | 'moderationStatus'>
  ) => {
    const newAlert: AlertItem = {
      ...draft,
      id: `alert-${Date.now()}`,
      status: 'active',
      moderationStatus: 'approved',
    };
    setState((prev) => ({ ...prev, alerts: [newAlert, ...prev.alerts] }));
  };

  const handleToggleAlertResolved = (alertId: string) => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) =>
        a.id === alertId
          ? { ...a, status: a.status === 'active' ? 'resolved' : 'active' }
          : a
      ),
    }));
  };

  const handleAddPet = (draft: Omit<PetProfile, 'id' | 'records'>) => {
    const newPet: PetProfile = {
      ...draft,
      id: `pet-${Date.now()}`,
      records: [],
    };
    setState((prev) => ({ ...prev, pets: [...prev.pets, newPet] }));
  };

  const handleUpdatePet = (petId: string, patch: Partial<PetProfile>) => {
    setState((prev) => ({
      ...prev,
      pets: prev.pets.map((p) => (p.id === petId ? { ...p, ...patch } : p)),
    }));
  };

  const handleAddRecord = (
    petId: string,
    record: Omit<VaccineRecord, 'id'>
  ) => {
    const nextRec: VaccineRecord = { ...record, id: `rec-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      pets: prev.pets.map((p) =>
        p.id === petId ? { ...p, records: [nextRec, ...p.records] } : p
      ),
    }));
  };

  const handleToggleRecordComplete = (petId: string, recordId: string) => {
    setState((prev) => ({
      ...prev,
      pets: prev.pets.map((p) =>
        p.id === petId
          ? {
              ...p,
              records: p.records.map((r) =>
                r.id === recordId ? { ...r, completed: !r.completed } : r
              ),
            }
          : p
      ),
    }));
  };

  const handleUpdateBusiness = (
    businessId: string,
    patch: Partial<Business>
  ) => {
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) =>
        b.id === businessId ? { ...b, ...patch } : b
      ),
    }));
  };

  const handleSavePromotion = (businessId: string, promo: Promotion) => {
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) =>
        b.id === businessId ? { ...b, promotion: promo } : b
      ),
    }));
  };

  const handleTogglePromoActive = (businessId: string) => {
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) =>
        b.id === businessId && b.promotion
          ? {
              ...b,
              promotion: { ...b.promotion, active: !b.promotion.active },
            }
          : b
      ),
    }));
  };

  const handleToggleAutoRenew = (businessId: string) => {
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) =>
        b.id === businessId && b.promotion
          ? {
              ...b,
              promotion: { ...b.promotion, autoRenew: !b.promotion.autoRenew },
            }
          : b
      ),
    }));
  };

  const handleChangeBusinessPlan = (businessId: string, plan: PlanTier) => {
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) =>
        b.id === businessId ? { ...b, plan } : b
      ),
    }));
  };

  const handleChangeBusinessStatus = (
    businessId: string,
    status: SubscriptionStatus
  ) => {
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) =>
        b.id === businessId ? { ...b, status } : b
      ),
    }));
  };

  const handleRenewBusinessCycle = (businessId: string) => {
    const nextMonth = new Date();
    nextMonth.setDate(nextMonth.getDate() + 30);
    const iso = nextMonth.toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) =>
        b.id === businessId
          ? { ...b, status: 'Activo', renewalDate: iso }
          : b
      ),
    }));
  };

  const handleCreateBusiness = (
    draft: Omit<
      Business,
      | 'id'
      | 'monthlyViews'
      | 'whatsappClicks'
      | 'savedPromosCount'
      | 'rating'
      | 'distanceKm'
      | 'mapCoords'
      | 'promotion'
    >
  ) => {
    const created: Business = {
      ...draft,
      id: `biz-${Date.now()}`,
      monthlyViews: 1,
      whatsappClicks: 0,
      savedPromosCount: 0,
      rating: 5.0,
      distanceKm: 0.9,
      mapCoords: { x: 46, y: 46 },
      promotion: null,
    };
    setState((prev) => ({
      ...prev,
      businesses: [created, ...prev.businesses],
      activeBusinessId: created.id,
    }));
  };

  const handleApproveAlert = (alertId: string) => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) =>
        a.id === alertId ? { ...a, moderationStatus: 'approved' } : a
      ),
    }));
  };

  const handleToggleAlertFeatured = (alertId: string) => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) =>
        a.id === alertId ? { ...a, featured: !a.featured } : a
      ),
    }));
  };

  const handleDeleteAlert = (alertId: string) => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.filter((a) => a.id !== alertId),
    }));
  };

  const handleDeletePost = (postId: string) => {
    setState((prev) => ({
      ...prev,
      posts: prev.posts.filter((p) => p.id !== postId),
    }));
  };

  const savedBusinesses = state.businesses.filter(
    (b) =>
      state.savedBusinessPromoIds.includes(b.id) &&
      b.promotion &&
      b.promotion.active
  );

  const openOwnerAlerts = () => {
    handleRoleChange('owner');
    setOwnerTab('alerts');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7F6] text-[#142323]">
      {/* Barra superior compacta (3 zonas limpias, <= 56px en móvil) */}
      <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-[#E2E9E8]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zona 1: Marca */}
          <button
            type="button"
            onClick={() => {
              handleRoleChange('owner');
              setOwnerTab('feed');
            }}
            className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-[#1F5758] whitespace-nowrap shrink-0"
          >
            <PawPrint className="w-5 h-5 text-[#DF8A4D] fill-[#DF8A4D]" />
            <span>{state.brandName}</span>
          </button>

          {/* Zona 2: Navegación desktop */}
          {state.role === 'owner' ? (
            <nav
              aria-label="Navegación principal"
              className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#4B6363]"
            >
              <button
                type="button"
                onClick={() => setOwnerTab('feed')}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                  ownerTab === 'feed'
                    ? 'text-[#1F5758] border-b-2 border-[#2F7879]'
                    : 'hover:text-[#142323]'
                }`}
              >
                Inicio
              </button>
              <button
                type="button"
                onClick={() => setOwnerTab('directory')}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                  ownerTab === 'directory'
                    ? 'text-[#1F5758] border-b-2 border-[#2F7879]'
                    : 'hover:text-[#142323]'
                }`}
              >
                Directorio
              </button>
              <button
                type="button"
                onClick={() => setOwnerTab('alerts')}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                  ownerTab === 'alerts'
                    ? 'text-[#1F5758] border-b-2 border-[#2F7879]'
                    : 'hover:text-[#142323]'
                }`}
              >
                Alertas ({activeAlertsCount})
              </button>
              <button
                type="button"
                onClick={() => setOwnerTab('pets')}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                  ownerTab === 'pets'
                    ? 'text-[#1F5758] border-b-2 border-[#2F7879]'
                    : 'hover:text-[#142323]'
                }`}
              >
                Mi Mascota
              </button>
            </nav>
          ) : (
            <nav
              aria-label="Navegación por rol"
              className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#4B6363]"
            >
              <button
                type="button"
                onClick={() => {
                  handleRoleChange('owner');
                  setOwnerTab('feed');
                }}
                className="py-1 hover:text-[#142323] whitespace-nowrap shrink-0"
              >
                Ir a Comunidad
              </button>
              <button
                type="button"
                onClick={() => {
                  handleRoleChange('owner');
                  setOwnerTab('directory');
                }}
                className="py-1 hover:text-[#142323] whitespace-nowrap shrink-0"
              >
                Ver Directorio
              </button>
            </nav>
          )}

          {/* Zona 3: Acción primaria */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={openOwnerAlerts}
              className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#DF8A4D] hover:bg-[#C56D30] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Bell className="w-3.5 h-3.5" />
              <span>Alertas ({activeAlertsCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Barra de trabajo para cambiar entre los 3 roles */}
      <div className="bg-white border-b border-[#E2E9E8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-xs font-semibold text-[#546A6A] mr-1 whitespace-nowrap shrink-0">
              Modo de prueba:
            </span>
            <button
              type="button"
              onClick={() => handleRoleChange('owner')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                state.role === 'owner'
                  ? 'bg-[#2F7879] text-white'
                  : 'bg-[#F2F6F5] text-[#3A5656] hover:bg-[#E4ECEB]'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Dueño de mascota</span>
            </button>
            <button
              type="button"
              onClick={() => handleRoleChange('business')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                state.role === 'business'
                  ? 'bg-[#DF8A4D] text-white'
                  : 'bg-[#F2F6F5] text-[#3A5656] hover:bg-[#E4ECEB]'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>Negocio / Proveedor</span>
            </button>
            <button
              type="button"
              onClick={() => handleRoleChange('admin')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                state.role === 'admin'
                  ? 'bg-[#1F5758] text-white'
                  : 'bg-[#F2F6F5] text-[#3A5656] hover:bg-[#E4ECEB]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Administrador</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleResetDemo}
            className="self-start sm:self-auto min-h-[36px] px-2.5 rounded-lg text-xs font-medium text-[#546A6A] hover:text-[#142323] hover:bg-[#F2F6F5] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restablecer datos</span>
          </button>
        </div>
      </div>

      {/* Contenido principal */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 pb-24 md:pb-10">
        {state.role === 'owner' && ownerTab === 'feed' && (
          <OwnerFeedView
            posts={state.posts}
            alerts={state.alerts}
            businesses={state.businesses}
            pets={state.pets}
            selectedZone={selectedZone}
            onSelectZone={setSelectedZone}
            onToggleLike={handleToggleLikePost}
            onCreatePost={handleCreatePost}
            onContactBusiness={(biz) => handleContactBusiness(biz, true)}
            onNavigateTab={setOwnerTab}
          />
        )}

        {state.role === 'owner' && ownerTab === 'directory' && (
          <DirectoryView
            businesses={state.businesses}
            savedPromoIds={state.savedBusinessPromoIds}
            selectedZone={selectedZone}
            onSelectZone={setSelectedZone}
            onToggleSavePromo={handleToggleSavePromo}
            onContactBusiness={handleContactBusiness}
          />
        )}

        {state.role === 'owner' && ownerTab === 'alerts' && (
          <AlertsView
            alerts={state.alerts}
            selectedZone={selectedZone}
            onSelectZone={setSelectedZone}
            onCreateAlert={handleCreateAlert}
            onToggleResolved={handleToggleAlertResolved}
          />
        )}

        {state.role === 'owner' && ownerTab === 'pets' && (
          <MyPetsView
            pets={state.pets}
            savedBusinesses={savedBusinesses}
            onAddPet={handleAddPet}
            onUpdatePet={handleUpdatePet}
            onAddRecord={handleAddRecord}
            onToggleRecordComplete={handleToggleRecordComplete}
            onToggleSavePromo={handleToggleSavePromo}
            onContactBusiness={handleContactBusiness}
          />
        )}

        {state.role === 'business' && (
          <BusinessPanelView
            businesses={state.businesses}
            activeBusinessId={state.activeBusinessId}
            onSelectBusinessId={(id) =>
              setState((prev) => ({ ...prev, activeBusinessId: id }))
            }
            onUpdateBusiness={handleUpdateBusiness}
            onSavePromotion={handleSavePromotion}
            onTogglePromoActive={handleTogglePromoActive}
            onToggleAutoRenew={handleToggleAutoRenew}
          />
        )}

        {state.role === 'admin' && (
          <AdminPanelView
            brandName={state.brandName}
            onUpdateBrandName={(name) =>
              setState((prev) => ({ ...prev, brandName: name }))
            }
            businesses={state.businesses}
            alerts={state.alerts}
            posts={state.posts}
            onChangeBusinessPlan={handleChangeBusinessPlan}
            onChangeBusinessStatus={handleChangeBusinessStatus}
            onRenewBusinessCycle={handleRenewBusinessCycle}
            onCreateBusiness={handleCreateBusiness}
            onApproveAlert={handleApproveAlert}
            onToggleAlertFeatured={handleToggleAlertFeatured}
            onDeleteAlert={handleDeleteAlert}
            onDeletePost={handleDeletePost}
          />
        )}
      </main>

      {/* Navegación inferior fija para móvil (thumb zone, altura 64px) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-16 pb-safe bg-white/95 backdrop-blur-md border-t border-[#E2E9E8]"
      >
        {state.role === 'owner' ? (
          <div className="grid grid-cols-4 h-full">
            <button
              type="button"
              onClick={() => setOwnerTab('feed')}
              className={`flex flex-col items-center justify-center gap-0.5 ${
                ownerTab === 'feed' ? 'text-[#2F7879]' : 'text-[#6A7F7F]'
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="text-[11px] font-semibold">Inicio</span>
            </button>
            <button
              type="button"
              onClick={() => setOwnerTab('directory')}
              className={`flex flex-col items-center justify-center gap-0.5 ${
                ownerTab === 'directory' ? 'text-[#2F7879]' : 'text-[#6A7F7F]'
              }`}
            >
              <MapPin className="w-5 h-5" />
              <span className="text-[11px] font-semibold">Directorio</span>
            </button>
            <button
              type="button"
              onClick={() => setOwnerTab('alerts')}
              className={`flex flex-col items-center justify-center gap-0.5 ${
                ownerTab === 'alerts' ? 'text-[#2F7879]' : 'text-[#6A7F7F]'
              }`}
            >
              <Bell className="w-5 h-5" />
              <span className="text-[11px] font-semibold">Alertas</span>
            </button>
            <button
              type="button"
              onClick={() => setOwnerTab('pets')}
              className={`flex flex-col items-center justify-center gap-0.5 ${
                ownerTab === 'pets' ? 'text-[#2F7879]' : 'text-[#6A7F7F]'
              }`}
            >
              <PawPrint className="w-5 h-5" />
              <span className="text-[11px] font-semibold">Mi Mascota</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 h-full">
            <button
              type="button"
              onClick={() => handleRoleChange('owner')}
              className="flex flex-col items-center justify-center gap-0.5 text-[#6A7F7F]"
            >
              <User className="w-5 h-5" />
              <span className="text-[11px] font-semibold">Dueño</span>
            </button>
            <button
              type="button"
              onClick={() => handleRoleChange('business')}
              className={`flex flex-col items-center justify-center gap-0.5 ${
                state.role === 'business' ? 'text-[#DF8A4D]' : 'text-[#6A7F7F]'
              }`}
            >
              <Store className="w-5 h-5" />
              <span className="text-[11px] font-semibold">Negocio</span>
            </button>
            <button
              type="button"
              onClick={() => handleRoleChange('admin')}
              className={`flex flex-col items-center justify-center gap-0.5 ${
                state.role === 'admin' ? 'text-[#1F5758]' : 'text-[#6A7F7F]'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
              <span className="text-[11px] font-semibold">Admin</span>
            </button>
          </div>
        )}
      </nav>

      {/* Modal de contacto directo a WhatsApp */}
      <WhatsAppModal
        business={waTarget?.business ?? null}
        includePromo={waTarget?.includePromo ?? true}
        onClose={() => setWaTarget(null)}
      />
    </div>
  );
}
