import { useSyncExternalStore } from 'react';
import { EN } from './traducciones';

/**
 * Idioma de la interfaz (castellano o inglés).
 * Los textos se escriben en castellano dentro de t('...'); si la persona eligió inglés,
 * se busca la traducción en traducciones.ts. Lo que no está traducido se muestra en castellano.
 * El contenido que carga la gente (noticias, oportunidades, chat) no pasa por acá.
 */
export type Idioma = 'es' | 'en';

const CLAVE = 'idioma';

function inicial(): Idioma {
  try {
    return localStorage.getItem(CLAVE) === 'en' ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

let actual: Idioma = inicial();
if (typeof document !== 'undefined') document.documentElement.lang = actual;
const oyentes = new Set<() => void>();

export const idioma = () => actual;

/** Código para fechas (toLocaleDateString). */
export const localeFechas = () => (actual === 'en' ? 'en' : 'es');

/** guardar = false: cambia solo por ahora, sin tocar la elección guardada. */
export function cambiarIdioma(i: Idioma, guardar = true) {
  if (actual === i && !guardar) return;
  actual = i;
  try {
    if (guardar) localStorage.setItem(CLAVE, i);
  } catch {
    /* sin almacenamiento: dura hasta cerrar la app */
  }
  document.documentElement.lang = i;
  oyentes.forEach((f) => f());
}

/** Hace que el componente se vuelva a dibujar cuando cambia el idioma. */
export function useIdioma(): Idioma {
  return useSyncExternalStore(
    (f) => {
      oyentes.add(f);
      return () => oyentes.delete(f);
    },
    () => actual,
  );
}

/** Textos sin traducir que aparecieron en pantalla (para revisar en desarrollo). */
export const faltan = new Set<string>();

/** Traduce un texto escrito en castellano. {n} y similares se reemplazan con vars. */
export function t(es: string, vars?: Record<string, string | number>): string {
  let s = es;
  if (actual === 'en') {
    const en = EN[es];
    if (en !== undefined) s = en;
    else if (import.meta.env.DEV) faltan.add(es);
  }
  if (vars) for (const k in vars) s = s.split('{' + k + '}').join(String(vars[k]));
  return s;
}

if (import.meta.env.DEV && typeof window !== 'undefined') (window as unknown as { faltan: Set<string> }).faltan = faltan;
