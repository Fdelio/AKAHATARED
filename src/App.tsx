import { useCallback, useEffect, useState } from 'react';
import { Building2, CheckCheck, House, MessagesSquare, Network, Newspaper, Radio, UserRound } from 'lucide-react';
import type {
  EstadoRevision, Noticia, NuevaNoticia, NuevaOportunidad, NuevaOrganizacion, NuevaSesion, NuevoPedido, Oportunidad, Organizacion, Pantalla, Participacion, PedidoApoyo, Sesion,
  SesionOrgano, SolicitudUnion, Visibilidad, MensajePrivado, PersonaRed, PersonaDeMiOrg, IndependientePorRevisar, CuentaSinCompletar, Perfil,
} from './types';
import * as datos from './lib/datos';
import { modoEjemplo } from './lib/supabaseClient';
import RadarView from './components/RadarView';
import OportunidadView from './components/OportunidadView';
import RedView from './components/RedView';
import MiOrganizacionView from './components/MiOrganizacionView';
import RevisionView from './components/RevisionView';
import CuentaView from './components/CuentaView';
import CargarView from './components/CargarView';
import ChatView from './components/ChatView';
import PrivadosView from './components/PrivadosView';
import { NuevaContrasena } from './components/CuentaView';
import BienvenidaView from './components/BienvenidaView';
import AyudaView from './components/AyudaView';
import NoticiasView, { NotaView } from './components/NoticiasView';
import { repartirFotos } from './components/PortadaNoticia';
import NotaForm from './components/NotaForm';
import { Boton, SelectorIdioma, useImagen } from './components/ui';
import { cambiarIdioma, idioma, t, useIdioma } from './lib/idioma';

type ItemNav = { id: Pantalla; label: string; Icono: typeof Radio };
const NAV: ItemNav[] = [
  { id: 'inicio', label: 'Inicio', Icono: House },
  { id: 'noticias', label: 'Noticias', Icono: Newspaper },
  { id: 'radar', label: 'Oportunidades', Icono: Radio },
  { id: 'red', label: 'Red', Icono: Network },
  { id: 'chat', label: 'Chat', Icono: MessagesSquare },
  { id: 'mias', label: 'Mi organización', Icono: Building2 },
];

const TITULOS: Record<Pantalla, [string, string]> = {
  inicio: ['Inicio', 'Akãhatã: Sonar de Incidencia Internacional'],
  noticias: ['Noticias', 'Lo que pasa en los espacios internacionales'],
  radar: ['Oportunidades de participar', 'ONU, OEA y Mercosur, en todos los temas'],
  red: ['La red', 'Organizaciones, personas y su trabajo'],
  chat: ['Chat de la red', 'Salas para coordinar y mensajes privados'],
  mias: ['Mi organización', 'Nuestro trabajo y pedidos de acompañamiento'],
  revision: ['Revisión de Akãhatã', 'Lo que espera aprobación'],
  cuenta: ['Tu cuenta', 'Tu organización en la red'],
  cargar: ['Cargar oportunidad', 'Se suma al sonar de incidencia'],
  ayuda: ['Ayuda', 'Cómo registrarte y usar la app'],
};

const RUTAS: Pantalla[] = ['inicio', 'noticias', 'radar', 'red', 'chat', 'mias', 'revision', 'cuenta', 'cargar', 'ayuda'];

/** La ruta vive en el hash (#radar, #op-<id>, #red…) para que los links se puedan compartir. */
function leerRuta(): {
  pantalla: Pantalla; oportunidadId: string | null; editarId: string | null; sala?: string; notaId?: string; notaEditar?: string;
  /** '' = lista de mensajes privados; un id = conversación con esa persona. */
  privado?: string;
} {
  const h = window.location.hash.slice(1);
  if (h.startsWith('nota-')) return { pantalla: 'noticias', oportunidadId: null, editarId: null, notaId: h.slice(5) };
  if (h.startsWith('editar-nota-')) return { pantalla: 'cargar', oportunidadId: null, editarId: null, notaEditar: h.slice(12) };
  if (h === 'nueva-nota') return { pantalla: 'cargar', oportunidadId: null, editarId: null, notaEditar: 'nueva' };
  if (h === 'privados') return { pantalla: 'chat', oportunidadId: null, editarId: null, privado: '' };
  if (h.startsWith('privado-')) return { pantalla: 'chat', oportunidadId: null, editarId: null, privado: h.slice(8) };
  if (h.startsWith('chat-')) return { pantalla: 'chat', oportunidadId: null, editarId: null, sala: h.slice(5) };
  if (h.startsWith('op-')) return { pantalla: 'radar', oportunidadId: h.slice(3), editarId: null };
  if (h.startsWith('editar-')) return { pantalla: 'cargar', oportunidadId: null, editarId: h.slice(7) };
  if ((RUTAS as string[]).includes(h)) return { pantalla: h as Pantalla, oportunidadId: null, editarId: null };
  return { pantalla: 'noticias', oportunidadId: null, editarId: null };
}

export default function App() {
  // Al cambiar de idioma se vuelve a dibujar toda la app.
  useIdioma();
  const [ruta, setRuta] = useState(leerRuta);
  const [oportunidades, setOportunidades] = useState<Oportunidad[]>([]);
  const [pendientes, setPendientes] = useState<Oportunidad[]>([]);
  const [organizaciones, setOrganizaciones] = useState<Organizacion[]>([]);
  const [participaciones, setParticipaciones] = useState<Participacion[]>([]);
  const [orgsPendientes, setOrgsPendientes] = useState<Organizacion[]>([]);
  const [sesion, setSesion] = useState<Sesion | null>(null);
  const [sesiones, setSesiones] = useState<SesionOrgano[]>([]);
  const [pedidos, setPedidos] = useState<PedidoApoyo[]>([]);
  const [solicitudes, setSolicitudes] = useState<SolicitudUnion[]>([]);
  const [personas, setPersonas] = useState<PersonaDeMiOrg[]>([]);
  const [aviso, setAviso] = useState<string | null>(null);
  /** Ya se sabe si hay alguien que ingresó (para no mostrar la portada un instante de más). */
  const [listo, setListo] = useState(false);
  /** Mira las oportunidades sin registrarse. Un enlace compartido a una oportunidad entra directo. */
  const [visitante, setVisitante] = useState(() => /^#(op-|nota-|radar$|noticias$|ayuda$)/.test(window.location.hash));
  const [noticias, setNoticias] = useState<Noticia[]>([]);
  const [noticiasPendientes, setNoticiasPendientes] = useState<Noticia[]>([]);
  const [comentarios, setComentarios] = useState<Record<string, number>>({});
  const [error, setError] = useState<string | null>(null);
  const [personasRed, setPersonasRed] = useState<PersonaRed[]>([]);
  const [privados, setPrivados] = useState<MensajePrivado[]>([]);
  const [independientes, setIndependientes] = useState<IndependientePorRevisar[]>([]);
  const [sinCompletar, setSinCompletar] = useState<CuentaSinCompletar[]>([]);
  /** Volvió del correo para elegir una contraseña nueva. */
  const [recuperando, setRecuperando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const s = await datos.obtenerSesion();
      const revisora = s?.rol === 'revisora';
      const conOrg = !!s?.organizacion?.aprobada;
      // Parte de la red: organización aprobada o persona independiente aprobada.
      const enRed = conOrg || (!s?.organizacion && s?.independiente === 'aprobada');
      const [ops, pend, orgs, orgsPend, parts, cal, peds, sols, pers, nots, notsPend, coms, red, privs, inds, sinComp] = await Promise.all([
        datos.listarOportunidades('publicada'),
        revisora ? datos.listarOportunidades('pendiente') : [],
        s ? datos.listarOrganizaciones(true) : [],
        revisora ? datos.listarOrganizaciones(false) : [],
        s ? datos.listarParticipaciones() : [],
        datos.listarSesiones(),
        s ? datos.listarPedidos() : [],
        conOrg || revisora ? datos.listarSolicitudes() : [],
        conOrg ? datos.listarPersonas() : [],
        datos.listarNoticias('publicada'),
        revisora ? datos.listarNoticias('pendiente') : [],
        datos.contarComentarios(),
        enRed || revisora ? datos.listarPersonasDeLaRed() : [],
        s ? datos.listarMensajesPrivados() : [],
        revisora ? datos.listarIndependientesPorRevisar() : [],
        revisora ? datos.listarCuentasSinCompletar() : [],
      ]);
      setIndependientes(inds);
      setSinCompletar(sinComp);
      setPersonasRed(red);
      setPrivados(privs);
      setNoticias(nots);
      setNoticiasPendientes(notsPend);
      setComentarios(coms);
      setSolicitudes(sols);
      setPersonas(pers);
      setPedidos(peds);
      setSesiones(cal);
      setSesion(s);
      setOportunidades(ops);
      setPendientes(pend);
      setOrganizaciones(orgs);
      setOrgsPendientes(orgsPend);
      setParticipaciones([...parts]);
      setError(null);
    } catch (e) {
      setError(t('No se pudieron cargar los datos. Revisá tu conexión e intentá de nuevo.'));
      console.error(e);
    } finally {
      setListo(true);
    }
  }, []);

  useEffect(() => {
    cargar();
    const alCambiar = () => setRuta(leerRuta());
    window.addEventListener('hashchange', alCambiar);
    const dejarDeEscuchar = datos.alCambiarSesion(cargar, () => setRecuperando(true));
    return () => {
      window.removeEventListener('hashchange', alCambiar);
      dejarDeEscuchar();
    };
  }, [cargar]);

  const recargarPrivados = useCallback(() => {
    datos.listarMensajesPrivados().then(setPrivados).catch(console.error);
  }, []);
  const conSesion = !!sesion;
  useEffect(() => (conSesion ? datos.escucharPrivados(recargarPrivados) : undefined), [conSesion, recargarPrivados]);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 2400);
    return () => clearTimeout(t);
  }, [aviso]);

  const ir = (hash: string) => {
    window.location.hash = hash;
    window.scrollTo(0, 0);
  };

  const ejecutar = async (accion: () => Promise<void>, mensaje: string) => {
    try {
      await accion();
      await cargar();
      setAviso(t(mensaje));
    } catch (e) {
      console.error(e);
      setAviso(t('No se pudo guardar. Intentá de nuevo.'));
    }
  };

  /** Solo una organización aprobada puede sumarse a oportunidades. */
  const miOrg = sesion?.organizacion?.aprobada ? sesion.organizacion.id : null;
  const revisora = sesion?.rol === 'revisora';
  /** Persona independiente aprobada por Akãhatã (sin organización). */
  const independiente = !sesion?.organizacion && sesion?.independiente === 'aprobada';
  const enLaRed = !!miOrg || independiente;
  /** Creó la cuenta pero no eligió organización ni pidió entrar como independiente: nadie la ve. */
  const faltaRegistro = !!sesion && !modoEjemplo && !sesion.organizacion && !sesion.solicitud && !sesion.independiente && sesion.rol !== 'revisora';

  // Prueba del inglés: por ahora solo las administradoras ven el selector de idioma.
  // El resto ve la app en castellano (sin borrar la elección guardada en el dispositivo).
  useEffect(() => {
    if (!listo) return;
    if (revisora) {
      try {
        if (localStorage.getItem('idioma') === 'en') cambiarIdioma('en', false);
      } catch { /* nada */ }
    } else cambiarIdioma('es', false);
  }, [listo, revisora]);
  const nav = NAV;
  const sinLeer = privados.filter((m) => m.para === sesion?.id && !m.leido).length;
  const organizacionesConLaMia =
    sesion?.organizacion && !organizaciones.some((o) => o.id === sesion.organizacion!.id)
      ? [...organizaciones, sesion.organizacion]
      : organizaciones;
  const porRevisar = pendientes.length + orgsPendientes.length + noticiasPendientes.length + solicitudes.length
    + pedidos.filter((p) => p.estado === 'nuevo').length + independientes.length;

  const pedirIngreso = () => {
    setAviso(t(
      independiente
        ? 'Sumarse a oportunidades es para organizaciones'
        : sesion?.organizacion
          ? 'Tu organización todavía espera aprobación'
          : 'Entrá con tu organización para sumarte',
    ));
    ir('cuenta');
  };

  const pedirApoyo = (p: NuevoPedido) =>
    miOrg ? ejecutar(() => datos.pedirApoyo(miOrg, p), 'Pedido enviado. Akãhatã se va a contactar.') : Promise.resolve();

  const responder = (perfilId: string, aceptar: boolean) =>
    ejecutar(() => datos.responderSolicitud(perfilId, aceptar), aceptar ? 'Persona aceptada' : 'Pedido rechazado');

  const nombrar = async (perfilId: string, si: boolean) => {
    try {
      await datos.nombrarResponsable(perfilId, si);
      await cargar();
      setAviso(t(si ? 'Ahora es responsable' : 'Ya no es responsable'));
    } catch (e) {
      console.error(e);
      const m = (e as { message?: string }).message ?? '';
      setAviso(m.includes('responsable') ? m : t('No se pudo guardar. Intentá de nuevo.'));
    }
  };

  const enEdicion = ruta.editarId
    ? [...pendientes, ...oportunidades].find((x) => x.id === ruta.editarId)
    : undefined;

  const guardarOportunidad = async (o: NuevaOportunidad, publicar: boolean) => {
    try {
      if (enEdicion) await datos.actualizarOportunidad(enEdicion.id, o, publicar);
      else await datos.crearOportunidad(o, publicar);
      await cargar();
      setAviso(t(publicar ? 'Publicada en el sonar' : 'Guardada en Revisión'));
      ir(enEdicion && publicar ? 'op-' + enEdicion.id : publicar ? 'radar' : 'revision');
      return true;
    } catch (e) {
      console.error(e);
      setAviso(t('No se pudo guardar. Intentá de nuevo.'));
      return false;
    }
  };

  const guardarSesion = async (id: string | null, s: NuevaSesion) => {
    try {
      await datos.guardarSesionOrgano(id, s);
      setSesiones(await datos.listarSesiones());
      setAviso(t(id ? 'Sesión actualizada' : 'Sesión agregada al calendario'));
      return true;
    } catch (e) {
      console.error(e);
      setAviso(t('No se pudo guardar. Intentá de nuevo.'));
      return false;
    }
  };

  const notaEnEdicion = ruta.notaEditar && ruta.notaEditar !== 'nueva'
    ? [...noticiasPendientes, ...noticias].find((x) => x.id === ruta.notaEditar)
    : undefined;

  const guardarNota = async (n: NuevaNoticia, publicar: boolean) => {
    try {
      if (notaEnEdicion) await datos.actualizarNoticia(notaEnEdicion.id, n, publicar ? 'publicada' : 'pendiente');
      else await datos.crearNoticia(n, publicar);
      await cargar();
      setAviso(t(publicar ? 'Publicada en Noticias' : 'Guardada en Revisión'));
      ir(notaEnEdicion && publicar ? 'nota-' + notaEnEdicion.id : publicar ? 'noticias' : 'revision');
      return true;
    } catch (e) {
      console.error(e);
      setAviso(t('No se pudo guardar. Intentá de nuevo.'));
      return false;
    }
  };

  // Misma foto en la lista y en la nota, sin repetir entre noticias seguidas del mismo tema.
  repartirFotos(noticias);
  const notaAbierta = ruta.notaId ? [...noticias, ...noticiasPendientes].find((n) => n.id === ruta.notaId) : undefined;
  const abierta = ruta.oportunidadId ? oportunidades.find((o) => o.id === ruta.oportunidadId) : undefined;
  const [titulo, subtitulo] = abierta
    ? [abierta.mecanismo, t(abierta.sistema)]
    : notaAbierta
      ? [t('Noticias'), notaAbierta.fuente_nombre]
      : ruta.notaEditar
        ? [t(ruta.notaEditar === 'nueva' ? 'Escribir una nota' : 'Editar noticia'), t('Revisá el texto antes de publicar')]
    : ruta.editarId
      ? [t('Editar oportunidad'), t('Revisá el texto antes de publicar')]
      : TITULOS[ruta.pantalla].map((x) => t(x));

  if (!listo) return <div className="min-h-screen bg-fondo" aria-busy="true" />;

  if (recuperando && sesion) {
    return (
      <div className="mx-auto flex min-h-screen max-w-[480px] md:max-w-[960px] flex-col gap-4 bg-fondo p-5">
        <img src={import.meta.env.BASE_URL + 'logo-marca.png'} alt="Akãhatã" className="h-10 self-start" />
        <p className="m-0 text-sm text-ink-soft">{t('Elegí tu contraseña nueva. Después entrás con tu correo y esta contraseña, sin esperar correos.')}</p>
        <NuevaContrasena
          titulo={t('Tu contraseña nueva')}
          onListo={() => {
            setRecuperando(false);
            setAviso(t('Listo, guardamos tu contraseña'));
            ir('noticias');
          }}
        />
      </div>
    );
  }

  // Quien no ingresó ve la portada con el ingreso. (#bienvenida la muestra igual, para revisarla.)
  if ((!sesion && ((!visitante && ruta.pantalla !== 'ayuda') || ruta.pantalla === 'inicio')) || window.location.hash === '#bienvenida') {
    return (
      <BienvenidaView
        modoEjemplo={modoEjemplo}
        onVerOportunidades={() => {
          setVisitante(true);
          ir('noticias');
        }}
      />
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-[480px] md:max-w-[960px] flex-col bg-fondo sm:my-6 sm:min-h-0 sm:rounded-3xl sm:border sm:border-line">
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-fondo/90 px-5 py-3.5 backdrop-blur-md sm:rounded-t-3xl">
        <img src={import.meta.env.BASE_URL + 'logo-sonar.svg'} alt="" className="size-12 flex-none rounded-full" />
        <div className="min-w-0 flex-1">
          <div className="text-[19px] font-black leading-[1.1] tracking-tight text-ink sm:text-[22px]">
            {idioma() === 'es' ? (
              <><span className="text-naranja">Akãhatã:</span> Sonar de Incidencia <span className="text-rosa">Internacional</span></>
            ) : (
              <><span className="text-naranja">Akãhatã:</span> <span className="text-rosa">International</span> Advocacy Sonar</>
            )}
          </div>
        </div>
        {revisora && (
          <button aria-label={t('Revisión')} onClick={() => ir('revision')} className="relative grid size-9 flex-none place-items-center rounded-full bg-magenta-light text-rosa">
            <CheckCheck size={18} />
            {porRevisar > 0 && (
              <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-naranja px-1 text-[10px] font-extrabold text-berenjena">
                {porRevisar > 99 ? '99+' : porRevisar}
              </span>
            )}
          </button>
        )}
        <BotonCuenta sesion={sesion} onClick={() => ir('cuenta')} />
      </header>
      {modoEjemplo && (
        <div className="bg-naranja-light px-5 py-1.5 text-[11px] font-extrabold uppercase tracking-widest text-naranja-dark">
          {t('Modo ejemplo · datos inventados')}
        </div>
      )}
      {ruta.pantalla === 'inicio' ? (
        <main className="flex-1">
          <BienvenidaView modoEjemplo={modoEjemplo} enLaApp onVerOportunidades={() => ir('radar')} onIr={ir} />
        </main>
      ) : (<>
      <div className="relative isolate mx-3 mt-3 flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-br from-magenta via-magenta-dark to-berenjena px-5 pt-5 pb-6 text-white shadow-[0_10px_30px_-12px_rgb(163_13_95/0.8)]">
        <div className="absolute -bottom-[92px] -left-[70px] -z-10 h-[120px] w-[200px] rounded-full bg-naranja" />
        <div className="absolute -top-[26px] -right-[26px] -z-10 size-24 rounded-full border-2 border-naranja" />
        {(abierta || notaAbierta) && (
          <button aria-label={t('Volver')} onClick={() => ir(abierta ? 'radar' : 'noticias')} className="grid size-9 flex-none place-items-center rounded-full bg-white text-lg font-extrabold text-magenta shadow-md">
            ←
          </button>
        )}
        <div>
          <h1 className="m-0 text-2xl font-black leading-tight">{titulo}</h1>
          <div className="text-[13px] font-semibold text-white/85">{subtitulo}</div>
        </div>
      </div>

      <main className="flex-1 px-5 pt-4 pb-6">
        {error && (
          <p className="mt-0 flex flex-wrap items-center gap-2 rounded bg-magenta-light p-3 text-sm text-rosa">
            {error}
            <button className="font-bold underline" onClick={() => cargar()}>{t('Reintentar')}</button>
          </p>
        )}
        {faltaRegistro && ruta.pantalla !== 'cuenta' && ruta.pantalla !== 'ayuda' && ruta.pantalla !== 'mias' && (
          <div className="mb-4 flex flex-col gap-2 rounded-lg border border-naranja bg-naranja-light/40 p-3.5 text-sm">
            <span>
              <b>{t('Te falta un paso para terminar tu registro.')}</b>{' '}
              {t('Elegí tu organización (o entrá sin organización) para aparecer en la red.')}
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <button className="rounded bg-magenta px-3 py-2 text-xs font-extrabold uppercase tracking-wider text-white" onClick={() => ir('cuenta')}>
                {t('Completar mi registro')}
              </button>
              <button className="text-xs font-bold text-ink-soft underline" onClick={() => ir('ayuda')}>{t('¿Cómo funciona?')}</button>
            </div>
          </div>
        )}
        {notaAbierta ? (
          <NotaView
            key={notaAbierta.id}
            n={notaAbierta}
            organizaciones={organizacionesConLaMia}
            miOrg={miOrg}
            enLaRed={enLaRed}
            usuariaId={sesion?.id ?? null}
            revisora={revisora}
            onEditar={revisora ? () => ir('editar-nota-' + notaAbierta.id) : undefined}
            onIngresar={() => ir('cuenta')}
            onAviso={setAviso}
          />
        ) : ruta.pantalla === 'ayuda' ? (
          <AyudaView onIrACuenta={() => ir('cuenta')} />
        ) : ruta.pantalla === 'noticias' ? (
          <NoticiasView noticias={noticias} comentarios={comentarios} onAbrir={(id) => ir('nota-' + id)} />
        ) : abierta ? (
          <OportunidadView
            key={abierta.id}
            o={abierta}
            organizaciones={organizaciones}
            participaciones={participaciones}
            miOrg={miOrg}
            soyResponsable={!!sesion?.responsable || revisora}
            email={sesion?.email ?? ''}
            onPedirApoyo={miOrg ? pedirApoyo : null}
            onSinOrganizacion={pedirIngreso}
            onConversar={() => ir('chat-' + abierta.id)}
            onEditar={revisora ? () => ir('editar-' + abierta.id) : undefined}
            onSumarse={(v: Visibilidad) =>
              miOrg ? ejecutar(() => datos.sumarse(abierta.id, miOrg, v), 'Te sumaste. Te avisamos antes del plazo.') : pedirIngreso()
            }
            onSalirse={() => miOrg && ejecutar(() => datos.salirse(abierta.id, miOrg), 'Saliste de esta oportunidad')}
          />
        ) : ruta.pantalla === 'radar' ? (
          <RadarView
            oportunidades={oportunidades}
            organizaciones={organizaciones}
            participaciones={participaciones}
            miOrg={miOrg}
            sesiones={sesiones}
            onAbrir={(id) => ir('op-' + id)}
            onGuardarSesion={revisora ? guardarSesion : undefined}
            onBorrarSesion={revisora ? (id) => ejecutar(() => datos.borrarSesionOrgano(id), 'Sesión borrada del calendario') : undefined}
          />
        ) : ruta.pantalla === 'cuenta' ? (<>
          {revisora && <div className="mb-4 flex items-center justify-between gap-3 rounded-lg bg-panel px-3.5 py-2.5 text-sm font-bold">
            <span>Idioma · Language</span>
            <SelectorIdioma />
          </div>}
          <CuentaView
            sesion={sesion}
            modoEjemplo={modoEjemplo}
                onCrearOrganizacion={(org: NuevaOrganizacion) =>
              ejecutar(() => datos.crearMiOrganizacion(org), 'Enviada. Akãhatã la va a revisar.')
            }
            organizaciones={organizaciones}
            onPedirUnirme={(id) => ejecutar(() => datos.pedirUnirme(id), 'Pedido enviado. Te avisamos cuando te acepten.')}
            onCancelarSolicitud={() => ejecutar(datos.cancelarSolicitud, 'Pedido cancelado')}
            onPedirIndependiente={(p: Perfil) =>
              ejecutar(() => datos.pedirEntrarComoIndependiente(p), 'Enviado. Akãhatã va a revisar tu pedido.')
            }
            onCancelarIndependiente={() => ejecutar(datos.cancelarIndependiente, 'Pedido cancelado')}
            onSalir={() => ejecutar(datos.salir, 'Saliste de la app').then(() => ir('radar'))}
            onRecargar={cargar}
            onDadaDeBaja={() => {
              setAviso(t('Borramos tu cuenta. Gracias por haber sido parte.'));
              ir('radar');
              cargar();
            }}
          />
        </>) : !sesion && (ruta.pantalla === 'red' || ruta.pantalla === 'mias' || ruta.pantalla === 'chat') ? (
          <div className="flex flex-col gap-4">
            <p className="m-0 text-sm text-ink-soft">
              {t(ruta.pantalla === 'chat'
                ? 'El chat es solo para las organizaciones y personas de la red y el equipo de Akãhatã.'
                : ruta.pantalla === 'red'
                ? 'El mapa de la red lo ven solo las organizaciones y personas que forman parte, para cuidar a quienes trabajan en contextos de riesgo.'
                : 'Entrá con tu organización para registrar su trabajo y pedir acompañamiento a Akãhatã.')}
            </p>
            <Boton onClick={() => ir('cuenta')}>{t('Entrar')}</Boton>
          </div>
        ) : (ruta.pantalla === 'revision' || ruta.pantalla === 'cargar') && !revisora ? (
          <p className="m-0 text-sm text-ink-soft">{t('Esta sección es solo para el equipo de Akãhatã.')}</p>
        ) : ruta.pantalla === 'cargar' && ruta.notaEditar ? (
          ruta.notaEditar !== 'nueva' && !notaEnEdicion ? (
            <p className="m-0 text-sm text-ink-soft">Cargando la noticia…</p>
          ) : (
            <NotaForm key={ruta.notaEditar} inicial={notaEnEdicion} onGuardar={guardarNota} onCancelar={() => ir(notaEnEdicion?.estado === 'publicada' ? 'nota-' + notaEnEdicion.id : 'revision')} />
          )
        ) : ruta.pantalla === 'cargar' ? (
          ruta.editarId && !enEdicion ? (
            <p className="m-0 text-sm text-ink-soft">Cargando la oportunidad…</p>
          ) : (
            <CargarView key={ruta.editarId ?? 'nueva'} inicial={enEdicion} onGuardar={guardarOportunidad} onCancelar={() => ir(enEdicion?.estado === 'publicada' ? 'op-' + enEdicion.id : 'revision')} />
          )
        ) : ruta.pantalla === 'chat' ? (
          <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 rounded-lg bg-panel p-1" role="tablist">
            {([['salas', t('Salas de la red')], ['privados', t('Privados') + (sinLeer ? ` (${sinLeer})` : '')]] as const).map(([id, etiqueta]) => {
              const activa = id === 'privados' ? ruta.privado !== undefined : ruta.privado === undefined;
              return (
                <button
                  key={id}
                  role="tab"
                  aria-selected={activa}
                  onClick={() => ir(id === 'privados' ? 'privados' : 'chat')}
                  className={`rounded-md py-2 text-[12px] font-extrabold uppercase tracking-wider ${activa ? 'bg-magenta text-white' : 'text-ink-soft'}`}
                >
                  {etiqueta}
                </button>
              );
            })}
          </div>
          {ruta.privado !== undefined ? (
            <PrivadosView
              privados={privados}
              usuariaId={sesion!.id}
              personaId={ruta.privado || null}
              personas={personasRed}
              organizaciones={organizacionesConLaMia}
              puedeEscribir={enLaRed}
              onAbrir={(id) => ir(id ? 'privado-' + id : 'privados')}
              onCambio={recargarPrivados}
              onAviso={setAviso}
            />
          ) : (
          <ChatView
            sala={ruta.sala ?? null}
            oportunidades={oportunidades}
            organizaciones={
              sesion?.organizacion && !organizaciones.some((o) => o.id === sesion.organizacion!.id)
                ? [...organizaciones, sesion.organizacion]
                : organizaciones
            }
            miOrg={miOrg}
            enLaRed={enLaRed}
            usuariaId={sesion!.id}
            revisora={revisora}
            onCambiarSala={(s) => ir(s ? 'chat-' + s : 'chat')}
            onAviso={setAviso}
          />
          )}
          </div>
        ) : ruta.pantalla === 'red' ? (
          <RedView
            organizaciones={organizaciones}
            participaciones={participaciones}
            oportunidades={oportunidades}
            miOrg={miOrg}
            revisora={revisora}
            onAbrir={(id) => ir('op-' + id)}
            onPedirApoyo={() => ir('mias')}
            personas={personasRed}
            usuariaId={sesion!.id}
            apareceEnRed={!!sesion?.perfil.visible_en_red}
            onEscribir={(id) => ir('privado-' + id)}
            onCompletarPerfil={() => ir('cuenta')}
          />
        ) : ruta.pantalla === 'mias' ? (
          <MiOrganizacionView
            sesion={sesion!}
            oportunidades={oportunidades}
            participaciones={participaciones}
            pedidos={pedidos.filter((p) => p.organizacion_id === sesion?.organizacion?.id)}
            onAbrir={(id) => ir('op-' + id)}
            onIrACuenta={() => ir('cuenta')}
            onAyuda={() => ir('ayuda')}
            onGuardar={(id, t) => miOrg && ejecutar(() => datos.guardarTrabajo(id, miOrg, t), 'Guardado')}
            onPedirApoyo={pedirApoyo}
            personas={personas}
            solicitudes={solicitudes.filter((x) => x.organizacion_id === sesion?.organizacion?.id)}
            onResponder={responder}
            onNombrarResponsable={nombrar}
          />
        ) : (
          <RevisionView
            pendientes={pendientes}
            orgsPendientes={orgsPendientes}
            pedidos={pedidos}
            noticiasPendientes={noticiasPendientes}
            onNuevaNota={() => ir('nueva-nota')}
            onEditarNota={(id) => ir('editar-nota-' + id)}
            onRevisarNota={(id, estado) =>
              ejecutar(() => datos.actualizarNoticia(id, {}, estado), estado === 'publicada' ? 'Publicada en Noticias' : 'Descartada')
            }
            solicitudes={solicitudes}
            onResponder={responder}
            organizaciones={organizaciones}
            oportunidades={oportunidades}
            onPedido={(id, estado) => ejecutar(() => datos.actualizarPedido(id, estado), estado === 'cerrado' ? 'Pedido cerrado' : 'Pedido en curso')}
            onCargar={() => ir('cargar')}
            onEditar={(id) => ir('editar-' + id)}
            onAprobarOrg={(id, ok) => ejecutar(() => datos.aprobarOrganizacion(id, ok), ok ? 'Organización aprobada' : 'Organización rechazada')}
            independientes={independientes}
            sinCompletar={sinCompletar}
            onRevisarIndependiente={(id, ok) =>
              ejecutar(() => datos.revisarIndependiente(id, ok), ok ? 'Persona aprobada' : 'Pedido rechazado')
            }
            onRevisar={(id, estado: EstadoRevision) =>
              ejecutar(() => datos.revisarOportunidad(id, estado), estado === 'publicada' ? 'Publicada en el sonar' : 'Descartada')
            }
          />
        )}
      </main>
      </>)}

      <nav className="sticky bottom-0 z-20 grid grid-cols-6 border-t border-line bg-fondo/90 backdrop-blur-md sm:rounded-b-3xl pb-[env(safe-area-inset-bottom)]" aria-label={t('Secciones')}>
        {nav.map(({ id, label, Icono }) => {
          const actual = abierta ? id === 'radar' : ruta.pantalla === id;
          return (
            <button
              key={id}
              onClick={() => ir(id)}
              aria-current={actual ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 border-0 bg-transparent px-0 pt-2 pb-2.5 text-[10px] leading-tight ${actual ? 'font-bold text-ink' : 'text-ink-soft'}`}
            >
              <span className={`relative grid h-7 w-12 place-items-center rounded-full transition-colors ${actual ? 'bg-magenta text-white' : ''}`}>
                <Icono size={20} />
                {id === 'chat' && sinLeer > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-4 rounded-full bg-naranja px-1 text-[10px] font-extrabold leading-4 text-berenjena">
                    {sinLeer}
                  </span>
                )}
              </span>
              {t(label)}
            </button>
          );
        })}
      </nav>

      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-24 left-1/2 -translate-x-1/2 rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-berenjena shadow-lg transition-opacity ${aviso ? 'opacity-100' : 'opacity-0'}`}
      >
        {aviso}
      </div>
    </div>
  );
}

/** Botón de la cuenta: muestra la foto de perfil si la persona subió una. */
function BotonCuenta({ sesion, onClick }: { sesion: Sesion | null; onClick: () => void }) {
  const foto = useImagen(sesion ? `perfiles/${sesion.id}.jpg` : null, sesion?.foto_en);
  return (
    <button aria-label={t('Tu cuenta')} onClick={onClick} className="grid size-9 flex-none place-items-center overflow-hidden rounded-full bg-magenta-light text-rosa">
      {foto ? <img src={foto} alt="" className="size-full object-cover" /> : <UserRound size={18} />}
    </button>
  );
}
