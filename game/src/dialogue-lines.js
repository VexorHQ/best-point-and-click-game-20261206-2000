// dialogue-lines.js — every word the keeper says, and every objective the
// player reads. Written as one keeper talking to himself while he works, in
// plain Indonesian, one fact per line. No line is generated filler: each one
// answers a real state of the puzzle, including the wrong order.

import { KEEPER_NAME, SHIP_NAME } from './game-config.js';

export const SPEAKER_KEEPER = KEEPER_NAME;

export const DIALOGUE = {
  intro: 'Lampunya padam. Kapal itu sudah terlalu dekat dengan karang.',
  examineLamp:
    'Lensanya gelap. Sumbu di dalamnya habis terbakar, dan tangki minyak di bawah sudah kosong. Dua-duanya harus dibereskan.',
  lampNeedWick:
    'Sumbunya dulu. Laci meja kerja masih menyimpan satu sumbu cadangan.',
  lampHaveWick:
    'Sumbunya ada di tanganmu. Pasang ke dalam lampu.',
  lampNeedOil:
    'Sumbu sudah terpasang. Sekarang tuang minyak dari jeriken.',
  oilCanEmpty:
    'Sumbunya sudah terpasang, tapi jerikenmu kosong. Isi dulu di tangki minyak.',
  lampLightReady:
    'Sumbu terpasang, minyak terisi. Nyalakan lampunya.',
  takeWick:
    'Sumbu cadangan, masih bagus. Untung Darma selalu menyimpan satu di laci.',
  drawerEmpty:
    'Laci itu kosong sekarang. Cuma ada debu dan satu baut longgar.',
  fillCan:
    'Jeriken penuh. Minyaknya berat dan baunya menyengat, tapi ini yang dibutuhkan lampu.',
  canAlreadyFull:
    'Jeriken sudah penuh. Jangan ditumpahkan di lantai.',
  fitWick:
    'Sumbu terpasang rapat. Sekarang tinggal minyaknya.',
  wickAlreadyFitted:
    'Sumbunya sudah terpasang. Jangan diutak-atik lagi.',
  pourOil:
    'Minyak mengalir ke tangki lampu. Cukup untuk semalam penuh.',
  oilAlreadyPoured:
    'Minyaknya sudah cukup. Nyalakan saja lampunya.',
  noWickYet:
    'Kamu belum punya sumbu. Cek laci meja kerja.',
  canEmptyPour:
    'Jerikenmu masih kosong. Isi dulu di tangki minyak.',
  oilBeforeWick:
    'Minyaknya ada, tapi sumbu belum terpasang. Minyak tanpa sumbu tidak bisa menyala.',
  wickOnTank:
    'Sumbu tidak butuh minyak. Yang butuh minyak itu jeriken.',
  itemOnBench:
    'Meja kerja tidak butuh itu.',
  keeperSelf:
    'Darma menatap lensa itu. Lima puluh delapan tahun, dan tangannya masih hafal setiap baut di ruangan ini.',
  lampLit: `Lampunya menyala. ${SHIP_NAME} berbelok, menjauhi karang.`,
  endingBeam: 'Cahaya itu menyapu laut, menembus hujan.',
  endingShip: `${SHIP_NAME} berbelok. Karang terlewati.`,
  endingRest: 'Darma menarik napas. Satu malam lagi mercusuar ini menang.',
};

export const OBJECTIVES = {
  start: 'Periksa lampu utama yang padam.',
  diagnosed: 'Ambil sumbu cadangan dari laci meja kerja, lalu isi jeriken di tangki minyak.',
  haveWick: 'Isi jeriken di tangki minyak.',
  canFull: 'Pasang sumbu ke lampu, lalu tuang minyak.',
  wickFitted: 'Tuang minyak ke lampu.',
  oilPoured: 'Nyalakan lampu utama.',
  lit: 'Kapal selamat. Mercusuar menyala lagi.',
};

// The help line under the title screen, and the controls the player can use.
export const HELP_LINE =
  'Klik hotspot atau tekan 1-3 lalu Enter. Tab pindah hotspot. Klik barang di inventory untuk memilihnya, lalu klik hotspot untuk menggunakannya. R mulai lagi.';
