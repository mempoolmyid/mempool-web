// Bahasa Indonesia (ID) - bahasa sumber situs.
// Teks Indonesia ada langsung di src/page.html, jadi daftar di bawah boleh kosong.
// Isi hanya jika ingin mengganti kata/kalimat Indonesia tanpa menyentuh page.html:
//   'Teks Indonesia lama': 'Teks Indonesia baru',
// Cara kerja singkat
// - Bahasa sumber situs = Indonesia. Kunci di bawah adalah teks Indonesia persis seperti tampil di situs.
// - {0} {1} = bagian dinamis (angka, nama, waktu). Tulis ulang di terjemahan, urutan boleh diubah.
// - {0#} = bagian dinamis yang hanya berisi angka/tanda baca (tidak akan salah cocok ke teks lain).
// - Teks yang tidak ada di daftar ini tetap tampil apa adanya (Indonesia).
export default {
  meta: { code: 'ID', name: 'Bahasa Indonesia', locale: 'id-ID' },
  strings: {
  },
};
