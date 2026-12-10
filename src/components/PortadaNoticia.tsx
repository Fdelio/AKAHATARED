import { useState } from 'react';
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

/** Tema de la noticia según palabras del título: un ícono y un grupo de fotos. */
type Tema =
  | 'lgbti' | 'mujeres' | 'ninez' | 'discapacidad' | 'indigenas' | 'agua' | 'ambiente' | 'migracion'
  | 'salud' | 'expresion' | 'economia' | 'memoria' | 'justicia' | 'general';

const TEMAS: { busca: RegExp; tema: Tema; Icono: LucideIcon }[] = [
  { busca: /LGBT|trans\b|diversidad sexual|orientaci[oó]n sexual|identidad de g[eé]nero/i, tema: 'lgbti', Icono: Rainbow },
  { busca: /mujer|g[eé]nero|feminici|violencia sexual|reproductiv|aborto|esteriliza/i, tema: 'mujeres', Icono: Venus },
  { busca: /ni[ñn]as?\b|ni[ñn]ez|adolescen|infancia|imputabilidad/i, tema: 'ninez', Icono: Baby },
  { busca: /discapacidad/i, tema: 'discapacidad', Icono: Accessibility },
  { busca: /ind[ií]gena|afrodescend|originari|quilombola/i, tema: 'indigenas', Icono: Feather },
  { busca: /\bagua\b/i, tema: 'agua', Icono: Droplets },
  { busca: /clim|ambient|amazon|bosque|extractiv|miner/i, tema: 'ambiente', Icono: Leaf },
  { busca: /migra|refugi|desplaza|asilo|frontera/i, tema: 'migracion', Icono: Footprints },
  { busca: /salud|vih|pandemia/i, tema: 'salud', Icono: HeartPulse },
  { busca: /periodis|expresi[oó]n|defensor|protesta|libertad de prensa/i, tema: 'expresion', Icono: Megaphone },
  { busca: /econ[oó]mic|DESCA|empresa|banco|deuda|pobreza|trabaj/i, tema: 'economia', Icono: Briefcase },
  { busca: /desaparici|memoria|verdad|tortura|masacre|genocid/i, tema: 'memoria', Icono: Scale },
  { busca: /caso|corte|justicia|detenci|cautelar|soluci[oó]n amistosa|sentencia|impunidad/i, tema: 'justicia', Icono: Scale },
];

export function temaDe(titulo: string) {
  return TEMAS.find((x) => x.busca.test(titulo)) ?? { tema: 'general' as Tema, Icono: Earth };
}

/**
 * Fotos libres de Unsplash (licencia Unsplash: uso gratis, sin atribución obligatoria),
 * de América Latina cuando se puede y SIN carteles ni textos (pedido de Fer: coherencia),
 * servidas desde su CDN. Para sumar una: abrir la foto en unsplash.com y copiar el
 * "photo-…" de la dirección de la imagen.
 */
const FOTOS: Record<Tema, string[]> = {
  lgbti: ['1762372473479-3036448f35c5', '1637631531662-cea0fb4b1d97', '1566835770430-27dde2eb4367', '1628538060442-0e54be1d2497', '1516119555254-e3b36f4b6769', '1667846786818-573a6842452e'],
  mujeres: ['1783254118596-17e5d34eff1d', '1727817314297-a9c00f8b4f55', '1642294534944-358d5d81f024', '1783660107893-aa8554a9bc39'],
  ninez: ['1519074598089-6436475c7f8f', '1583202806174-ab03e16760d5', '1672957357534-63c32b77eab1', '1586489588191-efbd59ce6451', '1559912302-82df1ba6e641', '1641736047654-48c2546fcf19', '1599234034603-7d3b1849ce93'],
  discapacidad: ['1570793005299-c091be91bbad', '1565615833231-e8c91a38a012', '1559059321-9ffbe351e08a'],
  indigenas: ['1759366033145-572be989e3a1', '1760726356114-92dfc3fbb8fb', '1760726417903-3abeefe2a088', '1599234032928-51b690214c8f'],
  agua: ['1542013936693-884638332954', '1538300342682-cf57afb97285'],
  ambiente: ['1769794254118-5094c4d1a773', '1769794305664-cfb57957246f', '1593069567131-53a0614dde1d', '1591081658714-f576fb7ea3ed'],
  migracion: ['1732633270597-a5e128aed94c', '1559733711-1b689ab44236', '1638716449908-071aab1304dd', '1605000797499-95a51c5269ae'],
  salud: ['1765896387387-0538bc9f997e', '1624727828489-a1e03b79bba8'],
  expresion: ['1485579149621-3123dd979885', '1757465184729-3422ef2b812c', '1521424159246-e4a66f267e4b'],
  economia: ['1717108905116-81d074addec3', '1783513113196-626ac50b7560', '1777846880906-7fed39eef24f'],
  memoria: ['1476900164809-ff19b8ae5968', '1516874195056-d83a2cac03a4', '1633368516160-feaa83f981dd', '1667619354433-d29c7abd8814', '1555883451-aeb2991f0a9e'],
  justicia: ['1603644448048-28a7e5122f0a', '1483600516620-7254872369ae', '1780445333332-3abb7dde9ad1'],
  general: ['1662321791202-f7b0a54f9121', '1763811939454-e7e6ec3394ee', '1775492783108-5714035b298b', '1775492783040-9ebacb1f7861'],
};

/** Foto ya repartida para cada noticia (ver repartirFotos). */
const asignadas = new Map<string, string>();

/**
 * Reparte las fotos en orden de publicación: dentro de cada tema van rotando,
 * así dos noticias seguidas del mismo tema no repiten foto. Las más viejas
 * conservan la suya cuando llegan noticias nuevas.
 */
export function repartirFotos(noticias: Noticia[]) {
  const vistas: Partial<Record<Tema, number>> = {};
  [...noticias]
    .sort((a, b) => a.publicada_en.localeCompare(b.publicada_en) || a.id.localeCompare(b.id))
    .forEach((n) => {
      const { tema } = temaDe(n.titulo);
      const i = vistas[tema] ?? 0;
      vistas[tema] = i + 1;
      asignadas.set(n.id, FOTOS[tema][i % FOTOS[tema].length]);
    });
}

export function fotoDe(n: Noticia, tema: Tema) {
  const lista = FOTOS[tema];
  const id = asignadas.get(n.id) ?? lista[semilla(n.id) % lista.length];
  const ruta = id.includes('/') ? id : `photo-${id}`;
  return `https://images.unsplash.com/${ruta}?w=800&h=400&fit=crop&crop=faces,edges&auto=format&q=70`;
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

/** Sigla del organismo sobre la imagen. */
function Sello({ org, sobreFoto }: { org: Organismo; sobreFoto: boolean }) {
  const larga = org.sigla.length > 6;
  if (sobreFoto) {
    return (
      <span className="absolute top-3 left-3 rounded bg-berenjena/85 px-2 py-1 text-[13px] font-black tracking-wide text-white backdrop-blur-sm">
        {t(org.sigla)}
      </span>
    );
  }
  return (
    <div className="absolute top-3.5 left-4 flex max-w-[70%] flex-col gap-1">
      <span className={`${larga ? 'text-[26px]' : 'text-[34px]'} font-black leading-none tracking-tight text-white drop-shadow`}>{t(org.sigla)}</span>
      <span className="text-[11px] font-bold uppercase leading-tight tracking-wider text-white/85 drop-shadow">{t(org.nombre)}</span>
    </div>
  );
}

/**
 * Imagen de reemplazo para las noticias sin foto: una foto libre relacionada con el tema
 * (según el título) con la sigla del organismo. Si la foto no carga, queda el dibujo
 * con los colores de Akãhatã.
 */
export function PortadaIlustrada({ n, alto }: { n: Noticia; alto: string }) {
  const [fallo, setFallo] = useState(false);
  const org = organismo(n);
  const { tema, Icono } = temaDe(n.titulo);
  return (
    <div className={`${alto} relative isolate w-full overflow-hidden rounded-t-lg bg-panel`} aria-hidden="true">
      {fallo ? (
        <>
          <Fondo id={n.id} />
          <span className="absolute bottom-3 left-4 flex size-11 items-center justify-center rounded-full bg-white/15 ring-2 ring-white/60 backdrop-blur-sm">
            <Icono size={24} className="text-white" strokeWidth={2.2} />
          </span>
        </>
      ) : (
        <img
          src={fotoDe(n, tema)}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFallo(true)}
          className="absolute inset-0 -z-10 size-full object-cover"
        />
      )}
      <Sello org={org} sobreFoto={!fallo} />
    </div>
  );
}

/** Búsqueda en Unsplash sugerida según el tema del título (para el formulario de edición). */
const BUSQUEDA: Record<Tema, string> = {
  lgbti: 'bandera arcoiris', mujeres: 'mujeres latinoamerica', ninez: 'niños latinoamerica', discapacidad: 'silla de ruedas',
  indigenas: 'pueblos indigenas', agua: 'agua', ambiente: 'amazonia', migracion: 'migrantes', salud: 'salud latinoamerica',
  expresion: 'periodismo', economia: 'mercado latinoamerica', memoria: 'velas memoria', justicia: 'tribunal', general: 'america latina',
};

export function busquedaUnsplash(titulo: string) {
  return `https://unsplash.com/es/s/fotos/${encodeURIComponent(BUSQUEDA[temaDe(titulo).tema])}`;
}

/**
 * Si pegan el enlace de la PÁGINA de una foto de Unsplash (unsplash.com/es/fotos/…-ID),
 * lo pasamos al enlace que muestra la imagen. Cualquier otro enlace queda igual.
 */
export function enlaceDeImagen(url: string) {
  const m = url.trim().match(/^https?:\/\/(?:www\.)?unsplash\.com\/(?:[a-z-]+\/)?(?:photos|fotos)\/(?:[^/?#]*-)?([A-Za-z0-9_-]{11})(?:[/?#].*)?$/);
  return m ? `https://unsplash.com/photos/${m[1]}/download?w=1200` : url;
}
