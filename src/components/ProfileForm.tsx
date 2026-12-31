"use client";

import { useState, type FormEvent } from "react";
import { Save } from "lucide-react";

export interface ProfileData {
  full_name: string;
  institution: string | null;
  default_grade: number | null;
}

interface ProfileFormProps {
  initialProfile: ProfileData;
  saving: boolean;
  savedMessage: string | null;
  onSubmit: (data: ProfileData) => void;
}

const inputClass =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200";

export function ProfileForm({
  initialProfile,
  saving,
  savedMessage,
  onSubmit,
}: ProfileFormProps) {
  const [fullName, setFullName] = useState(initialProfile.full_name);
  const [institution, setInstitution] = useState(initialProfile.institution ?? "");
  const [defaultGrade, setDefaultGrade] = useState<string>(
    initialProfile.default_grade ? String(initialProfile.default_grade) : "",
  );

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit({
      full_name: fullName.trim(),
      institution: institution.trim() || null,
      default_grade: defaultGrade ? Number(defaultGrade) : null,
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 className="text-lg font-semibold text-slate-900">Perfil docente</h2>
      <p className="text-sm text-slate-600">
        Estos datos personalizan el grado inicial del generador y aparecen en el encabezado de tus
        documentos PDF y DOCX.
      </p>

      <label className="block text-sm font-medium text-slate-700">
        Nombre completo
        <input
          type="text"
          required
          minLength={2}
          maxLength={150}
          className={`${inputClass} mt-1`}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />
      </label>

      <label className="block text-sm font-medium text-slate-700">
        Institución educativa (opcional)
        <input
          type="text"
          maxLength={150}
          placeholder="Ej. I.E. Nuestra Señora del Carmen"
          className={`${inputClass} mt-1`}
          value={institution}
          onChange={(e) => setInstitution(e.target.value)}
        />
      </label>

      <label className="block text-sm font-medium text-slate-700">
        Grado predeterminado
        <select
          className={`${inputClass} mt-1`}
          value={defaultGrade}
          onChange={(e) => setDefaultGrade(e.target.value)}
        >
          <option value="">Sin preferencia</option>
          {[1, 2, 3, 4, 5].map((g) => (
            <option key={g} value={String(g)}>
              {g}.° de primaria
            </option>
          ))}
        </select>
      </label>

      {savedMessage && <p className="text-sm font-medium text-emerald-700">{savedMessage}</p>}

      <button
        type="submit"
        disabled={saving || fullName.trim().length < 2}
        className="inline-flex items-center gap-1.5 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        <Save className="h-4 w-4" aria-hidden="true" />
        {saving ? "Guardando…" : "Guardar perfil"}
      </button>
    </form>
  );
}
