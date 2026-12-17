// Recordatorio para terminar el registro.
//
// Una vez por día busca las cuentas confirmadas que todavía no eligieron organización
// (ni pidieron sumarse a una, ni pidieron entrar como independientes) y les manda un
// correo corto con el paso que falta. Como mucho dos correos por persona (al día
// siguiente y una semana después). Usa la API de Resend con el mismo remitente que los
// correos de ingreso. Necesita el secreto RESEND_API_KEY en las funciones de Supabase.
//
// ?probar=1 → no manda nada: solo dice cuántos correos mandaría (sin mostrar direcciones).

import { createClient } from 'npm:@supabase/supabase-js@2.49.1';

const REMITENTE = 'Akãhatã <red@akahataorg.org>';
const APP = 'https://fdelio.github.io/AKAHATARED/';

function correo(numero: number) {
  const asunto = numero === 1 ? 'Te falta un paso para entrar a la red de Akãhatã' : 'Recordatorio: terminá tu registro en el Sonar de Akãhatã';
  const html = `<div style="background:#fdf6f1; padding:24px 12px; font-family:Montserrat, 'Segoe UI', Arial, sans-serif; color:#2b0a24;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px; margin:0 auto; background:#ffffff; border-radius:14px; overflow:hidden; border:1px solid #efdfe8;">
    <tr><td style="background:#a30d5f; padding:22px 24px; border-bottom:6px solid #f7941d;">
      <img src="${APP}logo-marca.png" width="40" height="40" alt="" style="vertical-align:middle; border-radius:50%; background:#ffffff;">
      <span style="vertical-align:middle; margin-left:10px; color:#ffffff; font-size:20px; font-weight:800;">Akãhatã</span>
      <div style="color:#fbe4f0; font-size:13px; font-weight:600; margin-top:6px;">Sonar de Incidencia Internacional</div>
    </td></tr>
    <tr><td style="padding:28px 24px 8px;">
      <h1 style="margin:0 0 14px; font-size:22px; font-weight:900; color:#a30d5f;">Te falta un paso</h1>
      <p style="margin:0 0 14px; font-size:15px; line-height:1.5;">Creaste tu cuenta en el <strong>Sonar de Incidencia Internacional</strong> de Akãhatã, pero todavía no elegiste tu organización. Hasta que lo hagas no aparecés en la red y la sección “Mi organización” queda vacía.</p>
      <p style="margin:0 0 8px; font-size:15px; line-height:1.5;">Entrá con tu correo y tu contraseña, abrí <strong>Cuenta</strong> y elegí una opción:</p>
      <ul style="margin:0 0 20px; padding-left:20px; font-size:15px; line-height:1.6;">
        <li><strong>Ya está en la red:</strong> pedí sumarte a tu organización.</li>
        <li><strong>Registrar una nueva:</strong> cargá los datos de tu organización.</li>
        <li><strong>Sin organización:</strong> si sos activista, académica o periodista independiente.</li>
      </ul>
      <p style="margin:0 0 28px; text-align:center;">
        <a href="${APP}#cuenta" style="display:inline-block; background:#a30d5f; color:#ffffff; padding:14px 26px; border-radius:6px; text-decoration:none; font-weight:800; font-size:14px; letter-spacing:1.5px;">TERMINAR MI REGISTRO</a>
      </p>
      <p style="margin:0 0 20px; font-size:13px; line-height:1.5; color:#6e5167;">¿Dudas? En la app está la <a href="${APP}#ayuda" style="color:#a30d5f; font-weight:700;">ayuda paso a paso</a>.</p>
    </td></tr>
    <tr><td style="padding:16px 24px 24px; border-top:1px solid #efdfe8; font-size:12px; line-height:1.5; color:#6e5167;">
      ${numero === 1 ? 'Te mandamos como mucho un recordatorio más.' : 'Es el último recordatorio que te mandamos.'} Si ya no querés estar, podés darte de baja desde Cuenta.<br><br>
      <a href="https://www.akahataorg.org" style="color:#a30d5f; font-weight:700; text-decoration:none;">akahataorg.org</a>
    </td></tr>
  </table>
</div>`;
  return { asunto, html };
}

Deno.serve(async (req: Request) => {
  const probar = new URL(req.url).searchParams.get('probar') === '1';
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const clave = Deno.env.get('RESEND_API_KEY');

  const { data, error } = await supabase.rpc('cuentas_para_recordar');
  if (error) return Response.json({ error: error.message }, { status: 500 });
  const cuentas = (data ?? []) as { id: string; email: string; numero: number }[];

  if (probar || !clave) {
    return Response.json({
      probar: true,
      falta_clave: !clave,
      mandaria: cuentas.length,
      primeros: cuentas.filter((c) => c.numero === 1).length,
      segundos: cuentas.filter((c) => c.numero === 2).length,
    });
  }

  let enviados = 0;
  const errores: string[] = [];
  for (const c of cuentas) {
    const { asunto, html } = correo(c.numero);
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${clave}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: REMITENTE, to: [c.email], subject: asunto, html }),
    });
    if (!r.ok) {
      errores.push(`${r.status} ${(await r.text()).slice(0, 200)}`);
      continue;
    }
    await supabase.from('perfiles').update({ recordatorios_registro: c.numero, ultimo_recordatorio: new Date().toISOString() }).eq('id', c.id);
    enviados++;
    // Resend permite pocas solicitudes por segundo.
    await new Promise((f) => setTimeout(f, 600));
  }
  return Response.json({ enviados, errores });
});
