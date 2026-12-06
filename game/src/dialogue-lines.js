// dialogue-lines.js — every word the botanist says, and every objective the
// player reads. Written as one botanist talking to herself while she works,
// in plain Indonesian, one fact per line. No line is generated filler: each
// one answers a real state of the puzzle, including the wrong order.

import { KEEPER_NAME, ORCHID_NAME } from './game-config.js';

export const SPEAKER_KEEPER = KEEPER_NAME;

export const DIALOGUE = {
  intro: 'Dia cuma mekar sekali setahun. Kalau malam ini gagal, kita tunggu setahun lagi.',
  examineOrchid:
    'Kelopaknya mulai menutup, tanahnya kering. Dia satu-satunya Anggrek Bulan yang tersisa di kota ini — yang lain mati saat kemarau panjang. Dia butuh pupuk dan air, lalu embun pagi dari atap yang dibuka.',
  orchidNeedFertilizer:
    'Pupuknya dulu. Rak benih masih menyimpan satu botol pupuk cair.',
  orchidHaveFertilizer:
    'Pupuknya ada di tanganmu. Berikan ke tanah di potnya.',
  orchidNeedWater:
    'Pupuk sudah diberikan. Sekarang siram dengan kaleng yang terisi.',
  canEmpty:
    'Pupuk sudah diberikan, tapi kalengmu kosong. Isi dulu di tangki air hujan.',
  orchidRoofReady:
    'Pupuk sudah, air sudah. Buka atap kacanya, biar embun dan cahaya bulan masuk.',
  takeFertilizer:
    'Botol pupuk cair terakhir di rak. Dulu rumah kaca ini penuh anggrek; sekarang tinggal dia. Untung Laras selalu menyimpan satu.',
  rackEmpty:
    'Rak itu kosong sekarang. Cuma ada debu, satu label yang terlepas, dan kartu benih anggrek yang sudah tidak pernah tumbuh lagi.',
  fillCan:
    'Kaleng penuh. Air hujan yang ditampung dari atap rumah kaca ini — dingin dan jernih, tepat seperti yang dia suka.',
  canAlreadyFull:
    'Kaleng sudah penuh. Jangan ditumpahkan di lantai.',
  applyFertilizer:
    'Pupuk meresap ke tanah. Daunnya terangkat sedikit, seperti dia menghela napas lega.',
  fertilizerAlreadyApplied:
    'Pupuknya sudah diberikan. Jangan berlebihan, nanti akarnya terbakar.',
  waterOrchid:
    'Air meresap ke tanah kering. Daunnya langsung terangkat — dia masih mau hidup.',
  waterAlreadyGiven:
    'Tanahnya sudah lembap. Sekarang buka atapnya.',
  noFertilizerYet:
    'Kamu belum punya pupuk. Cek rak benih.',
  canEmptyWater:
    'Kalengnya kosong. Aku butuh air hujan — isi dulu di tangki.',
  waterBeforeFertilizer:
    'Airnya ada, tapi pupuk belum diberikan. Siram saja dulu tidak apa-apa — tapi dia tetap butuh pupuk.',
  fertilizerOnTank:
    'Pupuk tidak butuh air hujan. Yang butuh air itu kaleng siram.',
  itemOnRack:
    'Rak benih tidak butuh itu.',
  keeperSelf:
    'Laras menatap anggrek itu. Ibu yang menanamnya, dua puluh tujuh tahun lalu, di pot yang sama. "Rawat dia seperti adikmu," kata Ibu. Tangannya masih hafal setiap daun di rumah kaca ini.',
  orchidBloomed: `${ORCHID_NAME} mekar. Kelopaknya bercahaya lembut di bawah cahaya bulan.`,
  endingRoof: 'Atap kaca terbuka. Embun pagi dan cahaya bulan masuk.',
  endingBloom: `${ORCHID_NAME} mekar perlahan. Kelopaknya bercahaya lembut.`,
  endingRest: 'Laras menarik napas. Satu tahun menunggu, terbayar malam ini.',
};

export const OBJECTIVES = {
  start: 'Periksa anggrek langka di tengah meja.',
  diagnosed: 'Ambil pupuk cair dari rak benih, lalu isi kaleng di tangki air hujan.',
  haveFertilizer: 'Isi kaleng di tangki air hujan.',
  canFull: 'Berikan pupuk ke anggrek, lalu siram.',
  fertilizerApplied: 'Siram anggrek dengan kaleng.',
  watered: 'Buka atap kaca.',
  bloomed: 'Anggrek mekar. Rumah kaca ini menang malam ini.',
};

// The help line under the title screen, and the controls the player can use.
// No numerals on screen: the hotspots are found by their golden sparkle, and
// Tab + Enter is the advertised keyboard path (keys 1-3 still work, and the
// README documents them).
export const HELP_LINE =
  'Klik hotspot yang berkilau, atau tekan Tab lalu Enter. Klik barang di inventory untuk memilihnya, lalu klik hotspot untuk menggunakannya. R mulai lagi.';
