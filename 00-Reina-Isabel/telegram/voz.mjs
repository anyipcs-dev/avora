// Transcripción local de notas de voz de Telegram (OGG/Opus) con Whisper vía transformers.js.
import { OggOpusDecoder } from 'ogg-opus-decoder';

let asr;
async function modelo() {
  if (!asr) {
    const { pipeline } = await import('@huggingface/transformers');
    // Se descarga la primera vez (~250 MB) y queda en caché.
    asr = await pipeline('automatic-speech-recognition', process.env.WHISPER_MODELO || 'onnx-community/whisper-small');
  }
  return asr;
}

function a16k(canal, origen) {
  const ratio = origen / 16000;
  const out = new Float32Array(Math.floor(canal.length / ratio));
  for (let i = 0; i < out.length; i++) out[i] = canal[Math.floor(i * ratio)];
  return out;
}

export async function transcribir(bytesOgg) {
  const dec = new OggOpusDecoder();
  await dec.ready;
  const { channelData, sampleRate } = await dec.decodeFile(new Uint8Array(bytesOgg));
  dec.free();
  const audio = a16k(channelData[0], sampleRate);
  const r = await (await modelo())(audio, { language: 'spanish', task: 'transcribe', chunk_length_s: 30 });
  return (Array.isArray(r) ? r[0].text : r.text).trim();
}
