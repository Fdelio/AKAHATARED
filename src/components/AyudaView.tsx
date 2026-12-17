import { Boton } from './ui';
import { t } from '../lib/idioma';

/** Preguntas frecuentes: cómo terminar el registro y cómo usar la app. Corto y práctico. */
const PREGUNTAS: { p: string; r: string[] }[] = [
  {
    p: '¿Cómo me registro?',
    r: [
      '1. En la portada (o en Cuenta, el círculo de arriba a la derecha) tocá “Crear cuenta” y escribí tu correo y una contraseña.',
      '2. Te llega un correo para confirmar tu dirección. Abrilo y tocá el enlace (si no aparece, mirá en spam).',
      '3. Volvé a entrar y elegí una de las tres opciones: tu organización “Ya está en la red”, “Registrar una nueva” o “Sin organización”.',
      '4. Esperá la aprobación: a una organización nueva o a una persona independiente las aprueba Akãhatã; si pediste sumarte a una organización que ya está, te acepta una responsable de esa organización.',
    ],
  },
  {
    p: 'Creé mi cuenta pero no aparezco en la red y “Mi organización” está vacía',
    r: [
      'Te falta el paso 3: elegir tu organización (o entrar sin organización). Hasta que no lo hacés, la cuenta queda a medias y nadie te ve.',
      'Entrá a Cuenta y completalo. Si ya lo hiciste, estás esperando la aprobación.',
    ],
  },
  {
    p: 'No me llegó el correo para confirmar',
    r: [
      'Mirá en spam o en promociones. Llega de red@akahataorg.org.',
      'Si pasaron varios minutos, en Cuenta tocá “¿Olvidaste tu contraseña?” y escribí tu correo: te llega un enlace nuevo.',
    ],
  },
  {
    p: 'Olvidé mi contraseña',
    r: ['En Cuenta tocá “¿Olvidaste tu contraseña?”, escribí tu correo y abrí el enlace que te llega para elegir una nueva.'],
  },
  {
    p: '¿Quién ve mis datos?',
    r: [
      'Tu correo no se muestra a nadie en la app. Tu nombre, cargo y foto son opcionales y solo los ven las organizaciones y personas aprobadas, si elegís aparecer en la red.',
      'Cada organización elige si lo que hace se muestra como “Público” o solo dentro de la red.',
    ],
  },
  {
    p: '¿Cómo encuentro oportunidades para participar?',
    r: [
      'En Oportunidades están las convocatorias de la ONU, la OEA y el Mercosur, con su plazo. Tocá una para ver cómo participar y el enlace a la convocatoria oficial.',
      'Con “Me sumo” le avisás a la red que tu organización trabaja en esa oportunidad. Con “Agregar a mi calendario” guardás el plazo.',
    ],
  },
  {
    p: '¿Qué hago en “Mi organización”?',
    r: [
      'Ves las oportunidades a las que se sumaron, anotan qué documento preparan y si ya lo enviaron.',
      'Desde ahí también pueden pedir acompañamiento de Akãhatã para redactar, y las responsables aceptan a quienes piden sumarse.',
    ],
  },
  {
    p: '¿Para qué sirven la Red y el Chat?',
    r: [
      'En la Red ves qué organizaciones y personas forman parte y en qué trabajan. En el Chat hay salas para coordinar y mensajes privados.',
      'Se abren cuando Akãhatã aprueba tu organización o tu ingreso como persona independiente.',
    ],
  },
  {
    p: '¿Cómo me doy de baja?',
    r: ['En Cuenta, al final, está “Darme de baja”. Se borra tu cuenta de verdad.'],
  },
];

export default function AyudaView({ onIrACuenta }: { onIrACuenta: () => void }) {
  return (
    <div className="flex flex-col gap-3">
      {PREGUNTAS.map(({ p, r }, i) => (
        <details key={p} open={i === 0} className="group rounded-lg border border-line bg-tarjeta p-3.5">
          <summary className="cursor-pointer list-none font-extrabold text-rosa">
            <span className="mr-1.5 inline-block text-naranja transition-transform group-open:rotate-90">›</span>
            {t(p)}
          </summary>
          <div className="mt-2 flex flex-col gap-1.5 text-sm text-ink">
            {r.map((x) => <p key={x} className="m-0">{t(x)}</p>)}
          </div>
        </details>
      ))}
      <p className="m-0 mt-2 text-sm text-ink-soft">
        {t('¿Te quedó alguna duda? Escribile al equipo de Akãhatã a ktrujillo@akahataorg.org.')}
      </p>
      <Boton variante="borde" onClick={onIrACuenta}>{t('Ir a mi cuenta')}</Boton>
    </div>
  );
}
