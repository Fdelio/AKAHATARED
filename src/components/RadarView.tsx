import { useState } from 'react';
import type { NuevaSesion, Oportunidad, Organizacion, Participacion, SesionOrgano, Sistema } from '../types';
import { TarjetaOportunidad } from './ui';
import { diasHasta } from '../lib/datos';
import CalendarioView from './CalendarioView';
import { t } from '../lib/idioma';

const SISTEMAS: Sistema[] = ['ONU', 'OEA', 'Mercosur'];
/** Valor del filtro de país que agrupa las oportunidades marcadas "Regional" o "Global". */
const GENERALES = '__generales__';
const filtro =
  'w-full rounded border-2 border-line bg-tarjeta px-2.5 py-2 text-sm font-normal normal-case tracking-normal text-ink focus:border-rosa focus:outline-none';

interface Props {
  oportunidades: Oportunidad[];
  organizaciones: Organizacion[];
  participaciones: Participacion[];
  miOrg: string | null;
  sesiones: SesionOrgano[];
  onAbrir: (id: string) => void;
  /** Solo para el equipo de Akãhatã. */
  onGuardarSesion?: (id: string | null, s: NuevaSesion) => Promise<boolean>;
  onBorrarSesion?: (id: string) => Promise<void>;
}

export default function RadarView({ oportunidades, organizaciones, participaciones, miOrg, sesiones, onAbrir, onGuardarSesion, onBorrarSesion }: Props) {
  const [vista, setVista] = useState<'convocatorias' | 'calendario'>('convocatorias');
  const [tema, setTema] = useState('Todos');
  const [sistema, setSistema] = useState<Sistema | ''>('');
  const [pais, setPais] = useState('');
  const abiertas = oportunidades.filter((o) => diasHasta(o.fecha_limite) >= 0);
  const esGeneral = (p: string) => p === 'Regional' || p === 'Global';
  // Los países salen de las oportunidades abiertas, así no aparecen opciones vacías.
  const PAISES = [...new Set(abiertas.map((o) => o.pais).filter((p) => p && !esGeneral(p)))].sort((a, b) => a.localeCompare(b, 'es'));
  const hayGenerales = abiertas.some((o) => esGeneral(o.pais));
  const filtradas = abiertas.filter(
    (o) => (!sistema || o.sistema === sistema) && (!pais || (pais === GENERALES ? esGeneral(o.pais) : o.pais === pais)),
  );
  // Los temas salen de lo que queda tras elegir organismo y país, así no aparecen filtros vacíos.
  const TEMAS = ['Todos', ...[...new Set(filtradas.map((o) => o.tema))].sort()];
  const temaActivo = TEMAS.includes(tema) ? tema : 'Todos';
  const lista = filtradas.filter((o) => temaActivo === 'Todos' || o.tema === temaActivo);
  const orgPorId = new Map(organizaciones.map((o) => [o.id, o]));

  const pestanas = (
    <div className="grid grid-cols-2 rounded-lg bg-panel p-1" role="tablist">
      {(['convocatorias', 'calendario'] as const).map((v) => (
        <button
          key={v}
          role="tab"
          aria-selected={vista === v}
          onClick={() => setVista(v)}
          className={`rounded-md py-2 text-[13px] font-extrabold uppercase tracking-wider ${
            vista === v ? 'bg-magenta text-white shadow-sm' : 'text-ink-soft'
          }`}
        >
          {v === 'convocatorias' ? `${t('Convocatorias')} (${abiertas.length})` : t('Calendario')}
        </button>
      ))}
    </div>
  );

  if (vista === 'calendario') {
    return (
      <div className="flex flex-col gap-3.5">
        {pestanas}
        <CalendarioView sesiones={sesiones} oportunidades={oportunidades} onAbrirOportunidad={onAbrir} onGuardar={onGuardarSesion} onBorrar={onBorrarSesion} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3.5">
      {pestanas}
      <div className="rounded-lg bg-magenta-light px-3.5 py-3 text-sm">
        <b className="font-extrabold text-rosa">{t('Llevá tu agenda a nuevos espacios.')}</b>{' '}
        {t('Ambiente, desarrollo, economía o migración también se discuten en la ONU, la OEA y el Mercosur. Tu mirada feminista y de diversidad cambia esos debates.')}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="flex flex-col gap-1 text-[11px] font-extrabold uppercase tracking-wider text-ink-soft">
          {t('Organismo')}
          <select className={filtro} value={sistema} onChange={(e) => setSistema(e.target.value as Sistema | '')}>
            <option value="">{t('Todos')}</option>
            {SISTEMAS.map((x) => (
              <option key={x} value={x}>
                {t(x)} ({abiertas.filter((o) => o.sistema === x).length})
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-[11px] font-extrabold uppercase tracking-wider text-ink-soft">
          {t('País')}
          <select className={filtro} value={pais} onChange={(e) => setPais(e.target.value)}>
            <option value="">{t('Todos')}</option>
            {hayGenerales && <option value={GENERALES}>{t('Regionales y globales')}</option>}
            {PAISES.map((x) => (
              <option key={x} value={x}>
                {x}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" role="group" aria-label={t('Filtrar por tema')}>
        {TEMAS.map((x) => (
          <button
            key={x}
            aria-pressed={x === temaActivo}
            onClick={() => setTema(x)}
            className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-sm ${
              x === temaActivo ? 'border-rosa bg-magenta font-bold text-white' : 'border-line bg-tarjeta text-ink'
            }`}
          >
            {x === 'Todos los temas' ? t('Revisión general (EPU)') : t(x)}
          </button>
        ))}
      </div>
      {lista.length === 0 && <p className="text-sm text-ink-soft">{sistema || pais ? t('No hay oportunidades abiertas con estos filtros.') : t('No hay oportunidades abiertas en este tema.')}</p>}
      {lista.map((o) => {
        const ps = participaciones.filter((p) => p.oportunidad_id === o.id);
        const sumadas = ps.filter((p) => p.organizacion_id !== miOrg).map((p) => orgPorId.get(p.organizacion_id)).filter(Boolean) as Organizacion[];
        return (
          <TarjetaOportunidad
            key={o.id}
            o={o}
            sumadas={sumadas}
            incluyeMia={ps.some((p) => p.organizacion_id === miOrg)}
            onAbrir={() => onAbrir(o.id)}
          />
        );
      })}
    </div>
  );
}
