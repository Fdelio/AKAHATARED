import { useState } from 'react';
import { TIPOS_APORTE, type NuevoPedido, type Oportunidad, type Organizacion, type Participacion, type Visibilidad } from '../types';
import PedirApoyo from './PedirApoyo';
import { AgregarAlCalendario, Boton, EtiquetaSistema, Iniciales, Plazo } from './ui';
import { enTuHora, eventoDeOportunidad, textoCierre } from '../lib/calendario';
import { t } from '../lib/idioma';

interface Props {
  o: Oportunidad;
  organizaciones: Organizacion[];
  participaciones: Participacion[];
  miOrg: string | null;
  /** Solo una responsable de la organización puede mostrar su participación como "Público". */
  soyResponsable: boolean;
  onSumarse: (v: Visibilidad) => void;
  onSalirse: () => void;
  email: string;
  /** null si la persona no tiene una organización aprobada. */
  onPedirApoyo: ((p: NuevoPedido) => Promise<void>) | null;
  onSinOrganizacion: () => void;
  onConversar: () => void;
  /** Solo para el equipo de Akãhatã. */
  onEditar?: () => void;
}

const OPCIONES: { v: Visibilidad; texto: string }[] = [
  { v: 'red', texto: 'Solo organizaciones de la red' },
  { v: 'publica', texto: 'Público' },
  { v: 'solo_akahata', texto: 'Solo Akãhatã (para contextos de riesgo)' },
];

export default function OportunidadView({ o, organizaciones, participaciones, miOrg, soyResponsable, onSumarse, onSalirse, email, onPedirApoyo, onSinOrganizacion, onConversar, onEditar }: Props) {
  const ps = participaciones.filter((p) => p.oportunidad_id === o.id);
  const mia = ps.find((p) => p.organizacion_id === miOrg);
  const [vis, setVis] = useState<Visibilidad>(mia?.visibilidad ?? 'red');
  const [pidiendo, setPidiendo] = useState(false);
  const orgPorId = new Map(organizaciones.map((x) => [x.id, x]));
  const otras = ps.filter((p) => p.organizacion_id !== miOrg && p.visibilidad !== 'solo_akahata');

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-center gap-2">
        <EtiquetaSistema sistema={o.sistema} mecanismo={o.mecanismo} />
        <Plazo fecha={o.fecha_limite} />
      </div>
      {onEditar && (
        <button
          onClick={onEditar}
          className="self-start rounded border-2 border-rosa px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-rosa"
        >
          {t('Editar (equipo Akãhatã)')}
        </button>
      )}
      <h2 className="m-0 text-[22px] font-black leading-tight text-rosa">{o.titulo}</h2>
      <div className="text-sm text-ink-soft">
        {o.pais} · {t(o.tema)}
      </div>
      <p className="m-0">{o.resumen}</p>

      <div className="flex flex-col gap-0.5 rounded-lg bg-panel px-3.5 py-3 text-sm">
        <b className="font-extrabold text-rosa">{t('Cierre')}</b>
        <span className="font-bold">{textoCierre(o)}</span>
        {enTuHora(o) && <span className="text-[13px] text-ink-soft">{t('En tu hora:')} {enTuHora(o)}.</span>}
        {!o.hora_cierre && <span className="text-[13px] text-ink-soft">{t('La convocatoria no indica la hora: mejor enviarlo antes de ese día.')}</span>}
      </div>

      {o.fuente_url && (
        <a
          href={o.fuente_url}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full rounded bg-magenta px-4 py-3 text-center text-[13px] font-extrabold uppercase tracking-widest text-white"
        >
          {t('Ir a la convocatoria oficial')} ↗
        </a>
      )}
      <AgregarAlCalendario evento={eventoDeOportunidad(o)} />

      <div className="flex flex-col gap-1 rounded-lg border-2 border-naranja px-3.5 py-3">
        <b className="font-extrabold text-naranja-dark">{t('Cómo sumar tu agenda')}</b>
        <span>{o.angulo_agenda}</span>
      </div>

      {o.pasos.length > 0 && (
        <>
          <h3 className="mt-2 mb-0 text-base font-extrabold text-rosa">{t('Cómo participar')}</h3>
          <ol className="m-0 flex list-decimal flex-col gap-1.5 pl-5 marker:font-extrabold marker:text-naranja">
            {o.pasos.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ol>
        </>
      )}

      <h3 className="mt-2 mb-0 text-base font-extrabold text-rosa">{t('Quiénes se sumaron')} ({otras.length + (mia ? 1 : 0)})</h3>
      <div>
        {otras.map((p) => {
          const org = orgPorId.get(p.organizacion_id);
          if (!org) return null;
          return (
            <div key={org.id} className="flex items-center gap-3 border-b border-line py-2.5 last:border-b-0">
              <Iniciales org={org} grande />
              <div>
                <b className="block">{org.nombre}</b>
                <span className="text-[13px] text-ink-soft">
                  {org.pais}
                  {p.tipo_aporte && <> · {t(TIPOS_APORTE[p.tipo_aporte]).toLowerCase()}{p.enviado && ` (${t('enviado')})`}</>}
                </span>
              </div>
            </div>
          );
        })}
        {mia && (
          <div className="flex items-center gap-3 py-2.5">
            <Iniciales org={{ nombre: t('Tu Organización') }} grande />
            <div>
              <b className="block">{t('Tu organización')}</b>
              <span className="text-[13px] text-ink-soft">{t(OPCIONES.find((x) => x.v === mia.visibilidad)?.texto ?? '')}</span>
            </div>
          </div>
        )}
        {otras.length === 0 && !mia && (
          <p className="m-0 text-sm text-ink-soft">{t('Todavía nadie. Podés ser la primera y avisar a la red.')}</p>
        )}
      </div>

      <fieldset className="flex flex-col gap-2 rounded-lg border-0 bg-panel px-3.5 py-3">
        <legend className="float-left mb-1 font-bold">{t('Si te sumás, ¿quién lo puede ver?')}</legend>
        {OPCIONES.map((op) => {
          const bloqueada = op.v === 'publica' && !soyResponsable && mia?.visibilidad !== 'publica';
          return (
            <label key={op.v} className={`flex items-start gap-2.5 text-sm ${bloqueada ? 'text-ink-soft' : 'cursor-pointer'}`}>
              <input
                type="radio"
                name="visibilidad"
                className="mt-1 accent-rosa"
                checked={vis === op.v}
                disabled={bloqueada}
                onChange={() => setVis(op.v)}
              />
              <span>
                {t(op.texto)}
                {bloqueada && <span className="block text-xs">{t('Solo lo puede elegir una responsable de tu organización.')}</span>}
              </span>
            </label>
          );
        })}
      </fieldset>

      {mia ? (
        <Boton variante="hecho" onClick={onSalirse}>{t('Te sumaste ✓ · Tocá para salir')}</Boton>
      ) : (
        <Boton onClick={() => onSumarse(vis)}>{t('Me sumo')}</Boton>
      )}
      {pidiendo && onPedirApoyo ? (
        <PedirApoyo
          oportunidadId={o.id}
          email={email}
          onEnviar={async (p) => {
            await onPedirApoyo(p);
            setPidiendo(false);
          }}
          onCancelar={() => setPidiendo(false)}
        />
      ) : (
        <Boton variante="borde" onClick={() => (onPedirApoyo ? setPidiendo(true) : onSinOrganizacion())}>
          {t('Pedir acompañamiento de Akãhatã para redactar')}
        </Boton>
      )}
      <Boton variante="borde" onClick={onConversar}>{t('Conversar con la red sobre esta oportunidad')}</Boton>
      <div className="border-l-[3px] border-line pl-2.5 text-[13px] text-ink-soft">
        {t('Fuente:')} {o.fuente_url ? <a className="text-rosa" href={o.fuente_url} target="_blank" rel="noreferrer">{o.fuente_nombre}</a> : o.fuente_nombre}.{' '}
        {o.recolectada_automaticamente ? t('Recolectada automáticamente y revisada por Akãhatã.') : t('Cargada por Akãhatã.')}
      </div>
    </div>
  );
}
