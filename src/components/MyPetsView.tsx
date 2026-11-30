import React, { useState } from 'react';
import {
  Plus,
  Syringe,
  CheckCircle2,
  Circle,
  MessageCircle,
  Bookmark,
  Pencil,
  X,
  CalendarClock,
} from 'lucide-react';
import { Business, PetProfile, VaccineRecord } from '../types';
import { MediaThumb } from './MediaThumb';
import { formatShortDate } from '../utils/whatsapp';

interface MyPetsViewProps {
  pets: PetProfile[];
  savedBusinesses: Business[];
  onAddPet: (pet: Omit<PetProfile, 'id' | 'records'>) => void;
  onUpdatePet: (petId: string, patch: Partial<PetProfile>) => void;
  onAddRecord: (petId: string, record: Omit<VaccineRecord, 'id'>) => void;
  onToggleRecordComplete: (petId: string, recordId: string) => void;
  onToggleSavePromo: (businessId: string) => void;
  onContactBusiness: (business: Business, includePromo?: boolean) => void;
}

export const MyPetsView: React.FC<MyPetsViewProps> = ({
  pets,
  savedBusinesses,
  onAddPet,
  onUpdatePet,
  onAddRecord,
  onToggleRecordComplete,
  onToggleSavePromo,
  onContactBusiness,
}) => {
  const [selectedPetId, setSelectedPetId] = useState<string>(pets[0]?.id ?? '');
  const [petModalOpen, setPetModalOpen] = useState(false);
  const [editingPet, setEditingPet] = useState<PetProfile | null>(null);
  const [recordModalOpen, setRecordModalOpen] = useState(false);

  // Pet form
  const [petName, setPetName] = useState('');
  const [petSpecies, setPetSpecies] = useState<'Perro' | 'Gato'>('Perro');
  const [petBreed, setPetBreed] = useState('');
  const [petAge, setPetAge] = useState('');
  const [petWeight, setPetWeight] = useState('');
  const [petNotes, setPetNotes] = useState('');

  // Record form
  const [recName, setRecName] = useState('');
  const [recKind, setRecKind] = useState<VaccineRecord['kind']>('Vacuna');
  const [recDateApplied, setRecDateApplied] = useState('2026-11-30');
  const [recNextDueDate, setRecNextDueDate] = useState('2027-02-28');
  const [recClinic, setRecClinic] = useState('Clínica Veterinaria San Lucas');

  const activePet = pets.find((p) => p.id === selectedPetId) ?? pets[0] ?? null;

  const openAddPet = () => {
    setEditingPet(null);
    setPetName('');
    setPetSpecies('Perro');
    setPetBreed('');
    setPetAge('');
    setPetWeight('');
    setPetNotes('');
    setPetModalOpen(true);
  };

  const openEditPet = (pet: PetProfile) => {
    setEditingPet(pet);
    setPetName(pet.name);
    setPetSpecies(pet.species);
    setPetBreed(pet.breed);
    setPetAge(pet.age);
    setPetWeight(pet.weight);
    setPetNotes(pet.notes);
    setPetModalOpen(true);
  };

  const handleSavePet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!petName.trim()) return;
    if (editingPet) {
      onUpdatePet(editingPet.id, {
        name: petName.trim(),
        species: petSpecies,
        breed: petBreed.trim() || 'Mestizo',
        age: petAge.trim() || '1 año',
        weight: petWeight.trim() || '5 kg',
        notes: petNotes.trim(),
      });
    } else {
      onAddPet({
        name: petName.trim(),
        species: petSpecies,
        breed: petBreed.trim() || 'Mestizo',
        age: petAge.trim() || '1 año',
        weight: petWeight.trim() || '5 kg',
        notes: petNotes.trim(),
        image:
          petSpecies === 'Gato'
            ? '/src/assets/images/pet_michi_cat_1796074796432.jpg'
            : '/src/assets/images/pet_firulais_dog_1796074797084.jpg',
      });
    }
    setPetModalOpen(false);
  };

  const handleSaveRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePet || !recName.trim()) return;
    onAddRecord(activePet.id, {
      name: recName.trim(),
      kind: recKind,
      dateApplied: recDateApplied,
      nextDueDate: recNextDueDate,
      clinic: recClinic.trim() || 'Veterinaria local',
      completed: false,
    });
    setRecName('');
    setRecordModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Cabecera y selector de mascotas */}
      <section className="rounded-3xl bg-white border border-[#E2E9E8] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#142323]">
              Mi Mascota y Recordatorios
            </h1>
            <p className="text-xs sm:text-sm text-[#546A6A] mt-0.5">
              Carnet digital de vacunas, desparasitaciones y promociones guardadas
            </p>
          </div>
          <button
            type="button"
            onClick={openAddPet}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#2F7879] hover:bg-[#1F5758] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar mascota</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
          {pets.map((pet) => {
            const active = activePet?.id === pet.id;
            return (
              <button
                key={pet.id}
                type="button"
                onClick={() => setSelectedPetId(pet.id)}
                className={`min-h-[52px] pl-2 pr-4 py-1.5 rounded-2xl border flex items-center gap-3 transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#2F7879] border-[#2F7879] text-white'
                    : 'bg-[#F8FAFA] border-[#D4DFDE] text-[#142323] hover:bg-[#EFF5F4]'
                }`}
              >
                <div className="w-9 h-9 rounded-xl overflow-hidden bg-white shrink-0">
                  <MediaThumb
                    src={pet.image}
                    alt={pet.name}
                    category={pet.species}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold leading-tight">{pet.name}</p>
                  <p
                    className={`text-[11px] ${
                      active ? 'text-[#D6ECEB]' : 'text-[#5F7373]'
                    }`}
                  >
                    {pet.species} · {pet.age}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {activePet && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Perfil + Carnet */}
          <div className="lg:col-span-8 space-y-5">
            <div className="rounded-3xl bg-white border border-[#E2E9E8] p-5 flex flex-col sm:flex-row gap-5 items-start">
              <div className="w-full sm:w-44 h-44 rounded-2xl overflow-hidden bg-[#F2F6F5] shrink-0">
                <MediaThumb
                  src={activePet.image}
                  alt={activePet.name}
                  category={activePet.species}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 space-y-2.5 w-full">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#2F7879]">
                      {activePet.species} · {activePet.breed}
                    </p>
                    <h2 className="text-2xl font-bold text-[#142323]">
                      {activePet.name}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => openEditPet(activePet)}
                    className="min-h-[40px] px-3 rounded-xl border border-[#D4DFDE] text-xs font-semibold text-[#3A5656] hover:bg-[#F2F6F5] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Editar</span>
                  </button>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#546A6A]">
                  <span>Edad: {activePet.age}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">Peso: {activePet.weight}</span>
                </div>
                <p className="text-sm text-[#394D4D] leading-relaxed">
                  {activePet.notes || 'Sin notas médicas registradas.'}
                </p>
              </div>
            </div>

            {/* Carnet de vacunas y desparasitaciones */}
            <div className="rounded-3xl bg-white border border-[#E2E9E8] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-[#142323]">
                    Carnet y Recordatorios de Salud
                  </h3>
                  <p className="text-xs text-[#546A6A]">
                    Marca las aplicaciones completadas o programa tu siguiente visita veterinaria
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRecordModalOpen(true)}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-[#DF8A4D] hover:bg-[#C56D30] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                >
                  <Syringe className="w-4 h-4" />
                  <span>Registrar vacuna / cita</span>
                </button>
              </div>

              {activePet.records.length === 0 ? (
                <p className="text-sm text-[#5F7373] py-4">
                  Aún no hay vacunas o desparasitaciones registradas para {activePet.name}.
                </p>
              ) : (
                <div className="divide-y divide-[#EEF2F1]">
                  {[...activePet.records]
                    .sort((a, b) => Number(a.completed) - Number(b.completed) || a.nextDueDate.localeCompare(b.nextDueDate))
                    .map((rec) => (
                      <div
                        key={rec.id}
                        className="py-3.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                      >
                        <button
                          type="button"
                          onClick={() => onToggleRecordComplete(activePet.id, rec.id)}
                          className="flex items-start gap-3 text-left flex-1 min-h-[44px]"
                        >
                          <span className="mt-0.5 shrink-0">
                            {rec.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-[#22A958]" />
                            ) : (
                              <Circle className="w-5 h-5 text-[#DF8A4D]" />
                            )}
                          </span>
                          <div>
                            <p
                              className={`text-sm font-bold ${
                                rec.completed
                                  ? 'line-through text-[#7A8E8E]'
                                  : 'text-[#142323]'
                              }`}
                            >
                              {rec.name}
                            </p>
                            <p className="text-xs text-[#546A6A] mt-0.5">
                              {rec.kind} · Aplicada: {formatShortDate(rec.dateApplied)} · {rec.clinic}
                            </p>
                          </div>
                        </button>
                        <div className="text-right shrink-0">
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums ${
                              rec.completed ? 'text-[#1B7A43]' : 'text-[#C56D30]'
                            }`}
                          >
                            <CalendarClock className="w-3.5 h-3.5" />
                            {rec.completed ? 'Al día' : `Próx: ${formatShortDate(rec.nextDueDate)}`}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* Ofertas Guardadas */}
          <aside className="lg:col-span-4 rounded-3xl bg-white border border-[#E2E9E8] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#142323]">
                Promociones guardadas
              </h3>
              <span className="text-xs font-semibold text-[#2F7879] tabular-nums">
                {savedBusinesses.length}
              </span>
            </div>

            {savedBusinesses.length === 0 ? (
              <p className="text-xs text-[#5F7373] leading-relaxed">
                Guarda promociones desde el Directorio para canjearlas rápido por WhatsApp cuando lleves a tu mascota.
              </p>
            ) : (
              <div className="space-y-3">
                {savedBusinesses.map((biz) => (
                  <div
                    key={biz.id}
                    className="p-3.5 rounded-2xl bg-[#FDF4EC] border border-[#F5D8BF] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[#C56D30]">
                          {biz.promotion?.discountBadge} · {biz.zone}
                        </p>
                        <p className="text-sm font-bold text-[#142323] leading-snug mt-0.5">
                          {biz.promotion?.title}
                        </p>
                        <p className="text-xs text-[#4B6363] mt-0.5">{biz.name}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleSavePromo(biz.id)}
                        aria-label="Quitar de guardados"
                        className="min-h-[40px] min-w-[40px] -mt-1 -mr-1 rounded-xl flex items-center justify-center text-[#DF8A4D] hover:bg-white/60"
                      >
                        <Bookmark className="w-4 h-4 fill-[#DF8A4D]" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onContactBusiness(biz, true)}
                      className="w-full min-h-[44px] rounded-xl bg-[#22A958] hover:bg-[#1B904A] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Canjear por WhatsApp</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Modal Mascota */}
      {petModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setPetModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#142323]">
                {editingPet ? `Editar a ${editingPet.name}` : 'Registrar nueva mascota'}
              </h2>
              <button
                type="button"
                onClick={() => setPetModalOpen(false)}
                aria-label="Cerrar"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5F7373] hover:bg-[#F2F6F5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSavePet} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Nombre
                  </label>
                  <input
                    type="text"
                    required
                    value={petName}
                    onChange={(e) => setPetName(e.target.value)}
                    placeholder="Ej. Coco"
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Especie
                  </label>
                  <select
                    value={petSpecies}
                    onChange={(e) => setPetSpecies(e.target.value as 'Perro' | 'Gato')}
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                  >
                    <option value="Perro">Perro</option>
                    <option value="Gato">Gato</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                  Raza
                </label>
                <input
                  type="text"
                  value={petBreed}
                  onChange={(e) => setPetBreed(e.target.value)}
                  placeholder="Ej. Poodle / Mestizo"
                  className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Edad
                  </label>
                  <input
                    type="text"
                    value={petAge}
                    onChange={(e) => setPetAge(e.target.value)}
                    placeholder="Ej. 2 años"
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Peso
                  </label>
                  <input
                    type="text"
                    value={petWeight}
                    onChange={(e) => setPetWeight(e.target.value)}
                    placeholder="Ej. 8.5 kg"
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                  Notas o alergias
                </label>
                <textarea
                  rows={2}
                  value={petNotes}
                  onChange={(e) => setPetNotes(e.target.value)}
                  placeholder="Alimentos, medicamentos o carácter..."
                  className="w-full rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#2F7879] hover:bg-[#1F5758] text-white font-bold text-sm transition-colors"
              >
                Guardar mascota
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal Recordatorio */}
      {recordModalOpen && activePet && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
          onClick={() => setRecordModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#142323]">
                Nuevo registro para {activePet.name}
              </h2>
              <button
                type="button"
                onClick={() => setRecordModalOpen(false)}
                aria-label="Cerrar"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5F7373] hover:bg-[#F2F6F5]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveRecord} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                  Tipo
                </label>
                <select
                  value={recKind}
                  onChange={(e) =>
                    setRecKind(e.target.value as VaccineRecord['kind'])
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                >
                  <option value="Vacuna">Vacuna</option>
                  <option value="Desparasitación">Desparasitación</option>
                  <option value="Revisión">Revisión</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                  Nombre de vacuna o tratamiento
                </label>
                <input
                  type="text"
                  required
                  value={recName}
                  onChange={(e) => setRecName(e.target.value)}
                  placeholder="Ej. Refuerzo Bordetella"
                  className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Fecha aplicada
                  </label>
                  <input
                    type="date"
                    value={recDateApplied}
                    onChange={(e) => setRecDateApplied(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                    Próximo recordatorio
                  </label>
                  <input
                    type="date"
                    value={recNextDueDate}
                    onChange={(e) => setRecNextDueDate(e.target.value)}
                    className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#3A5656] mb-1">
                  Clínica o veterinario
                </label>
                <input
                  type="text"
                  value={recClinic}
                  onChange={(e) => setRecClinic(e.target.value)}
                  className="w-full min-h-[44px] rounded-xl border border-[#D4DFDE] bg-[#F8FAFA] px-3 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#DF8A4D] hover:bg-[#C56D30] text-white font-bold text-sm transition-colors"
              >
                Guardar en carnet
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
