#!/usr/bin/env node
/**
 * patch-android.js — roda na GitHub Action DEPOIS de `npx cap add android`.
 * Garante que o AndroidManifest.xml gerado tenha todas as permissões de
 * localização em segundo plano e que o strings.xml tenha o nome do canal
 * da notificação persistente do rastreio.
 *
 * Uso: node scripts/patch-android.js
 * (roda a partir da raiz do projeto)
 */
const fs = require('fs');
const path = require('path');

const MANIFEST = path.join('android', 'app', 'src', 'main', 'AndroidManifest.xml');
const STRINGS = path.join('android', 'app', 'src', 'main', 'res', 'values', 'strings.xml');

const PERMISSIONS = [
  'android.permission.ACCESS_FINE_LOCATION',
  'android.permission.ACCESS_COARSE_LOCATION',
  'android.permission.ACCESS_BACKGROUND_LOCATION',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.FOREGROUND_SERVICE',
  'android.permission.FOREGROUND_SERVICE_LOCATION',
  'android.permission.WAKE_LOCK',
];

function fail(msg) {
  console.error('patch-android: ' + msg);
  process.exit(1);
}

if (!fs.existsSync(MANIFEST)) fail('AndroidManifest.xml não encontrado em ' + MANIFEST + '. Rode `npx cap add android` antes.');

let xml = fs.readFileSync(MANIFEST, 'utf8');
let added = [];
for (const perm of PERMISSIONS) {
  const tag = `<uses-permission android:name="${perm}" />`;
  if (!xml.includes(perm)) {
    xml = xml.replace(/(<manifest[^>]*>)/, `$1\n    ${tag}`);
    added.push(perm);
  }
}
// O serviço em primeiro plano do plugin de background-geolocation é
// declarado no manifest da própria biblioteca e entra via merge;
// aqui só garantimos as permissões.
fs.writeFileSync(MANIFEST, xml);
console.log('patch-android: AndroidManifest.xml OK. Permissões adicionadas: ' + (added.length ? added.join(', ') : 'nenhuma (já existiam)'));

// Nome do canal da notificação persistente ("Pedal em andamento")
if (fs.existsSync(STRINGS)) {
  let s = fs.readFileSync(STRINGS, 'utf8');
  if (!s.includes('capacitor_background_geolocation_notification_channel_name')) {
    s = s.replace('</resources>', '    <string name="capacitor_background_geolocation_notification_channel_name">Pedal em andamento</string>\n</resources>');
    fs.writeFileSync(STRINGS, s);
    console.log('patch-android: strings.xml OK (canal de notificação adicionado).');
  } else {
    console.log('patch-android: strings.xml OK (canal já existia).');
  }
} else {
  console.log('patch-android: strings.xml não encontrado, pulando (não é obrigatório).');
}
console.log('patch-android: pronto.');
