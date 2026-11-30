import React, { useState } from 'react';
import {
  Phone,
  Share2,
  Plus,
  CheckCircle2,
  MapPin,
  X,
  MessageCircle,
  Check,
  Upload,
} from 'lucide-react';
import { AlertItem, Zone } from '../types';
import { MediaThumb } from './MediaThumb';
import { buildTelUrl, buildWhatsAppUrl, formatShortDate } from '../utils/whatsapp';

interface AlertsViewProps {
  alerts: AlertItem[];
  selectedZone: Zone | 'Todas';
  onSelectZone: (zone: Zone | 'Todas') => void;
  onCreateAlert: (
    alert: Omit<AlertItem, 'id' | 'status' | 'moderationStatus'>
  ) => void;
  onToggleResolved: (alertId: string) => void;
}

const PRESET_IMAGES = [
  {
    label: 'Labrador dorado',
    url: '/src/assets/images/pet_beto_labrador_1796074796291.jpg',
  },
  {
    label: 'Gato atigrado',
    url: '/src/assets/images/pet_michi_cat_1796074796432.jpg',
  },
  {
    label: 'Perrito mestizo',
    url: '/src/assets/images/pet_firulais_dog_1796074797084.jpg',
  },
  {
    label: 'Poodle miel',
    url: '/src/assets/images/dog_grooming_salon_1796074798207.jpg',
  },
];

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  selectedZone,
  onSelectZone,
  onCreateAlert,
  onToggleResolved,
}) => {
  const [tab, setTab] = useState<'lost' | 'adoption'>('lost');
  const [showResolved, setShowResolved] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Form state
  const [formType, setFormType] = useState<'lost' | 'adoption'>('lost');
  const [petName, setPetName] = useState('');
  const [species, setSpecies] = useState<'Perro' | 'Gato' | 'Otro'>('Perro');
  const [breed, setBreed] = useState('');
  const [zone, setZone] = useState<Zone>('Los Reyes Ixtacala');
  const [locationRef, setLocationRef] = useState('');
  const [marks, setMarks] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [image, setImage] = useState<string>(PRESET_IMAGES[0].url);

  const visibleAlerts = alerts.filter((a) => {
    if (a.moderationStatus !== 'approved') return false;
    if (a.type !== tab) return false;
    if (!showResolved && a.status === 'resolved') return false;
    if (selectedZone !== 'Todas' && a.zone !== selectedZone) return false;
    return true;
  });

  const secondaryAdoptions = alerts.filter(
    (a) => a.type === 'adoption' && a.status === 'active' && a.moderationStatus === 'approved'
  );

  const handleShare = async (alert: AlertItem) => {
    const label = alert.type === 'lost' ? '¡URGENTE MASCOTA PERDIDA!' : 'MASCOTA EN ADOPCIÓN';
    const text = `${label} ${alert.petName} (${alert.breed}) en ${alert.zone}. Ref: ${alert.locationRef}. Señas: ${alert.marks}. Contacto: ${alert.ownerName} - ${alert.contactPhone} (vía Huellitas Locales).`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `${label} - ${alert.petName}`, text });
      } else {
        await navigator.clipboard.writeText(text);
      }
      setCopiedId(alert.id);
      setTimeout(() => setCopiedId(null), 2500);
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        setCopiedId(alert.id);
        setTimeout(() => setCopiedId(null), 2500);
      } catch {
        setCopiedId(alert.id);
        setTimeout(() => setCopiedId(null), 2500);
      }
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!petName.trim() || !locationRef.trim() || !contactPhone.trim()) return;
    onCreateAlert({
      type: formType,
      petName: petName.trim(),
      species,
      breed: breed.trim() || 'Mestizo',
      zone,
      locationRef: locationRef.trim(),
      date: new Date().toISOString().slice(0, 10),
      marks: marks.trim() || 'Sin señas adicionales registradas.',
      ownerName: ownerName.trim() || 'Vecino de la zona',
      contactPhone: contactPhone.trim(),
      image,
    });
    setTab(formType);
    setPetName('');
    setBreed('');
    setLocationRef('');
    setMarks('');
    setOwnerName('');
    setContactPhone('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Header inspirado en Tablón de Mascotas (captura 2) */}
      <section className="rounded-3xl bg-white border border-[#E2E9E8] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#142323]">
              Tablón de Mascotas
            </h1>
            <p className="text-xs sm:text-sm text-[#546A6A] mt-0.5">
              Alertas vecinales de extravío y adopciones responsables en tu colonia
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setFormType(tab);
              setModalOpen(true);
            }}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#DF8A4D] hover:bg-[#C56D30] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Publicar alerta</span>
          </button>
        </div>

        {/* Switch segmentado Perdidos / Adopciones como la captura 2 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#F0F4F3] sm:w-96">
            <button
              type="button"
              onClick={() => setTab('lost')}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                tab === 'lost'
                  ? 'bg-[#2F7879] text-white shadow-xs'
                  : 'text-[#4B6363] hover:text-[#142323]'
              }`}
            >
              Alerta de Perdidos
            </button>
            <button
              type="button"
              onClick={() => setTab('adoption')}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                tab === 'adoption'
                  ? 'bg-[#DF8A4D] text-white shadow-xs'
                  : 'text-[#4B6363] hover:text-[#142323]'
              }`}
            >
              Adopciones
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-[#2F7879] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedZone}
                onChange={(e) => onSelectZone(e.target.value as Zone | 'Todas')}
                aria-label="Filtrar alertas por zona"
                className="min-h-[40px] pl-8 pr-3 rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] text-xs font-semibold text-[#142323]"
              >
                <option value="Todas">Todas las zonas</option>
                <option value="Los Reyes Ixtacala">Los Reyes Ixtacala</option>
                <option value="Tlalnepantla">Tlalnepantla</option>
                <option value="Coacalco">Coacalco</option>
              </select>
            </div>
            <button
              type="button"
              onClick={() => setShowResolved((v) => !v)}
              className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shrink-0 ${
                showResolved
                  ? 'bg-[#E6F1F1] border-[#2F7879] text-[#1F5758]'
                  : 'bg-white border-[#D4DFDE] text-[#546A6A]'
              }`}
            >
              {showResolved ? 'Ocultar resueltos' : 'Ver resueltos'}
            </button>
          </div>
        </div>
      </section>

      {/* Grid de alertas */}
      {visibleAlerts.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E2E9E8] p-8 text-center">
          <p className="text-base font-semibold text-[#142323]">
            No hay alertas activas en esta sección
          </p>
          <p className="text-sm text-[#5F7373] mt-1">
            Cambia de zona o publica un nuevo reporte vecinal si necesitas ayuda.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {visibleAlerts.map((alert) => {
            const isLost = alert.type === 'lost';
            const isResolved = alert.status === 'resolved';
            const waMsg = isLost
              ? `Hola ${alert.ownerName}, vi tu alerta de ${alert.petName} en Huellitas Locales (${alert.zone}). Tengo información.`
              : `Hola ${alert.ownerName}, me interesa adoptar a ${alert.petName} que vi en Huellitas Locales (${alert.zone}).`;

            return (
              <article
                key={alert.id}
                className={`rounded-3xl bg-white border overflow-hidden shadow-xs flex flex-col justify-between ${
                  isResolved ? 'border-[#CFE0DC] opacity-85' : 'border-[#E2E9E8]'
                }`}
              >
                <div>
                  <div className="px-4 sm:px-5 pt-4 pb-3 flex items-center justify-between gap-2">
                    <h2 className="text-sm sm:text-base font-bold text-[#142323]">
                      {isLost ? 'Alerta Vecinal de Perdido' : 'Disponible en Adopción'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => onToggleResolved(alert.id)}
                      className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                        isResolved
                          ? 'bg-[#E5F4EC] text-[#1B7A43]'
                          : 'bg-[#F2F6F5] hover:bg-[#E2ECEB] text-[#3A5656]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {isResolved
                          ? isLost
                            ? 'Encontrado'
                            : 'Adoptado'
                          : isLost
                          ? 'Marcar encontrado'
                          : 'Marcar adoptado'}
                      </span>
                    </button>
                  </div>

                  {/* Banner urgente / adopción */}
                  <div
                    className={`mx-4 sm:mx-5 rounded-xl px-3.5 py-2 text-center text-xs font-extrabold tracking-wide text-white ${
                      isResolved
                        ? 'bg-[#2F7879]'
                        : isLost
                        ? 'bg-[#C9853E]'
                        : 'bg-[#2F7879]'
                    }`}
                  >
                    {isResolved
                      ? isLost
                        ? `RESUELTO · ${alert.petName.toUpperCase()} YA REGRESÓ A CASA`
                        : `ADOPTADO · ${alert.petName.toUpperCase()} YA TIENE HOGAR`
                      : isLost
                      ? `¡URGENTE: PERDIDO! · ${alert.zone.toUpperCase()}`
                      : `EN ADOPCIÓN · ${alert.zone.toUpperCase()}`}
                  </div>

                  <div className="p-4 sm:p-5 space-y-3.5">
                    <div className="rounded-2xl overflow-hidden bg-[#F2F6F5] h-56 sm:h-64">
                      <MediaThumb
                        src={alert.image}
                        alt={alert.petName}
                        category={alert.species}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <dl className="space-y-1.5 text-sm text-[#142323]">
                      <div>
                        <dt className="inline font-bold">Nombre: </dt>
                        <dd className="inline">{alert.petName}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold">Raza: </dt>
                        <dd className="inline">
                          {alert.breed} ({alert.species})
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-bold">
                          {isLost ? 'Visto por última vez: ' : 'Ubicación: '}
                        </dt>
                        <dd className="inline text-[#394D4D]">{alert.locationRef}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold">Fecha: </dt>
                        <dd className="inline tabular-nums">
                          {formatShortDate(alert.date)}
                        </dd>
                      </div>
                      <div>
                        <dt className="inline font-bold">Señas Particulares: </dt>
                        <dd className="inline text-[#394D4D]">{alert.marks}</dd>
                      </div>
                      <div>
                        <dt className="inline font-bold">Contacto: </dt>
                        <dd className="inline font-mono-num text-[#1F5758] font-medium">
                          {alert.ownerName} · {alert.contactPhone}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Botones de acción rápida */}
                <div className="px-4 sm:px-5 pb-5 grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <a
                    href={buildTelUrl(alert.contactPhone)}
                    className="min-h-[46px] px-3 rounded-xl bg-[#2F7879] hover:bg-[#1F5758] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-4 h-4 shrink-0" />
                    <span>Llamar a {alert.ownerName.split(' ')[0]}</span>
                  </a>
                  <a
                    href={buildWhatsAppUrl(alert.contactPhone, waMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[46px] px-3 rounded-xl bg-[#22A958] hover:bg-[#1B904A] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleShare(alert)}
                    className="min-h-[46px] px-3 rounded-xl bg-[#DF8A4D] hover:bg-[#C56D30] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    {copiedId === alert.id ? (
                      <>
                        <Check className="w-4 h-4 shrink-0" />
                        <span>Alerta copiada</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4 shrink-0" />
                        <span>Compartir alerta</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Tira inferior de Adopciones cuando estás viendo Perdidos (igual que en captura 2) */}
      {tab === 'lost' && secondaryAdoptions.length > 0 && (
        <section className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#142323]">
              Adopciones en la zona
            </h3>
            <button
              type="button"
              onClick={() => setTab('adoption')}
              className="text-xs font-semibold text-[#2F7879] hover:underline"
            >
              Ver todas ({secondaryAdoptions.length})
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {secondaryAdoptions.slice(0, 3).map((ad) => (
              <button
                key={ad.id}
                type="button"
                onClick={() => setTab('adoption')}
                className="text-left rounded-2xl bg-white border border-[#E2E9E8] overflow-hidden hover:border-[#2F7879] transition-colors flex items-center gap-3 p-3"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-[#F2F6F5]">
                  <MediaThumb
                    src={ad.image}
                    alt={ad.petName}
                    category={ad.species}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#2F7879]">
                    En adopción · {ad.zone}
                  </p>
                  <p className="text-base font-bold text-[#142323] truncate">
                    {ad.petName}
                  </p>
                  <p className="text-xs text-[#546A6A] truncate">{ad.breed}</p>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Modal para publicar nueva alerta */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#142323]">
                Publicar alerta de mascota
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Cerrar"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5F7373] hover:bg-[#F2F6F5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F0F4F3]">
                <button
                  type="button"
                  onClick={() => setFormType('lost')}
                  className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors ${
                    formType === 'lost' ? 'bg-[#2F7879] text-white' : 'text-[#4B6363]'
                  }`}
                >
                  Mascota Perdida
                </button>
                <button
                  type="button"
                  onClick={() => setFormType('adoption')}
                  className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors ${
                    formType === 'adoption' ? 'bg-[#DF8A4D] text-white' : 'text-[#4B6363]'
                  }`}
                >
                  En Adopción
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Nombre de la mascota
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Toby"
                    value={petName}
                    onChange={(e) => setPetName(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Especie
                  </label>
                  <select
                    value={species}
                    onChange={(e) =>
                      setSpecies(e.target.value as 'Perro' | 'Gato' | 'Otro')
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                  >
                    <option value="Perro">Perro</option>
                    <option value="Gato">Gato</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Raza / Tamaño
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Mestizo mediano"
                    value={breed}
                    onChange={(e) => setBreed(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Zona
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
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                  Calle o punto de referencia
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Av. de los Barrios esquina con Juárez"
                  value={locationRef}
                  onChange={(e) => setLocationRef(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                  Señas particulares o requisitos
                </label>
                <textarea
                  rows={2}
                  placeholder="Color de collar, comportamiento, si está esterilizado..."
                  value={marks}
                  onChange={(e) => setMarks(e.target.value)}
                  className="w-full rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Tu nombre
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Laura M."
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Teléfono / WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="55 1234 5678"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3.5 text-sm"
                  />
                </div>
              </div>

              {/* Selección de foto */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#3A5656]">
                    Fotografía de la mascota
                  </span>
                  <label className="text-xs font-semibold text-[#2F7879] hover:underline cursor-pointer inline-flex items-center gap-1">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Subir de mi dispositivo</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {PRESET_IMAGES.map((item) => (
                    <button
                      key={item.url}
                      type="button"
                      onClick={() => setImage(item.url)}
                      className={`rounded-xl overflow-hidden border-2 h-16 transition-all ${
                        image === item.url
                          ? 'border-[#2F7879] ring-2 ring-[#2F7879]/30'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <MediaThumb
                        src={item.url}
                        alt={item.label}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#DF8A4D] hover:bg-[#C56D30] text-white font-bold text-sm transition-colors"
              >
                Publicar alerta ahora
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
