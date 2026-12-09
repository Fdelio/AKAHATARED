import {
  Accessibility, Baby, Briefcase, Droplets, Earth, Feather, Footprints, HeartPulse, Leaf, Megaphone, Rainbow, Scale, Venus,
  type LucideIcon,
} from 'lucide-react';
import type { Noticia } from '../types';
import { t } from '../lib/idioma';

/** Organismo que emite la noticia: sigla grande y nombre completo. */
interface Organismo {
  sigla: string;
  nombre: string;
}

const ORGANISMOS: { busca: RegExp; org: Organismo }[] = [
  { busca: /\bREDESCA\b/, org: { sigla: 'REDESCA', nombre: 'Relatoría Especial DESCA · CIDH' } },
  { busca: /\bCIDH\b/, org: { sigla: 'CIDH', nombre: 'Comisión Interamericana de Derechos Humanos' } },
  { busca: /Corte IDH/i, org: { sigla: 'Corte IDH', nombre: 'Corte Interamericana de Derechos Humanos' } },
  { busca: /\bIPPDH/i, org: { sigla: 'IPPDH', nombre: 'Instituto de Políticas Públicas en DDHH · Mercosur' } },
  { busca: /\bCEJIL\b/i, org: { sigla: 'CEJIL', nombre: 'Centro por la Justicia y el Derecho Internacional' } },
  { busca: /Universal Rights Group/i, org: { sigla: 'URG', nombre: 'Universal Rights Group' } },
  { busca: /Agenda Estado de Derecho/i, org: { sigla: 'AED', nombre: 'Agenda Estado de Derecho' } },
  { busca: /\bIPS\b/, org: { sigla: 'IPS', nombre: 'Inter Press Service' } },
  { busca: /\bONU\b|Naciones Unidas/i, org: { sigla: 'ONU', nombre: 'Naciones Unidas' } },
  { busca: /\bOEA\b/, org: { sigla: 'OEA', nombre: 'Organización de los Estados Americanos' } },
  { busca: /Mercosur/i, org: { sigla: 'Mercosur', nombre: 'Mercado Común del Sur' } },
];

export function organismo(n: Noticia): Organismo {
  if (n.tipo === 'nota_akahata') return { sigla: 'Akãhatã', nombre: 'Equipo de trabajo en sexualidades y géneros' };
  const fuente = n.fuente_nombre ?? '';
  const buscar = (texto: string) => ORGANISMOS.find((o) => o.busca.test(texto))?.org;
  // El título dice quién habla cuando empieza con la sigla (p. ej. "REDESCA concluye…").
  const alInicio = buscar(n.titulo.split(/\s+/).slice(0, 2).join(' '));
  if (alInicio && ['CIDH', 'REDESCA', 'Corte IDH'].includes(alInicio.sigla)) return alInicio;
  const enFuente = buscar(fuente);
  if (enFuente && !['OEA', 'ONU'].includes(enFuente.sigla)) return enFuente;
  // Fuentes generales de la OEA o la ONU: si el título nombra a la CIDH o la Corte, mostramos esa.
  const enTitulo = buscar(n.titulo);
  if (enTitulo && ['CIDH', 'REDESCA', 'Corte IDH'].includes(enTitulo.sigla)) return enTitulo;
  if (enFuente) return enFuente;
  const porSistema = n.sistema && ORGANISMOS.find((o) => o.org.sigla === n.sistema)?.org;
  return porSistema || { sigla: fuente.split('·')[0].trim() || 'DDHH', nombre: fuente };
}

/** Tema de la noticia según palabras del título: un ícono que ayuda a reconocerla. */
const TEMAS: { busca: RegExp; Icono: LucideIcon }[] = [
  { busca: /LGBT|trans\b|diversidad sexual|orientaci[oó]n sexual|identidad de g[eé]nero/i, Icono: Rainbow },
  { busca: /mujer|g[eé]nero|feminici|violencia sexual|reproductiv|aborto|esteriliza/i, Icono: Venus },
  { busca: /ni[ñn]as?\b|ni[ñn]ez|adolescen|infancia|imputabilidad/i, Icono: Baby },
  { busca: /discapacidad/i, Icono: Accessibility },
  { busca: /ind[ií]gena|afrodescend|originari|quilombola/i, Icono: Feather },
  { busca: /\bagua\b/i, Icono: Droplets },
  { busca: /clim|ambient|amazon|bosque|extractiv|miner/i, Icono: Leaf },
  { busca: /migra|refugi|desplaza|asilo|frontera/i, Icono: Footprints },
  { busca: /salud|vih|pandemia/i, Icono: HeartPulse },
  { busca: /periodis|expresi[oó]n|defensor|protesta|libertad de prensa/i, Icono: Megaphone },
  { busca: /econ[oó]mic|DESCA|empresa|banco|deuda|pobreza|trabaj/i, Icono: Briefcase },
  { busca: /caso|corte|justicia|tortura|desaparici|detenci|cautelar|soluci[oó]n amistosa|sentencia|impunidad/i, Icono: Scale },
];

function temaDe(titulo: string): LucideIcon {
  return TEMAS.find((x) => x.busca.test(titulo))?.Icono ?? Earth;
}

/** Número estable a partir del id, para que cada nota tenga su propia composición. */
function semilla(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h;
}

const M = '#a30d5f';
const N = '#f7941d';
const B = '#2e0526';
const R = '#ef9fd0';
const PALETAS = [
  { fondo: M, uno: N, dos: R },
  { fondo: '#7d084e', uno: N, dos: R },
  { fondo: B, uno: N, dos: M },
  { fondo: M, uno: B, dos: N },
];

/** Fondo artístico en SVG: ondas de sonar, círculos o curvas, con los colores de Akãhatã. */
function Fondo({ id }: { id: string }) {
  const s = semilla(id);
  const p = PALETAS[s % PALETAS.length];
  const forma = Math.floor(s / 7) % 3;
  return (
    <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 -z-10 size-full">
      <rect width="400" height="200" fill={p.fondo} />
      <g>
        {forma === 0 && (
          <>
            {/* Ondas de sonar desde un punto, como el logo de la app. */}
            <circle cx="330" cy="150" r="16" fill={p.uno} />
            {[44, 78, 112, 146, 180].map((r, i) => (
              <circle key={r} cx="330" cy="150" r={r} fill="none" stroke={i % 2 ? p.dos : p.uno} strokeWidth="5" opacity={0.85 - i * 0.14} />
            ))}
          </>
        )}
        {forma === 1 && (
          <>
            <circle cx="350" cy="190" r="110" fill={p.uno} opacity="0.95" />
            <circle cx="270" cy="20" r="56" fill="none" stroke={p.dos} strokeWidth="6" opacity="0.8" />
            <circle cx="245" cy="160" r="26" fill={p.dos} opacity="0.75" />
            <circle cx="390" cy="40" r="18" fill="none" stroke={p.uno} strokeWidth="4" />
          </>
        )}
        {forma === 2 && (
          <>
            <path d="M0 160 C 90 110, 170 210, 260 150 S 380 90, 400 120 L400 200 L0 200 Z" fill={p.uno} opacity="0.95" />
            <path d="M0 185 C 110 150, 200 230, 300 180 S 390 150, 400 160 L400 200 L0 200 Z" fill={p.dos} opacity="0.8" />
            <circle cx="340" cy="50" r="30" fill="none" stroke={p.dos} strokeWidth="5" opacity="0.8" />
          </>
        )}
      </g>
    </svg>
  );
}

/**
 * Imagen de reemplazo para las noticias sin foto: un fondo artístico propio de cada nota,
 * la sigla del organismo que la emite y, si se pide, un ícono del tema.
 */
export function PortadaIlustrada({ n, alto, conTema = true }: { n: Noticia; alto: string; conTema?: boolean }) {
  const org = organismo(n);
  const Icono = temaDe(n.titulo);
  const larga = org.sigla.length > 6;
  return (
    <div className={`${alto} relative isolate w-full overflow-hidden rounded-t-lg`} aria-hidden="true">
      <Fondo id={n.id} />
      <div className="absolute top-3.5 left-4 flex max-w-[70%] flex-col gap-1">
        <span className={`${larga ? 'text-[26px]' : 'text-[34px]'} font-black leading-none tracking-tight text-white drop-shadow`}>{t(org.sigla)}</span>
        <span className="text-[11px] font-bold uppercase leading-tight tracking-wider text-white/85 drop-shadow">{t(org.nombre)}</span>
      </div>
      {conTema && (
        <span className="absolute bottom-3 left-4 flex size-11 items-center justify-center rounded-full bg-white/15 ring-2 ring-white/60 backdrop-blur-sm">
          <Icono size={24} className="text-white" strokeWidth={2.2} />
        </span>
      )}
    </div>
  );
}
