/* Misión Papá Noel (versión 3) — lo que quizá quieras cambiar a mano.
   Dónde está escondida la carta de verdad: sale escrito en la nota del
   vídeo final y en la última pantalla. Cambia solo el texto entre comillas. */
window.MISION = {
  // nota que enseña Papá Noel en el vídeo final (líneas cortas, de unas 24 letras como mucho)
  notaLineas: ['la carta de verdad', 'está escondida'],
  notaDestacado: 'debajo de la caja.',
  notaFin: ['Quita el papel de regalo', 'con mucho cuidado.'],
  // la misma pista, en la última pantalla
  fraseCarta: 'La verdadera carta se esconde debajo de la caja. Quita el papel de regalo con cuidado.',
  // El QR 5 antes era la tapa de la segunda caja y no llevaba regalo. Con una sola caja
  // va en una tarjeta suelta. Si al final lo pegas en un regalo más, cambia false por true
  // y saldrá la pantalla «¡Abre el regalo de este QR!» como en los demás.
  qr5ConRegalo: false
};
