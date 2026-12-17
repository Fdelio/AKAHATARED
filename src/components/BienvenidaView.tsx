import { SelloAkahata } from './ui';
import { t } from '../lib/idioma';
import { CalendarDays, ChevronDown, MessagesSquare, Network, Newspaper, PenLine } from 'lucide-react';
import { Ingreso } from './CuentaView';

interface Props {
  modoEjemplo: boolean;
  onVerOportunidades: () => void;
  /** Se muestra dentro de la app, para quien ya entró: sin el ingreso. */
  enLaApp?: boolean;
  onIr?: (pantalla: 'noticias' | 'radar') => void;
}

const QUE_HAY = [
  {
    Icono: Newspaper,
    titulo: 'Noticias',
    texto: 'Lo que pasa en la ONU, la OEA y el Mercosur, de distintas fuentes y elegido por Akãhatã, con un foro para conversar cada noticia.',
  },
  {
    Icono: CalendarDays,
    titulo: 'Oportunidades de participar',
    texto: 'Convocatorias abiertas de la ONU, la OEA y el Mercosur explicadas en lenguaje simple, y el calendario de sesiones del Consejo de Derechos Humanos, el EPU, la CSW y la Asamblea General de la OEA.',
  },
  {
    Icono: Network,
    titulo: 'La red',
    texto: 'Organizaciones de América Latina, en qué están trabajando y qué informes y contribuciones enviaron. Cada organización decide qué muestra.',
    masInfo: true,
  },
  {
    Icono: PenLine,
    titulo: 'Acompañamiento de Akãhatã',
    texto: 'Acompañamiento para redactar informes sombra, contribuciones y reportes.',
  },
  {
    Icono: MessagesSquare,
    titulo: 'Chat de la red',
    texto: 'Para coordinar informes conjuntos y acciones con otras organizaciones.',
  },
];

const PARA_QUIEN = [
  'Es para quienes trabajan, o quieren trabajar, por los derechos humanos en América Latina: organizaciones de la sociedad civil, movimientos sociales, sindicales y comunitarios, redes y plataformas, colectivos, activistas, profesionales del derecho, personas del mundo académico y científico.',
  'No hace falta tener experiencia en incidencia internacional ni pertenecer a una organización. Este espacio también está pensado para quienes quieren aprender cómo funcionan estos mecanismos y comenzar a involucrarse activamente en los espacios de promoción y defensa de los derechos humanos.',
  'Su propósito es que nadie llegue en soledad a los espacios internacionales donde se debaten, construyen y defienden los derechos humanos: que puedas informarte, preparar tus informes y contribuciones, y encontrar con quién articular.',
];

const EJEMPLOS_RED = [
  'Si tu comunidad defiende su territorio y querés llevar el caso a la CIDH, ya sea con un pedido de audiencia o presentando información, encontrá a quienes ya lo hicieron o están preparando un pedido similar.',
  'Si tu sindicato o colectivo de trabajadorxs enfrenta precarización, conocé quién más está llevando estos temas a instancias como la OIT o al Comité de Derechos Económicos, Sociales y Culturales de ONU, sumá fuerzas para luchar de manera conjunta.',
  'Si investigás o producís datos sobre una situación en tu país y querés que lleguen a mecanismos internacionales, sumate a quienes preparan informes y contribuciones, y aportá a la defensa y exigencia de derechos.',
  'Si es la primera vez que te acercás a estos espacios, encontrá a alguien que ya los transitó y quiera acompañarte.',
];

const PASOS = [
  'Creá tu cuenta con tu correo y una contraseña (la primera vez confirmás el correo).',
  'Registrá tu organización, sumate a la tuya si ya está en la red, o pedí entrar como persona independiente.',
  'El equipo de Akãhatã la aprueba y ya podés participar.',
];

/** Portada para quien todavía no ingresó: qué es la app y cómo entrar. */
export default function BienvenidaView({ modoEjemplo, onVerOportunidades, enLaApp = false, onIr }: Props) {
  return (
    <div
      className={
        enLaApp
          ? 'flex flex-col'
          : 'mx-auto flex min-h-screen max-w-[480px] md:max-w-[960px] flex-col bg-fondo sm:my-6 sm:min-h-0 sm:overflow-hidden sm:rounded-3xl sm:border sm:border-line'
      }
    >
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-magenta via-magenta-dark to-berenjena px-6 pt-8 pb-12 text-white">
        <div className="absolute -bottom-[120px] -left-[90px] -z-10 h-[160px] w-[240px] rounded-full bg-naranja" />
        <div className="absolute -top-[40px] -right-[40px] -z-10 size-36 rounded-full border-2 border-naranja" />
        <div className="flex items-center gap-2.5">
          <img src={import.meta.env.BASE_URL + 'logo-marca.png'} alt="" className="size-14 rounded-full bg-white p-0.5" />
          <b className="text-[26px] font-black tracking-tight">Akãhatã</b>
        </div>
        <div className="mt-6 mb-3 flex items-center gap-3">
          <img src={import.meta.env.BASE_URL + 'logo-sonar.svg'} alt="" className="size-16 flex-none rounded-2xl shadow-lg" />
          <h1 className="m-0 text-[30px] font-black leading-[1.05]">{t('Sonar de Incidencia Internacional')}</h1>
        </div>
        <p className="m-0 text-[15px] font-semibold leading-snug text-white/85">
          {t('Una plataforma abierta de Akãhatã para seguir lo que pasa en los espacios multilaterales de derechos humanos, como la ONU, la OEA y el Mercosur, y para encontrar cómo participar en ellos.')}
        </p>
        {enLaApp ? (
          <div className="mt-6 flex flex-wrap gap-2.5">
            <button onClick={() => onIr?.('noticias')} className="rounded bg-white px-5 py-3 text-[13px] font-extrabold uppercase tracking-widest text-magenta">
              {t('Noticias')}
            </button>
            <button onClick={() => onIr?.('radar')} className="rounded border-2 border-white px-4 py-2.5 text-[13px] font-extrabold uppercase tracking-widest text-white">
              {t('Oportunidades')}
            </button>
          </div>
        ) : (
        <div className="mt-6 flex flex-wrap gap-2.5">
          <button
            onClick={() => document.getElementById('entrar')?.scrollIntoView({ behavior: 'smooth' })}
            className="rounded bg-white px-5 py-3 text-[13px] font-extrabold uppercase tracking-widest text-magenta"
          >
            {t('Entrar')}
          </button>
          <button
            onClick={onVerOportunidades}
            className="rounded border-2 border-white px-4 py-2.5 text-[13px] font-extrabold uppercase tracking-widest text-white"
          >
            {t('Ver noticias y oportunidades')}
          </button>
        </div>
        )}
      </section>

      <main className="flex flex-col gap-6 px-6 pt-6 pb-8">
        <section className="flex flex-col gap-2">
          <h2 className="m-0 text-[13px] font-extrabold uppercase tracking-wider text-naranja-dark">{t('¿A quiénes está dirigido?')}</h2>
          {PARA_QUIEN.map((p) => (
            <p key={p} className="m-0 text-sm leading-relaxed">{t(p)}</p>
          ))}
        </section>

        <div className="rounded-lg border-2 border-naranja px-4 py-3 text-sm">
          <b className="text-naranja-dark">{t('Tu agenda también cabe en otros espacios.')}</b>{' '}
          {t('Ambiente, desarrollo, economía o migración se discuten en estos mecanismos. Una mirada feminista y de diversidad cambia esos debates.')}
        </div>

        <section className="flex flex-col gap-4">
          <h2 className="m-0 text-[13px] font-extrabold uppercase tracking-wider text-naranja-dark">{t('Qué encontrás')}</h2>
          {QUE_HAY.map(({ Icono, titulo, texto, masInfo }) => (
            <div key={titulo} className="flex gap-3">
              <div className="grid size-10 flex-none place-items-center rounded-full bg-magenta-light text-rosa">
                <Icono size={20} />
              </div>
              <div>
                <b className="block text-rosa">{t(titulo)}</b>
                <span className="text-sm text-ink-soft">{t(texto)}</span>
                {masInfo && (
                  <button
                    onClick={() => document.getElementById('la-red')?.scrollIntoView({ behavior: 'smooth' })}
                    className="mt-1 block text-sm font-bold text-rosa underline"
                  >
                    {t('¿Cómo funciona la Red?')}
                  </button>
                )}
              </div>
            </div>
          ))}
        </section>

        <section id="la-red" className="flex scroll-mt-4 flex-col gap-2 rounded-lg bg-panel p-4">
          <h2 className="m-0 text-lg font-black text-rosa">{t('¿Cómo funciona la Red?')}</h2>
          <p className="m-0 text-sm font-semibold leading-relaxed">
            {t('¿Tu organización trabaja un tema y no sabés con quién aliarte? ¿Alguien más está en lo mismo en otro país? ¿Querés sumarte a un informe conjunto en vez de empezar de cero? En la Red lo averiguarás.')}
          </p>
          <p className="m-0 text-sm leading-relaxed">
            {t('La Red es el espacio del Sonar para encontrarte con otras organizaciones y activistas que trabajan en los mismos temas y espacios que vos, y hacer trabajo conjunto.')}
          </p>
          <details className="group">
            <summary className="flex cursor-pointer list-none items-center gap-1 text-sm font-bold text-rosa">
              {t('En la Red, tu lucha encuentra eco. Ver ejemplos')}
              <ChevronDown size={16} className="transition-transform group-open:rotate-180" />
            </summary>
            <ul className="m-0 mt-2 flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed marker:text-naranja">
              {EJEMPLOS_RED.map((e) => <li key={e}>{t(e)}</li>)}
            </ul>
          </details>
        </section>

        {!enLaApp && (<>
        <section className="flex flex-col gap-2">
          <h2 className="m-0 text-[13px] font-extrabold uppercase tracking-wider text-naranja-dark">{t('Cómo entrar')}</h2>
          <ol className="m-0 flex list-decimal flex-col gap-1.5 pl-5 text-sm marker:font-extrabold marker:text-naranja">
            {PASOS.map((p) => <li key={p}>{t(p)}</li>)}
          </ol>
        </section>

        <section id="entrar" className="flex flex-col gap-3 rounded-lg bg-panel p-4">
          <h2 className="m-0 text-lg font-black text-rosa">{t('Entrar')}</h2>
          <Ingreso modoEjemplo={modoEjemplo} />
        </section>

        <button className="self-center text-sm font-bold text-rosa underline" onClick={onVerOportunidades}>
          {t('Ver noticias y oportunidades sin registrarme')}
        </button>
        </>)}

        <SelloAkahata />
        <p className="m-0 -mt-2 text-center text-xs text-ink-soft">
          {t('Pedimos pocos datos y cada organización elige qué es público.')}
        </p>
      </main>
    </div>
  );
}

