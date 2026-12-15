'use client'

import { useActionState, useState } from 'react'
import { Plus, Trash2, ArrowUp, ArrowDown } from 'lucide-react'
import { saveMenusAction, type CmsState } from '@/features/cms/services/actions'
import { SaveBar } from '@/features/cms/components/save-bar'
import type { NavLink } from '@/features/cms/services/content'

function LinkList({
  title,
  rows,
  setRows,
  labelName,
  hrefName,
}: {
  title: string
  rows: NavLink[]
  setRows: React.Dispatch<React.SetStateAction<NavLink[]>>
  labelName: string
  hrefName: string
}) {
  const update = (i: number, patch: Partial<NavLink>) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, ...patch } : row)))
  const remove = (i: number) => setRows((r) => r.filter((_, idx) => idx !== i))
  const move = (i: number, dir: -1 | 1) =>
    setRows((r) => {
      const j = i + dir
      if (j < 0 || j >= r.length) return r
      const copy = [...r]
      ;[copy[i], copy[j]] = [copy[j], copy[i]]
      return copy
    })
  const add = () => setRows((r) => [...r, { label: '', href: '/' }])

  return (
    <div>
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-navy-400">{title}</h3>
      <div className="space-y-3">
        {rows.map((row, i) => (
          <div key={i} className="rounded-xl border border-steel p-3">
            <div className="flex gap-2">
              <input
                name={labelName}
                value={row.label}
                onChange={(e) => update(i, { label: e.target.value })}
                placeholder="Texto"
                className="field"
              />
              <input
                name={hrefName}
                value={row.href}
                onChange={(e) => update(i, { href: e.target.value })}
                placeholder="/ruta"
                className="field"
              />
            </div>
            <div className="mt-2 flex items-center gap-3 text-xs text-navy-400">
              <button
                type="button"
                onClick={() => move(i, -1)}
                disabled={i === 0}
                className="inline-flex items-center gap-1 hover:text-navy-700 disabled:opacity-30"
              >
                <ArrowUp className="h-3.5 w-3.5" /> Subir
              </button>
              <button
                type="button"
                onClick={() => move(i, 1)}
                disabled={i === rows.length - 1}
                className="inline-flex items-center gap-1 hover:text-navy-700 disabled:opacity-30"
              >
                <ArrowDown className="h-3.5 w-3.5" /> Bajar
              </button>
              {rows.length > 1 && (
                <button
                  type="button"
                  onClick={() => remove(i)}
                  className="ml-auto inline-flex items-center gap-1 text-red-600 hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Quitar
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={add}
        className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-primary hover:underline"
      >
        <Plus className="h-4 w-4" /> Agregar enlace
      </button>
    </div>
  )
}

export function MenusForm({ nav, services }: { nav: NavLink[]; services: NavLink[] }) {
  const [state, action, pending] = useActionState<CmsState, FormData>(saveMenusAction, {})
  const [navRows, setNavRows] = useState<NavLink[]>(nav.length ? nav : [{ label: '', href: '/' }])
  const [svcRows, setSvcRows] = useState<NavLink[]>(
    services.length ? services : [{ label: '', href: '/' }]
  )

  return (
    <form action={action} className="space-y-6">
      <LinkList
        title="Menú superior"
        rows={navRows}
        setRows={setNavRows}
        labelName="navLabel"
        hrefName="navHref"
      />
      <LinkList
        title="Pie — sección Seguros"
        rows={svcRows}
        setRows={setSvcRows}
        labelName="svcLabel"
        hrefName="svcHref"
      />
      <p className="text-xs text-navy-400">
        Las rutas deben empezar por «/» y apuntar a páginas del sitio (por ejemplo /nosotros,
        /seguros/empresas). Un enlace externo o mal escrito se descarta al publicar.
      </p>
      <SaveBar state={state} pending={pending} />
    </form>
  )
}
