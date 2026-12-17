import { useState, type ReactNode } from 'react';
import {
  TIPOS_APORTE, type NuevoPedido, type Oportunidad, type Participacion, type PedidoApoyo, type PersonaDeMiOrg, type Sesion, type SolicitudUnion, type TipoAporte,
  type Trabajo,
} from '../types';
import { Boton, EtiquetaSistema, Iniciales, Plazo } from './ui';
import { campo, etiqueta } from './CuentaView';
import PedirApoyo from './PedirApoyo';
import { t } from '../lib/idioma';

interface Props {
  sesion: Sesion;
  oportunidades: Oportunidad[];
  participaciones: Participacion[];
  pedidos: PedidoApoyo[];
  personas: PersonaDeMiOrg[];
  solicitudes: SolicitudUnion[];
  onResponder: (perfilId: string, aceptar: boolean) => void;
  onNombrarResponsable: (perfilId: string, si: boolean) => void;
  onAbrir: (id: string) => void;
  onIrACuenta: () => void;
  onAyuda: () => void;
  onGuardar: (oportunidadId: string, t: Trabajo) => void;
  onPedirApoyo: (p: NuevoPedido) => Promise<void>;
}

const ESTADO_PEDIDO = { nuevo: 'Enviado', en_curso: 'Akãhatã lo está viendo', cerrado: 'Cerrado' } as const;

export default function MiOrganizacionView({
  sesion, oportunidades, participaciones, pedidos, personas, solicitudes, onResponder, onNombrarResponsable, onAbrir, onIrACuenta, onAyuda, onGuardar, onPedirApoyo,
}: Props) {
  const org = sesion.organizacion;
  const [pidiendo, setPidiendo] = useState<string | null>(null); // id de oportunidad, o '' para un pedido general

  if (!org && sesion.independiente === 'aprobada') {
    return (
      <div className="flex flex-col gap-4">
        <p className="m-0 text-sm text-ink-soft">
          {t('Estás en la red como persona independiente: ves la Red, participás del chat y del foro y podés recibir mensajes privados. Esta sección es para que las organizaciones registren su trabajo y pidan acompañamiento. Si después entrás a una organización, pedí sumarte desde tu cuenta.')}
        </p>
        <Boton variante="borde" onClick={onIrACuenta}>{t('Ir a mi cuenta')}</Boton>
      </div>
    );
  }
  if (!org && sesion.solicitud) {
    return (
      <div className="flex flex-col gap-4">
        <p className="m-0 rounded-lg bg-naranja-light p-3.5 text-sm text-naranja-dark">
          <b>{t('Pediste sumarte a {org}.', { org: sesion.solicitud.nombre })}</b>{' '}
          {t('Cuando te acepte una responsable de esa organización (o el equipo de Akãhatã), acá vas a ver su trabajo.')}
        </p>
        <button type="button" className="self-start text-sm font-bold text-ink-soft underline" onClick={onAyuda}>{t('¿Cómo funciona el registro?')}</button>
      </div>
    );
  }
  if (!org && sesion.independiente === 'pendiente') {
    return (
      <div className="flex flex-col gap-4">
        <p className="m-0 rounded-lg bg-naranja-light p-3.5 text-sm text-naranja-dark">
          <b>{t('Pediste entrar a la red como persona independiente.')}</b>{' '}
          {t('Esta sección es para las organizaciones. Si después entrás a una, pedí sumarte desde tu cuenta.')}
        </p>
        <button type="button" className="self-start text-sm font-bold text-ink-soft underline" onClick={onAyuda}>{t('¿Cómo funciona el registro?')}</button>
      </div>
    );
  }
  if (!org) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 rounded-lg border border-naranja bg-naranja-light/40 p-3.5 text-sm">
          <b className="text-base text-rosa">{t('Te falta un paso para terminar tu registro')}</b>
          <span>{t('Ya creaste tu cuenta, pero todavía no elegiste tu organización. Hasta que lo hagas, esta sección queda vacía y no aparecés en la red.')}</span>
          <span>{t('En tu cuenta elegí una opción: tu organización “Ya está en la red”, “Registrar una nueva” o “Sin organización”.')}</span>
        </div>
        <Boton onClick={onIrACuenta}>{t('Completar mi registro')}</Boton>
        <button type="button" className="self-start text-sm font-bold text-ink-soft underline" onClick={onAyuda}>{t('¿Cómo funciona el registro?')}</button>
      </div>
    );
  }
  if (!org.aprobada) {
    return (
      <p className="m-0 rounded-lg bg-naranja-light p-3.5 text-sm text-naranja-dark">
        <b>{t('{org} está esperando la aprobación de Akãhatã.', { org: org.nombre })}</b>{' '}
        {t('Cuando la aprueben vas a poder sumarte a oportunidades, registrar lo que hacen y pedir acompañamiento.')}
      </p>
    );
  }

  const mias = participaciones.filter((p) => p.organizacion_id === org.id);
  const titulo = (id: string | null) => oportunidades.find((o) => o.id === id)?.titulo;
  const enviarPedido = async (p: NuevoPedido) => {
    await onPedirApoyo(p);
    setPidiendo(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3 rounded-lg border border-line p-3.5">
        <Iniciales org={org} grande />
        <div className="min-w-0">
          <b className="block text-lg leading-tight text-rosa">{org.nombre}</b>
          <span className="text-sm text-ink-soft">{org.pais}{org.temas.length > 0 && ' · ' + org.temas.map((x) => t(x)).join(', ')}</span>
        </div>
      </div>

      <section className="flex flex-col gap-2">
        <h3 className="m-0 text-[13px] font-extrabold uppercase tracking-wider text-naranja-dark">{t('Personas que entran por la organización')}</h3>
        {solicitudes.map((s) => (
          <div key={s.perfil_id} className="flex flex-col gap-2 rounded-lg border border-naranja bg-naranja-light/40 p-3 text-sm">
            <span><b>{s.email}</b> {t('pidió sumarse a {org}. ¿Forma parte del equipo?', { org: org.nombre })}</span>
            <div className="grid grid-cols-2 gap-2">
              <button className="rounded bg-magenta px-1.5 py-2.5 text-xs font-extrabold uppercase text-white" onClick={() => onResponder(s.perfil_id, true)}>{t('Aceptar')}</button>
              <button className="rounded border-2 border-line px-1.5 py-2 text-xs font-extrabold uppercase text-ink-soft" onClick={() => onResponder(s.perfil_id, false)}>{t('Rechazar')}</button>
            </div>
          </div>
        ))}
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0 text-sm">
          {personas.map((p) => (
            <li key={p.email} className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="min-w-0 break-all">
                • {p.email}
                {p.email === sesion.email && <span className="text-ink-soft"> ({t('vos')})</span>}
              </span>
              {p.responsable && (
                <span className="rounded bg-magenta-light px-1.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-rosa">{t('Responsable')}</span>
              )}
              {sesion.responsable && p.perfil_id && (
                <button className="text-xs font-bold text-ink-soft underline" onClick={() => onNombrarResponsable(p.perfil_id!, !p.responsable)}>
                  {t(p.responsable ? (p.email === sesion.email ? 'Dejar de ser responsable' : 'Sacar de responsable') : 'Hacer responsable')}
                </button>
              )}
            </li>
          ))}
        </ul>
        <p className="m-0 text-xs text-ink-soft">
          {t('Las responsables deciden quién entra, los datos y el logo de la organización, y si algo se muestra como “Público”. Puede haber más de una.')}{' '}
          {sesion.responsable
            ? t('Para sumar a alguien: que entre con su correo y elija “{org}” en “Ya está en la red”. Te va a aparecer acá para aceptarla.', { org: org.nombre })
            : t('Si querés sumar a alguien, pedíselo a una responsable.')}
        </p>
      </section>

      <section className="flex flex-col gap-2.5">
        <h3 className="m-0 text-[13px] font-extrabold uppercase tracking-wider text-naranja-dark">{t('Acompañamiento de Akãhatã')}</h3>
        {pidiendo === '' ? (
          <PedirApoyo oportunidadId={null} email={sesion.email} onEnviar={enviarPedido} onCancelar={() => setPidiendo(null)} />
        ) : (
          <Boton variante="borde" onClick={() => setPidiendo('')}>{t('Pedir acompañamiento para redactar un documento')}</Boton>
        )}
        {pedidos.map((p) => (
          <div key={p.id} className="rounded-lg bg-panel p-3 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <b>{t(TIPOS_APORTE[p.tipo_documento])}</b>
              <span className="ml-auto rounded-full bg-tarjeta px-2 py-0.5 text-xs font-bold text-naranja-dark">{t(ESTADO_PEDIDO[p.estado])}</span>
            </div>
            {titulo(p.oportunidad_id) && <div className="text-[13px] text-ink-soft">{t('Para:')} {titulo(p.oportunidad_id)}</div>}
            <div className="mt-1">{p.mensaje}</div>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-3">
        <h3 className="m-0 text-[13px] font-extrabold uppercase tracking-wider text-naranja-dark">{t('Nuestro trabajo')}</h3>
        {mias.length === 0 && (
          <p className="m-0 text-sm text-ink-soft">
            {t('Todavía no se sumaron a ninguna oportunidad. Buscalas en Oportunidades y tocá “Me sumo”.')}
          </p>
        )}
        {mias.map((p) => {
          const o = oportunidades.find((x) => x.id === p.oportunidad_id);
          if (!o) return null;
          return (
            <Trabajo
              key={o.id}
              o={o}
              p={p}
              onAbrir={() => onAbrir(o.id)}
              onGuardar={(tr) => onGuardar(o.id, tr)}
              pidiendo={pidiendo === o.id}
              onPedir={() => setPidiendo(o.id)}
              formPedido={<PedirApoyo oportunidadId={o.id} email={sesion.email} onEnviar={enviarPedido} onCancelar={() => setPidiendo(null)} />}
            />
          );
        })}
      </section>
    </div>
  );
}

function Trabajo({
  o, p, onAbrir, onGuardar, pidiendo, onPedir, formPedido,
}: {
  o: Oportunidad; p: Participacion; onAbrir: () => void; onGuardar: (t: Trabajo) => void;
  pidiendo: boolean; onPedir: () => void; formPedido: ReactNode;
}) {
  const [tr, setT] = useState<Trabajo>({ tipo_aporte: p.tipo_aporte, enviado: p.enviado, enlace: p.enlace, resultado: p.resultado });
  return (
    <div className="flex flex-col gap-2.5 rounded-lg border border-line bg-tarjeta p-3.5">
      <button onClick={onAbrir} className="flex flex-col gap-2 border-0 bg-transparent p-0 text-left">
        <div className="flex flex-wrap items-center gap-2">
          <EtiquetaSistema sistema={o.sistema} mecanismo={o.mecanismo} />
          <Plazo fecha={o.fecha_limite} />
        </div>
        <h3 className="m-0 text-base font-extrabold text-rosa">{o.titulo}</h3>
      </button>
      <label className={etiqueta}>
        {t('Qué documento preparan')}
        <select
          className={campo}
          value={tr.tipo_aporte ?? ''}
          onChange={(e) => setT({ ...tr, tipo_aporte: (e.target.value || null) as TipoAporte | null })}
        >
          <option value="">{t('Todavía no sabemos')}</option>
          {(Object.keys(TIPOS_APORTE) as TipoAporte[]).map((k) => (
            <option key={k} value={k}>{t(TIPOS_APORTE[k])}</option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm font-bold">
        <input type="checkbox" className="size-4 accent-rosa" checked={tr.enviado} onChange={(e) => setT({ ...tr, enviado: e.target.checked })} />
        {t('Ya lo enviamos')}
      </label>
      {tr.enviado && (
        <>
          <label className={etiqueta}>
            {t('Enlace al documento (opcional)')}
            <input type="url" className={campo} value={tr.enlace ?? ''} onChange={(e) => setT({ ...tr, enlace: e.target.value })} placeholder="https://…" />
          </label>
          <label className={etiqueta}>
            {t('Resultado')}
            <textarea
              rows={3}
              className={campo}
              value={tr.resultado ?? ''}
              onChange={(e) => setT({ ...tr, resultado: e.target.value })}
              placeholder={t('Qué se logró, qué recomendaciones salieron, qué seguimiento hace falta')}
            />
          </label>
        </>
      )}
      <Boton variante="borde" onClick={() => onGuardar(tr)}>{t('Guardar')}</Boton>
      {pidiendo ? formPedido : !tr.enviado && (
        <button className="self-start text-sm font-bold text-rosa underline" onClick={onPedir}>
          {t('Pedir acompañamiento de Akãhatã para redactarlo')}
        </button>
      )}
    </div>
  );
}
