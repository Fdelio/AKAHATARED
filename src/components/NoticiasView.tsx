import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { Comentario, Noticia, Organizacion, Sistema } from '../types';
import * as datos from '../lib/datos';
import { MessageCircle } from 'lucide-react';
import { AvisoSeguridad, Iniciales } from './ui';
import { localeFechas, t } from '../lib/idioma';

const TIPO: Record<Noticia['tipo'], string> = { noticia: 'Noticia', articulo: 'Artículo', nota_akahata: 'Nota de Akãhatã' };

export const fechaCorta = (iso: string) => new Date(iso).toLocaleDateString(localeFechas(), { day: 'numeric', month: 'short', year: 'numeric' });

function Etiquetas({ n }: { n: Noticia }) {
  const color =
    n.tipo === 'nota_akahata'
      ? 'bg-magenta text-white'
      : n.sistema === 'OEA'
        ? 'bg-magenta-light text-rosa'
        : n.sistema === 'Mercosur'
          ? 'bg-berenjena text-rosa ring-1 ring-inset ring-rosa/40'
          : 'bg-naranja-light text-naranja-dark';
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`rounded px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${color}`}>
        {n.tipo === 'nota_akahata' ? 'Akãhatã' : (n.sistema ? t(n.sistema) : t('Internacional'))} · {t(TIPO[n.tipo])}
      </span>
      <span className="ml-auto text-[12px] text-ink-soft">{fechaCorta(n.publicada_en)}</span>
    </div>
  );
}

/** Foto de la fuente o, si no hay (o no carga), una ilustración con los colores de Akãhatã. */
export function Portada({ n, grande = false }: { n: Noticia; grande?: boolean }) {
  const [fallo, setFallo] = useState(false);
  const alto = grande ? 'aspect-[16/9]' : 'aspect-[2/1]';
  if (n.imagen_url && !fallo) {
    return (
      <img
        src={n.imagen_url}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setFallo(true)}
        className={`${alto} w-full rounded-t-lg bg-panel object-cover`}
      />
    );
  }
  const fondo =
    n.tipo === 'nota_akahata' ? 'bg-magenta' : n.sistema === 'OEA' ? 'bg-berenjena' : n.sistema === 'Mercosur' ? 'bg-naranja' : 'bg-magenta';
  const sello = n.tipo === 'nota_akahata' ? 'Akãhatã' : n.sistema ?? 'DDHH';
  return (
    <div className={`${alto} relative isolate w-full overflow-hidden rounded-t-lg ${fondo}`} aria-hidden="true">
      <div className="absolute -bottom-10 -left-8 -z-10 size-32 rounded-full bg-naranja/90" />
      <div className="absolute -top-8 -right-6 -z-10 size-28 rounded-full border-[3px] border-rosa/70" />
      <div className="absolute right-10 bottom-4 -z-10 size-10 rounded-full bg-rosa/60" />
      <span className="absolute top-3 left-4 text-[28px] font-black tracking-tight text-white/95">{sello}</span>
    </div>
  );
}

function Conversacion({ cantidad }: { cantidad: number }) {
  return (
    <span className="ml-auto flex flex-none items-center gap-1 rounded-full bg-magenta-light px-2.5 py-1 text-[12px] font-extrabold text-rosa">
      <MessageCircle size={14} />
      {cantidad > 0 ? `${cantidad} ${cantidad === 1 ? t('comentario') : t('comentarios')}` : t('Comentá')}
    </span>
  );
}

interface ListaProps {
  noticias: Noticia[];
  comentarios: Record<string, number>;
  onAbrir: (id: string) => void;
}

/** Portada de noticias: lo último de los espacios internacionales. */
export default function NoticiasView({ noticias, comentarios, onAbrir }: ListaProps) {
  const [filtro, setFiltro] = useState<'Todas' | Sistema | 'Akãhatã'>('Todas');
  const filtros = ['Todas', 'ONU', 'OEA', 'Mercosur', 'Akãhatã'] as const;
  const lista = noticias.filter((n) =>
    filtro === 'Todas' ? true : filtro === 'Akãhatã' ? n.tipo === 'nota_akahata' : n.sistema === filtro,
  );

  return (
    <div className="flex flex-col gap-3.5">
      <p className="m-0 text-sm text-ink-soft">
        {t('Lo que pasa en la ONU, la OEA y el Mercosur, elegido por Akãhatã de distintas fuentes. Entrá a cada noticia para conversar con la red.')}
      </p>
      <div className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1">
        {filtros.map((f) => (
          <button
            key={f}
            onClick={() => setFiltro(f)}
            className={`flex-none rounded-full border-2 px-3 py-1 text-[13px] font-bold ${filtro === f ? 'border-rosa bg-magenta text-white' : 'border-line text-ink-soft'}`}
          >
            {t(f)}
          </button>
        ))}
      </div>
      {lista.length === 0 && <p className="m-0 text-sm text-ink-soft">{t('Todavía no hay noticias publicadas acá.')}</p>}
      {lista.map((n) => (
        <button
          key={n.id}
          onClick={() => onAbrir(n.id)}
          className={`flex w-full flex-col overflow-hidden rounded-lg border bg-tarjeta p-0 text-left hover:border-rosa ${n.tipo === 'nota_akahata' ? 'border-rosa' : 'border-line'}`}
        >
          <Portada n={n} />
          <div className="flex flex-col gap-2 p-3.5">
            <Etiquetas n={n} />
            <h3 className="m-0 text-base font-extrabold leading-snug text-rosa">{n.titulo}</h3>
            {n.resumen && <p className="m-0 line-clamp-3 text-sm text-ink">{n.resumen}</p>}
            {n.comentario_akahata && (
              <span className="self-start rounded bg-naranja-light px-2 py-0.5 text-[12px] font-bold text-naranja-dark">{t('Con comentario de Akãhatã')}</span>
            )}
            <div className="flex items-center gap-2 text-[12px] text-ink-soft">
              <span className="min-w-0">{n.fuente_nombre}</span>
              <Conversacion cantidad={comentarios[n.id] ?? 0} />
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}

interface NotaProps {
  n: Noticia;
  organizaciones: Organizacion[];
  miOrg: string | null;
  /** Organización aprobada o persona independiente aprobada. */
  enLaRed: boolean;
  usuariaId: string | null;
  revisora: boolean;
  onEditar?: () => void;
  onIngresar: () => void;
  onAviso: (t: string) => void;
}

/** Una noticia con su foro de discusión. */
export function NotaView({ n, organizaciones, miOrg, enLaRed, usuariaId, revisora, onEditar, onIngresar, onAviso }: NotaProps) {
  const [comentarios, setComentarios] = useState<Comentario[]>([]);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);
  const puedeLeer = enLaRed || revisora;
  const orgPorId = new Map(organizaciones.map((o) => [o.id, o]));

  const cargar = useCallback(async () => {
    if (!puedeLeer) return;
    try {
      setComentarios(await datos.listarComentarios(n.id));
    } catch (e) {
      console.error(e);
    }
  }, [n.id, puedeLeer]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    if (!enLaRed || !texto.trim()) return;
    setEnviando(true);
    try {
      await datos.comentar(n.id, miOrg, texto.trim());
      setTexto('');
      await cargar();
    } catch (err) {
      console.error(err);
      onAviso(t('No se pudo publicar el comentario.'));
    } finally {
      setEnviando(false);
    }
  };

  const borrar = async (id: string) => {
    try {
      await datos.borrarComentario(id);
      await cargar();
    } catch (err) {
      console.error(err);
      onAviso(t('No se pudo borrar.'));
    }
  };

  return (
    <div className="flex flex-col gap-3.5">
      <div className="-mx-5 -mt-4">
        <Portada n={n} grande />
      </div>
      <Etiquetas n={n} />
      {onEditar && (
        <button onClick={onEditar} className="self-start rounded border-2 border-rosa px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-rosa">
          {t('Editar (equipo Akãhatã)')}
        </button>
      )}
      <h2 className="m-0 text-[22px] font-black leading-tight text-rosa">{n.titulo}</h2>
      {n.resumen && <p className="m-0 whitespace-pre-wrap">{n.resumen}</p>}
      {n.comentario_akahata && (
        <div className="flex flex-col gap-1 rounded-lg border-2 border-naranja px-3.5 py-3">
          <b className="font-extrabold text-naranja-dark">{t('Por qué importa para la red')}</b>
          <span className="whitespace-pre-wrap">{n.comentario_akahata}</span>
        </div>
      )}
      {n.url && (
        <a href={n.url} target="_blank" rel="noreferrer" className="self-start rounded bg-magenta px-4 py-2.5 text-[13px] font-extrabold uppercase tracking-widest text-white">
          {t('Leer completo en {fuente}', { fuente: n.fuente_nombre.split(' · ')[0] })}
        </a>
      )}
      <div className="border-l-[3px] border-line pl-2.5 text-[13px] text-ink-soft">
        {t('Fuente:')} {n.fuente_nombre}. {n.recolectada_automaticamente ? t('Recolectada automáticamente y elegida por Akãhatã.') : t('Publicada por Akãhatã.')}
      </div>

      <h3 className="mt-2 mb-0 text-base font-extrabold text-rosa">{t('Foro de la red')}</h3>
      {!puedeLeer ? (
        <div className="flex flex-col gap-2 rounded-lg bg-panel p-3.5 text-sm">
          {t('El foro es para las organizaciones y personas de la red, para cuidar a quienes trabajan en contextos de riesgo.')}
          <button className="self-start font-bold text-rosa underline" onClick={onIngresar}>{t('Entrar a la red')}</button>
        </div>
      ) : (
        <>
          <AvisoSeguridad donde="red" />
          {comentarios.length === 0 && <p className="m-0 text-sm text-ink-soft">{t('Todavía nadie comentó. ¿Qué piensa tu organización?')}</p>}
          <div className="flex flex-col gap-2.5">
            {comentarios.map((c) => {
              const org = c.organizacion_id ? orgPorId.get(c.organizacion_id) : undefined;
              const firma = c.organizacion_id ? org?.nombre ?? t('Organización') : c.firma || t('Persona independiente');
              const puedeBorrar = !c.borrado && (c.autor === usuariaId || revisora);
              return (
                <div key={c.id} className="flex gap-2.5">
                  <Iniciales org={org ?? { nombre: firma }} />
                  <div className="min-w-0 flex-1 rounded-lg bg-panel px-3 py-2 text-sm">
                    <div className="flex flex-wrap items-baseline gap-x-2 text-xs">
                      <b className="text-rosa">{firma}</b>
                      <span className="text-ink-soft">{fechaCorta(c.creado_en)}</span>
                    </div>
                    <div className={`whitespace-pre-wrap break-words ${c.borrado ? 'italic text-ink-soft' : ''}`}>{c.texto}</div>
                    {puedeBorrar && (
                      <button className="mt-1 text-[11px] font-bold text-ink-soft underline" onClick={() => borrar(c.id)}>
                        {t('Borrar')}{revisora && c.autor !== usuariaId ? ` (${t('moderación')})` : ''}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {enLaRed ? (
            <form onSubmit={enviar} className="flex flex-col gap-2">
              <textarea
                rows={3}
                maxLength={4000}
                className="w-full rounded border-2 border-line px-3 py-2 text-[15px] focus:border-rosa focus:outline-none"
                placeholder={miOrg ? t('Tu comentario va firmado con el nombre de tu organización') : t('Tu comentario va firmado con tu nombre')}
                value={texto}
                onChange={(e) => setTexto(e.target.value)}
              />
              <button disabled={enviando || !texto.trim()} className="self-end rounded bg-magenta px-4 py-2.5 text-[13px] font-extrabold uppercase text-white disabled:opacity-50">
                {t('Comentar')}
              </button>
            </form>
          ) : (
            <p className="m-0 text-sm text-ink-soft">{t('Cuando Akãhatã apruebe tu ingreso a la red vas a poder comentar.')}</p>
          )}
        </>
      )}
    </div>
  );
}
