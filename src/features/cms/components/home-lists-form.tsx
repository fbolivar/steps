'use client'

import { useActionState, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { saveHomeTextsAction, type CmsState } from '@/features/cms/services/actions'
import { SaveBar } from '@/features/cms/components/save-bar'
import type { Stat, ProcessStep } from '@/features/cms/services/content'
import type { TeamMember } from '@/shared/constants/site'

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-steel p-4">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-navy-400">{title}</h3>
      {children}
    </div>
  )
}

function AddBtn({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-primary hover:underline"
    >
      <Plus className="h-4 w-4" /> {label}
    </button>
  )
}

function RemoveBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Quitar"
      className="shrink-0 text-red-600 hover:text-red-700"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  )
}

export function HomeListsForm({
  aboutBullets,
  stats,
  processSteps,
  team,
}: {
  aboutBullets: string[]
  stats: Stat[]
  processSteps: ProcessStep[]
  team: TeamMember[]
}) {
  const [state, action, pending] = useActionState<CmsState, FormData>(saveHomeTextsAction, {})

  const [bullets, setBullets] = useState<string[]>(aboutBullets.length ? aboutBullets : [''])
  const [statRows, setStatRows] = useState<Stat[]>(
    stats.length ? stats : [{ value: '', label: '' }]
  )
  const [stepRows, setStepRows] = useState<ProcessStep[]>(
    processSteps.length ? processSteps : [{ title: '', body: '' }]
  )
  const [teamRows, setTeamRows] = useState<TeamMember[]>(
    team.length ? team : [{ name: '', role: '' }]
  )

  return (
    <form action={action} className="space-y-5">
      <Block title="Puntos de «Nosotros» (bullets)">
        <div className="space-y-2">
          {bullets.map((b, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                name="bullet"
                value={b}
                onChange={(e) =>
                  setBullets((r) => r.map((x, idx) => (idx === i ? e.target.value : x)))
                }
                placeholder="Punto a destacar"
                className="field"
              />
              {bullets.length > 1 && (
                <RemoveBtn onClick={() => setBullets((r) => r.filter((_, idx) => idx !== i))} />
              )}
            </div>
          ))}
        </div>
        <AddBtn onClick={() => setBullets((r) => [...r, ''])} label="Agregar punto" />
      </Block>

      <Block title="Estadísticas (valor + etiqueta)">
        <div className="space-y-2">
          {statRows.map((row, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                name="statValue"
                value={row.value}
                onChange={(e) =>
                  setStatRows((r) =>
                    r.map((x, idx) => (idx === i ? { ...x, value: e.target.value } : x))
                  )
                }
                placeholder="15+"
                className="field max-w-[8rem]"
              />
              <input
                name="statLabel"
                value={row.label}
                onChange={(e) =>
                  setStatRows((r) =>
                    r.map((x, idx) => (idx === i ? { ...x, label: e.target.value } : x))
                  )
                }
                placeholder="Aseguradoras aliadas"
                className="field"
              />
              {statRows.length > 1 && (
                <RemoveBtn onClick={() => setStatRows((r) => r.filter((_, idx) => idx !== i))} />
              )}
            </div>
          ))}
        </div>
        <AddBtn
          onClick={() => setStatRows((r) => [...r, { value: '', label: '' }])}
          label="Agregar estadística"
        />
      </Block>

      <Block title="Pasos del proceso (título + descripción)">
        <div className="space-y-3">
          {stepRows.map((row, i) => (
            <div key={i} className="rounded-lg border border-steel/70 p-3">
              <div className="mb-2 flex items-center gap-2">
                <input
                  name="stepTitle"
                  value={row.title}
                  onChange={(e) =>
                    setStepRows((r) =>
                      r.map((x, idx) => (idx === i ? { ...x, title: e.target.value } : x))
                    )
                  }
                  placeholder="Cotiza"
                  className="field"
                />
                {stepRows.length > 1 && (
                  <RemoveBtn onClick={() => setStepRows((r) => r.filter((_, idx) => idx !== i))} />
                )}
              </div>
              <textarea
                name="stepBody"
                value={row.body}
                onChange={(e) =>
                  setStepRows((r) =>
                    r.map((x, idx) => (idx === i ? { ...x, body: e.target.value } : x))
                  )
                }
                placeholder="Descripción del paso"
                rows={2}
                className="field"
              />
            </div>
          ))}
        </div>
        <AddBtn
          onClick={() => setStepRows((r) => [...r, { title: '', body: '' }])}
          label="Agregar paso"
        />
      </Block>

      <Block title="Equipo (nombre + cargo)">
        <div className="space-y-2">
          {teamRows.map((row, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                name="memberName"
                value={row.name}
                onChange={(e) =>
                  setTeamRows((r) =>
                    r.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x))
                  )
                }
                placeholder="Nombre"
                className="field"
              />
              <input
                name="memberRole"
                value={row.role}
                onChange={(e) =>
                  setTeamRows((r) =>
                    r.map((x, idx) => (idx === i ? { ...x, role: e.target.value } : x))
                  )
                }
                placeholder="Cargo"
                className="field"
              />
              {teamRows.length > 1 && (
                <RemoveBtn onClick={() => setTeamRows((r) => r.filter((_, idx) => idx !== i))} />
              )}
            </div>
          ))}
        </div>
        <AddBtn
          onClick={() => setTeamRows((r) => [...r, { name: '', role: '' }])}
          label="Agregar integrante"
        />
      </Block>

      <SaveBar state={state} pending={pending} />
    </form>
  )
}
