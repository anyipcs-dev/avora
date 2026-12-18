#!/usr/bin/env node
// Bot de Telegram de Reina Isabel: reporta avances y recibe órdenes por texto o audio.
import { Bot } from 'grammy';
import { leerBacklog, actualizarSala, avisarTelegram } from '../orquestador/comun.mjs';
import { ejecutarSiguiente, aplicarSDD, desbloquear } from '../orquestador/index.mjs';
import { scrumConCafe } from '../orquestador/daily.mjs';
import { preguntarMemoria } from '../../00-Obsidian/chat/responder.mjs';
import { transcribir } from './voz.mjs';

const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, DAILY_HORA = '08:30' } = process.env;
if (!TELEGRAM_BOT_TOKEN) { console.error('Falta TELEGRAM_BOT_TOKEN en .env (créalo con @BotFather).'); process.exit(1); }
const bot = new Bot(TELEGRAM_BOT_TOKEN);

let pausado = true;     // arranca en pausa: tú decides cuándo empieza con /seguir
let trabajando = false;

// Solo el dueño puede dar órdenes.
bot.use(async (ctx, next) => {
  if (ctx.message?.text === '/start') return next();
  if (!TELEGRAM_CHAT_ID || String(ctx.chat?.id) !== String(TELEGRAM_CHAT_ID)) return;
  return next();
});

const ICONO = { hecha: '✅', en_progreso: '🔨', pendiente: '⏳', bloqueada: '🚨' };
const resumenBacklog = () => leerBacklog().tareas.map((t) => `${ICONO[t.estado] ?? '•'} ${t.id} ${t.agente}: ${t.titulo}`).join('\n');

bot.command('start', (ctx) => ctx.reply(
  `👑 Hola, soy Reina Isabel.\nTu chat id es: ${ctx.chat.id}\nPonlo en .env como TELEGRAM_CHAT_ID y reinicia el bot.\n\nComandos: /estado /backlog /daily /seguir /pausa /tarea <pedido> /memoria <pregunta>\nTambién puedes mandarme audios.`));
bot.command('estado', (ctx) => {
  const b = leerBacklog(); const h = b.tareas.filter((t) => t.estado === 'hecha').length;
  const act = b.tareas.find((t) => t.estado === 'en_progreso');
  return ctx.reply(`Sprint ${b.sprint}: ${h}/${b.tareas.length} tareas hechas.\n${act ? `Ahora: ${act.agente} con ${act.id} ${act.titulo}` : 'Nadie trabajando ahora.'}\n${pausado ? '⏸ En pausa (usa /seguir).' : '▶️ En marcha.'}`);
});
bot.command('backlog', (ctx) => ctx.reply(resumenBacklog()));
bot.command('daily', async (ctx) => { await ctx.reply('☕ Llamando al equipo a la cafetera…'); await scrumConCafe(); });
bot.command('pausa', (ctx) => { pausado = true; return ctx.reply('⏸ Pausado. Termino la tarea actual y me detengo.'); });
bot.command('seguir', async (ctx) => {
  const id = ctx.match?.trim();
  if (id && !desbloquear(id)) return ctx.reply(`No encontré la tarea bloqueada ${id}.`);
  pausado = false; ctx.reply(id ? `🔓 ${id} desbloqueada. Seguimos.` : '▶️ Seguimos.'); ciclo();
});
bot.command('memoria', async (ctx) => {
  const r = await preguntarMemoria(ctx.match || '¿Qué sabemos hasta ahora?');
  return ctx.reply(r.respuesta.slice(0, 3900));
});
bot.command('tarea', async (ctx) => recibirPedido(ctx, ctx.match));

async function recibirPedido(ctx, texto) {
  if (!texto?.trim()) return ctx.reply('Cuéntame qué necesitas.');
  await ctx.reply('🧭 Aplicando SDD a tu pedido…');
  try {
    const r = await aplicarSDD(texto);
    await ctx.reply(`📋 ${r.resumen}\n\nNuevas tareas:\n${r.tareas.map((t) => `• ${t.agente}: ${t.titulo}`).join('\n')}${r.dudas?.length ? `\n\n❓ Dudas para ti:\n${r.dudas.map((d) => '• ' + d).join('\n')}` : ''}\n\nUsa /seguir para que el equipo empiece.`);
  } catch (e) { await ctx.reply('⚠️ No pude procesar el pedido: ' + e.message); }
}

bot.on('message:voice', async (ctx) => {
  await ctx.reply('🎧 Escuchando tu audio…');
  try {
    const f = await ctx.getFile();
    const url = `https://api.telegram.org/file/bot${TELEGRAM_BOT_TOKEN}/${f.file_path}`;
    const texto = await transcribir(Buffer.from(await (await fetch(url)).arrayBuffer()));
    await ctx.reply(`📝 Entendí: "${texto}"`);
    await recibirPedido(ctx, texto);
  } catch (e) { await ctx.reply('⚠️ No pude transcribir el audio: ' + e.message); }
});
bot.on('message:text', (ctx) => recibirPedido(ctx, ctx.message.text));

async function ciclo() {
  if (trabajando) return;
  trabajando = true;
  try {
    while (!pausado) {
      const r = await ejecutarSiguiente();
      if (r.fin) { await avisarTelegram('🎉 Backlog terminado. ¿Qué hacemos ahora?'); pausado = true; }
      if (r.bloqueada) pausado = true;
    }
  } catch (e) { await avisarTelegram('⚠️ Error del orquestador: ' + e.message); pausado = true; }
  finally { trabajando = false; actualizarSala({ activo: null }); }
}

// Scrum con café diario a la hora configurada.
let ultimoDaily = '';
setInterval(() => {
  const ahora = new Date(); const hhmm = ahora.toTimeString().slice(0, 5); const dia = ahora.toDateString();
  if (hhmm === DAILY_HORA && ultimoDaily !== dia) { ultimoDaily = dia; scrumConCafe().catch(console.error); }
}, 30_000);

bot.catch((e) => console.error('Error del bot', e.error));
bot.start({ onStart: () => { console.log('👑 Reina Isabel conectada a Telegram'); avisarTelegram('👑 Reina Isabel en línea. Estoy en pausa: escribe /backlog para ver el plan y /seguir para empezar.'); } });
