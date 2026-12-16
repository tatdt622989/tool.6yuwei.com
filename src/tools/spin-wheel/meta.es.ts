import { defineTool } from '../types';

export default defineTool({
  slug: 'spin-wheel',
  name: 'Ruleta aleatoria',
  seoTitle: 'Ruleta aleatoria gratis: gira la ruleta de nombres o para sorteos',
  description:
    'Crea tu ruleta y gírala para elegir al azar un nombre, una comida o un premio. Ajusta probabilidades, quita ganadores y usa pantalla completa. Gratis y sin registro.',
  category: 'party',
  icon: 'LoaderPinwheel',
  keywords: [
    'ruleta de nombres',
    'ruleta aleatoria',
    'girar la ruleta',
    'ruleta para sorteos',
    'ruleta online',
    'ruleta personalizada',
    'ruleta de premios',
    'ruleta de comida',
    'ruleta sí o no',
    'ruleta verdad o reto',
  ],
  intro: 'Escribe tus opciones, toca “Girar” en el centro y la ruleta cae en un resultado al azar.',
  howTo: [
    'Elige una ruleta lista o escribe tus propias opciones, una por línea.',
    'Agrega “*” y un número después de una opción para que salga más, por ejemplo “Calcomanía*20”.',
    'Toca “Girar” en el centro o toca la ruleta; la flecha de arriba marca el resultado.',
    'Para sacar varios ganadores distintos, marca “Quitar al ganador antes del siguiente giro”.',
  ],
  sections: [
    {
      heading: 'Cómo funcionan los pesos y las probabilidades',
      body: [
        'Agrega un asterisco y un número después de una opción para darle peso. La probabilidad de cada opción es su peso dividido entre la suma de todos los pesos.',
        'Por ejemplo, “Premio mayor*1”, “Tarjeta de regalo*3”, “Playera*6”, “Calcomanía*20” y “Sigue participando*10” suman 40, así que el premio mayor tiene 1 en 40 (2.5 %) y la calcomanía, 50 %. Una opción sin peso cuenta como 1, y con peso 0 queda desactivada.',
      ],
    },
    {
      heading: 'Varios ganadores e historial',
      body: [
        'Con “Quitar al ganador antes del siguiente giro” marcado, el ganador se queda en la ruleta para que todos lo vean y se quita justo antes del siguiente giro. Cada giro se anota con la hora en “Historial de resultados”, listo para copiar.',
        'Para un sorteo oficial, gira la ruleta frente a tu público o grábalo, y guarda el historial copiado.',
      ],
    },
  ],
  faq: [
    {
      q: '¿La ruleta es realmente aleatoria?',
      a: 'Sí. No hay ningún ajuste que fuerce un resultado; solo los pesos que agregues cambian las probabilidades.',
    },
    {
      q: '¿Cuántas opciones caben en la ruleta?',
      a: 'Hasta 100. Para listas muy largas, el selector de nombres al azar se lee mejor.',
    },
    {
      q: '¿Se guarda mi ruleta?',
      a: 'Sí, en este navegador, con tu configuración y tu historial. No se guarda en una ventana privada ni si borras los datos del sitio.',
    },
    {
      q: '¿Funciona en el celular o en una pantalla grande?',
      a: 'Sí. En el celular toca el centro de la ruleta, o en la computadora toca “Pantalla completa” para proyectarla. No necesitas descargar ninguna app.',
    },
  ],
  related: ['gift-exchange', 'random-picker', 'countdown-timer', 'scratch-card'],
  priority: 95,
  updated: '2026-12-17',
});
