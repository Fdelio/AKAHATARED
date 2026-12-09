import { useState, type ReactNode } from 'react';
import { TIPOS_APORTE, type Oportunidad, type Organizacion, type Participacion, type PersonaRed } from '../types';
import { diasHasta } from '../lib/datos';
import { Iniciales, useImagen } from './ui';
import { t } from '../lib/idioma';

interface Props {
  organizaciones: Organizacion[];
  participaciones: Participacion[];
  oportunidades: Oportunidad[];
  /** Mi organización: ve también lo que marcó "solo Akãhatã". */
  miOrg: string | null;
  revisora: boolean;
  onAbrir: (id: string) => void;
  onPedirApoyo: () => void;
  personas: PersonaRed[];
  usuariaId: string;
  /** Si quien mira ya aparece en la red (según su perfil). */
  apareceEnRed: boolean;
  onEscribir: (personaId: string) => void;
  onCompletarPerfil: () => void;
}

export default function RedView(props: Props) {
  const [pestana, setPestana] = useState<'orgs' | 'personas'>('orgs');
  const otras = props.personas.filter((p) => p.id !== props.usuariaId).length;
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 rounded-lg bg-panel p-1" role="tablist">
        {([['orgs', `${t('Organizaciones')} (${props.organizaciones.length})`], ['personas', `${t('Personas')} (${otras})`]] as const).map(([id, etiqueta]) => (
          <button
            key={id}
            role="tab"
            aria-selected={pestana === id}
            onClick={() => setPestana(id)}
            className={`rounded-md py-2 text-[12px] font-extrabold uppercase tracking-wider ${pestana === id ? 'bg-magenta text-white' : 'text-ink-soft'}`}
          >
            {etiqueta}
          </button>
        ))}
      </div>
      {pestana === 'orgs' ? <Organizaciones {...props} /> : <Personas {...props} />}
    </div>
  );
}

function Personas({ personas, organizaciones, usuariaId, apareceEnRed, onEscribir, onCompletarPerfil }: Props) {
  const [busqueda, setBusqueda] = useState('');
  const orgPorId = new Map(organizaciones.map((o) => [o.id, o]));
  /** De qué organización es, o cómo se presenta si es independiente. */
  const donde = (p: PersonaRed) => {
    const o = p.organizacion_id ? orgPorId.get(p.organizacion_id) : undefined;
    if (o) return `${o.nombre} (${o.pais})`;
    if (p.organizacion_id) return '';
    return [p.se_presenta ? t(p.se_presenta) : t('Independiente'), p.pais].filter(Boolean).join(', ');
  };
  const q = busqueda.trim().toLowerCase();
  const lista = personas
    .filter((p) => p.id !== usuariaId)
    .filter((p) => !q || [p.nombre_visible, p.cargo ?? '', p.presentacion ?? '', donde(p)].some((x) => x.toLowerCase().includes(q)))
    .sort((a, b) => (a.organizacion_id ? 0 : 1) - (b.organizacion_id ? 0 : 1) || donde(a).localeCompare(donde(b)));

  return (
    <>
      {!apareceEnRed && (
        <div className="flex flex-col gap-1.5 rounded-lg bg-naranja-light p-3.5 text-sm text-naranja-dark">
          <b>{t('Todavía no aparecés en esta lista.')}</b>
          <span className="text-ink">{t('Completá tu perfil y elegí si querés aparecer y recibir mensajes. Tu correo nunca se muestra.')}</span>
          <button className="self-start font-bold text-rosa underline" onClick={onCompletarPerfil}>{t('Completar mi perfil')}</button>
        </div>
      )}
      <p className="m-0 text-sm text-ink-soft">
        {t('Personas de las organizaciones de la red y personas independientes (activistas, académicas, periodistas) que eligieron aparecer. Para contactarlas, escribiles dentro de la app.')}
      </p>
      <input
        type="search"
        className="w-full rounded border-2 border-line px-3 py-2 text-[15px] focus:border-rosa focus:outline-none"
        placeholder={t('Buscar por nombre, organización, país o tema')}
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />
      {lista.map((p) => {
        return (
          <div key={p.id} className="flex gap-3 border-b border-line py-3 last:border-b-0">
            <Avatar nombre={p.nombre_visible} perfilId={p.id} foto_en={p.foto_en} />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <b>{p.nombre_visible}</b>
              <span className="text-[13px] text-ink-soft">
                {[p.cargo, donde(p)].filter(Boolean).join(' · ')}
              </span>
              {p.presentacion && <span className="text-[13px] leading-snug">{p.presentacion}</span>}
              {p.acepta_mensajes ? (
                <button className="mt-1 self-start rounded-full bg-magenta px-3 py-1 text-xs font-extrabold text-white" onClick={() => onEscribir(p.id)}>
                  {t('Escribir')}
                </button>
              ) : (
                <span className="text-xs text-ink-soft">{t('No recibe mensajes privados')}</span>
              )}
            </div>
          </div>
        );
      })}
      {lista.length === 0 && (
        <p className="m-0 text-sm text-ink-soft">{q ? t('No encontramos personas con esa búsqueda.') : t('Todavía nadie completó su perfil para aparecer.')}</p>
      )}
    </>
  );
}

function Organizaciones({ organizaciones, participaciones, oportunidades, miOrg, revisora, onAbrir, onPedirApoyo }: Props) {
  const [busqueda, setBusqueda] = useState('');
  const opPorId = new Map(oportunidades.map((o) => [o.id, o]));
  const visibles = participaciones.filter(
    (p) => opPorId.has(p.oportunidad_id) && (p.visibilidad !== 'solo_akahata' || p.organizacion_id === miOrg || revisora),
  );

  const q = busqueda.trim().toLowerCase();
  const lista = organizaciones.filter(
    (o) => !q || [o.nombre, o.pais, ...o.temas].some((x) => x.toLowerCase().includes(q)),
  );
  const porPais = new Map<string, Organizacion[]>();
  lista.forEach((o) => porPais.set(o.pais, [...(porPais.get(o.pais) ?? []), o]));
  const paises = [...porPais.keys()].sort();
  const enviados = visibles.filter((p) => p.enviado).length;

  return (
    <>
      <p className="m-0 text-sm text-ink-soft">
        {t('{orgs} organizaciones en {paises} países', { orgs: organizaciones.length, paises: new Set(organizaciones.map((o) => o.pais)).size })}
        {enviados > 0 && <> · {enviados} {enviados === 1 ? t('documento enviado') : t('documentos enviados')}</>}. {t('Cada una elige qué muestra.')}
      </p>

      <div className="flex flex-col gap-1.5 rounded-lg bg-magenta-light p-3.5 text-sm">
        <b className="text-rosa">{t('¿Preparan un informe sombra, una contribución o un reporte?')}</b>
        <span>{t('Akãhatã puede acompañarlas en la redacción, la revisión o la traducción.')}</span>
        <button className="self-start font-bold text-rosa underline" onClick={onPedirApoyo}>{t('Pedir acompañamiento')}</button>
      </div>

      <input
        type="search"
        className="w-full rounded border-2 border-line px-3 py-2 text-[15px] focus:border-rosa focus:outline-none"
        placeholder={t('Buscar por nombre, país o tema')}
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      {paises.map((pais) => (
        <section key={pais}>
          <h3 className="mt-2 mb-0 text-[13px] font-extrabold uppercase tracking-wider text-naranja-dark">{pais}</h3>
          {porPais.get(pais)!.map((o) => {
            const ps = visibles.filter((p) => p.organizacion_id === o.id);
            const hechos = ps.filter((p) => p.enviado);
            const enCurso = ps.filter((p) => !p.enviado && diasHasta(opPorId.get(p.oportunidad_id)!.fecha_limite) >= 0);
            return (
              <div key={o.id} className="flex gap-3 border-b border-line py-3 last:border-b-0">
                <Iniciales org={o} grande />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <b>{o.nombre}{o.id === miOrg && <span className="font-semibold text-ink-soft"> ({t('tu organización')})</span>}</b>
                  {o.temas.length > 0 && <span className="text-[13px] text-ink-soft">{o.temas.map((x) => t(x)).join(', ')}</span>}
                  {(o.ofrece || o.necesita) && (
                    <div className="flex flex-wrap gap-1.5">
                      {o.ofrece && <span className="rounded-full bg-ok-light px-2 py-0.5 text-xs font-bold text-ok">{t('Ofrece:')} {o.ofrece}</span>}
                      {o.necesita && <span className="rounded-full bg-naranja-light px-2 py-0.5 text-xs font-bold text-naranja-dark">{t('Necesita:')} {o.necesita}</span>}
                    </div>
                  )}
                  {enCurso.length > 0 && (
                    <Lista titulo={t('Trabajando en')}>
                      {enCurso.map((p) => (
                        <Item key={p.oportunidad_id} p={p} o={opPorId.get(p.oportunidad_id)!} onAbrir={onAbrir} />
                      ))}
                    </Lista>
                  )}
                  {hechos.length > 0 && (
                    <Lista titulo={t('Lo que enviaron')}>
                      {hechos.map((p) => (
                        <Item key={p.oportunidad_id} p={p} o={opPorId.get(p.oportunidad_id)!} onAbrir={onAbrir} hecho />
                      ))}
                    </Lista>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      ))}
      {lista.length === 0 && <p className="m-0 text-sm text-ink-soft">{t('No encontramos organizaciones con esa búsqueda.')}</p>}
    </>
  );
}

function Lista({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="mt-1">
      <div className="text-[11px] font-extrabold uppercase tracking-wider text-ink-soft">{titulo}</div>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">{children}</ul>
    </div>
  );
}

function Item({ p, o, onAbrir, hecho = false }: { p: Participacion; o: Oportunidad; onAbrir: (id: string) => void; hecho?: boolean }) {
  const abierta = diasHasta(o.fecha_limite) >= 0;
  return (
    <li className="text-[13px] leading-snug">
      {hecho ? '✓ ' : '• '}
      {p.tipo_aporte && <b>{t(TIPOS_APORTE[p.tipo_aporte])}: </b>}
      {abierta ? (
        <a className="text-rosa underline" href={'#op-' + o.id} onClick={(e) => { e.preventDefault(); onAbrir(o.id); }}>{o.titulo}</a>
      ) : (
        <span>{o.titulo}</span>
      )}
      {p.enlace && <> · <a className="font-bold text-rosa" href={p.enlace} target="_blank" rel="noreferrer">{t('ver documento')}</a></>}
      {p.visibilidad === 'solo_akahata' && <span className="text-ink-soft"> ({t('solo Akãhatã lo ve')})</span>}
      {p.resultado && <div className="mt-0.5 border-l-2 border-line pl-2 text-ink-soft">{t('Resultado:')} {p.resultado}</div>}
    </li>
  );
}

export function Avatar({ nombre, perfilId, foto_en, chico = false }: { nombre: string; perfilId?: string; foto_en?: string | null; chico?: boolean }) {
  const foto = useImagen(perfilId ? `perfiles/${perfilId}.jpg` : null, foto_en);
  const tam = chico ? 'size-9' : 'size-10';
  if (foto) return <img src={foto} alt="" className={`${tam} flex-none rounded-full border-2 border-rosa bg-white object-cover`} />;
  const ini = nombre.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? '').join('') || '·';
  return (
    <div className={`grid ${tam} flex-none place-items-center rounded-full border-2 border-rosa bg-naranja-light font-bold text-naranja-dark`}>
      {ini}
    </div>
  );
}
