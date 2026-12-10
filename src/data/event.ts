/**
 * NO LOVE Cars Festival — contenido editable del evento.
 *
 * Cambia aquí el nombre, las fechas, la sede, los precios, el cartel,
 * las categorías, los premios y los textos. El resto de la web lee solo
 * este archivo. Los pagos, las candidaturas y el panel no llevan copias
 * de estos datos.
 *
 * Precios en euros (número). Fechas en ISO 8601 con horario peninsular:
 * +02:00 en verano y +01:00 en invierno.
 *
 * El evento es ficticio. Evolon es quien lo presenta en esta demo.
 * No pongas artistas reales ni logotipos de marcas reales.
 */

export const event = {
  name: "NO LOVE Cars Festival",
  wordmark: "NO LOVE",
  descriptor: "Cars Festival",
  edition: "01",
  city: "Pas de la Casa",
  country: "Andorra",
  tagline: "Respeto. Mucho show.",
  summary:
    "Sábado 28 y domingo 29 de agosto de 2027 en Circuit Andorra, a 2.400 m. El público entra el sábado a las 10:00. El domingo se cierra a las 15:00.",
  organizer: {
    name: "Evolon",
    credit: "Organiza",
  },
  highlights: [
    { value: "+300", label: "Máquinas" },
    { value: "2", label: "DÍAS" },
    { value: "2.400 m", label: "De altitud" },
  ],
  media: {
    video: "/media/show.mp4",
    poster: "/media/hero-poster.webp",
    audio: "/media/still-audio.jpg",
    stage: "/media/still-live.jpg",
    quote: "/media/still-show.jpg",
    offroad: "/media/still-offroad.jpg",
  },
  schedule: {
    startISO: "2027-08-28T10:00:00+02:00",
    endISO: "2027-08-29T15:00:00+02:00",
    label: "28–29 agosto 2027",
    longLabel: "28 y 29 de agosto de 2027",
    dropoff: "El viernes 27 desde las 16:00 puedes dejar el coche si quieres. La entrada principal es el sábado de 08:00 a 09:00.",
    doors: [
      { day: "Viernes 27", hours: "16:00 – 21:00 · llegada anticipada, opcional" },
      { day: "Sábado 28", hours: "08:00 coches · 10:00 público · hasta la 01:00" },
      { day: "Domingo 29", hours: "10:00 – 15:00 · cierre" },
    ],
  },
  venue: {
    name: "Circuit Andorra",
    address: "CG-2, Port d'Envalira",
    postalCode: "AD200",
    city: "Pas de la Casa",
    country: "Andorra",
    altitude: "2.400 m",
    landmark: "Port d'Envalira",
    note: "Circuit Andorra, en el Port d'Envalira, junto a la CG-2 y a unos 3 km de Pas de la Casa. A 2.400 m, el circuito permanente más alto del mundo. El viernes 27 desde las 16:00 puedes dejar el coche si quieres. La entrada principal es el sábado de 08:00 a 09:00.",
    map: {
      lat: 42.5389,
      lon: 1.7208,
      bbox: "1.705,42.528,1.762,42.557",
    },
    access: [
      {
        id: "francia",
        title: "Desde Francia",
        text: "Por la N-20 / RN22, que entra directa a Pas de la Casa. El pueblo está en la frontera: desde Francia no hace falta subir el puerto.",
      },
      {
        id: "espana",
        title: "Desde la frontera española",
        text: "Cruzas por La Seu d'Urgell, en La Farga de Moles. Sigues la N-145 y, ya en Andorra, la CG-1 a través de Andorra la Vella. Después la CG-2 sube por Encamp hasta Pas de la Casa, por el Port d'Envalira o por el túnel de Envalira.",
      },
    ],
    airports: {
      title: "Aeropuertos",
      names: ["Toulouse", "Barcelona", "Andorra–La Seu"],
      text: "Los tres quedan a carretera del puerto. Andorra–La Seu es el más cercano; Toulouse y Barcelona cubren más vuelos.",
    },
  },
  about: {
    kicker: "La concentración",
    title: "Dos días en el puerto",
    lead: "NO LOVE Cars Festival sube a Pas de la Casa el sábado 28 y el domingo 29 de agosto: máquinas, car audio, Track Day en el circuito y un escenario que suena todo el día.",
    body: "El viernes 27 desde las 16:00 puedes dejar el coche si quieres. El sábado a las 08:00 entran los coches y a las 10:00 el público. El domingo se cierra a las 15:00, con la entrega de trofeos.",
    pillars: [
      {
        id: "tuning",
        href: "#tuning",
        index: "01",
        title: "Tuning",
        text: "Categorías con jurado en el paddock. Los premios, incluido el Best of Show, se entregan al cierre de la noche.",
      },
      {
        id: "audio",
        href: "#audio",
        index: "02",
        title: "Car audio",
        text: "SPL, calidad de sonido, instalación y show. Clases separadas por potencia para que un daily pueda medirse con un extreme.",
      },
      {
        id: "escenario",
        href: "#escenario",
        index: "03",
        title: "Escenario",
        text: "Música en vivo desde el mediodía hasta la madrugada. La entrega de premios cierra en el mismo escenario.",
      },
    ],
  },
  tuning: {
    kicker: "Tuning",
    title: "Trofeos de tuning",
    intro: "Solo trofeos: no hay premio en metálico. El jurado recorre el paddock y entrega el podio al cierre de la noche.",
    categories: [
      { id: "exterior", name: "Mejor tuning exterior", description: "Carrocería, aero y presencia del conjunto.", places: 3, enterable: true },
      { id: "interior", name: "Mejor interior", description: "Tapicería, jaula y puesto de conducción.", places: 3, enterable: true },
      { id: "pintura", name: "Mejor pintura", description: "Color, acabado y gráficos.", places: 3, enterable: true },
      { id: "llantas", name: "Mejores llantas", description: "Diseño, fitment y cómo se integran en el coche.", places: 3, enterable: true },
      { id: "motor", name: "Mejor motor", description: "Preparación mecánica y cómo está presentada.", places: 3, enterable: true },
      { id: "stance", name: "Stance / Low", description: "Altura y postura. El coche llega rodando.", places: 3, enterable: true },
      { id: "iluminacion", name: "Mejor iluminación", description: "Ópticas y escena nocturna, sin deslumbrar el pasillo.", places: 3, enterable: true },
      { id: "detalle", name: "Mejor detalle", description: "El acabado pequeño que sostiene el resto.", places: 3, enterable: true },
      { id: "clasico", name: "Clásico modificado", description: "Más de 25 años, con mano de ahora.", places: 3, enterable: true },
      { id: "jdm", name: "Mejor JDM", description: "Escuela japonesa, leída en conjunto.", places: 3, enterable: true },
      { id: "euro", name: "Mejor Euro", description: "Escuela europea contemporánea.", places: 3, enterable: true },
      { id: "vag", name: "Mejor VAG", description: "Grupo Volkswagen, en cualquiera de sus marcas.", places: 3, enterable: true },
      { id: "offroad", name: "Mejor 4x4 / off-road", description: "Tierra, altura y uso real del trazado.", places: 3, enterable: true },
      { id: "furgoneta", name: "Mejor furgoneta", description: "Comercial, camper o show van.", places: 3, enterable: true },
      { id: "moto", name: "Mejor moto", description: "Preparación de dos ruedas en el mismo paddock.", places: 3, enterable: true },
      { id: "club", name: "Mejor club", description: "La presencia de un club, no de un solo coche.", places: 1, enterable: false },
      { id: "stand", name: "Mejor stand", description: "Cómo se enseña el espacio, de día y de noche.", places: 1, enterable: false },
      { id: "lejano", name: "Coche más lejano", description: "El que más kilómetros ha hecho para estar aquí.", places: 1, enterable: false },
      { id: "publico", name: "Premio del público", description: "Voto de quien recorre el paddock.", places: 1, enterable: false },
      { id: "debut", name: "Mejor debut", description: "Primera concentración con el coche terminado.", places: 1, enterable: false },
      { id: "matricula", name: "Mejor matrícula", description: "La placa que se entiende a la primera.", places: 1, enterable: false },
      { id: "best", name: "Best of Show", description: "El trofeo de la edición. Lo elige el jurado entre todos.", places: 1, enterable: false },
      { id: "evolon", name: "Trofeo Evolon", description: "El criterio de la casa. No se solicita: se otorga.", places: 1, enterable: false },
      { id: "exposicion", name: "Solo exposición", description: "Plaza de paddock sin entrar en una categoría.", places: 0, enterable: true },
    ],
  },
  audio: {
    kicker: "Car audio",
    title: "Trofeos de car audio",
    intro: "SPL, SQ, instalación, show, dB drag y bass race. Cada clase entrega podio. Tampoco aquí hay dinero: solo trofeo.",
    modalities: [
      {
        id: "spl",
        name: "SPL",
        description: "Presión sonora. Pasada corta y medidor oficial.",
        classes: [
          { id: "spl-street", name: "Street", rule: "Hasta 1.500 W", places: 3, enterable: true },
          { id: "spl-pro", name: "Pro", rule: "De 1.501 a 5.000 W", places: 3, enterable: true },
          { id: "spl-extreme", name: "Extreme", rule: "De 5.001 a 10.000 W", places: 3, enterable: true },
          { id: "spl-unlimited", name: "Unlimited", rule: "Más de 10.000 W", places: 3, enterable: true },
        ],
      },
      {
        id: "sq",
        name: "SQ",
        description: "Calidad de sonido. Escucha a ciegas con pista de referencia.",
        classes: [
          { id: "sq-amateur", name: "Amateur", rule: "Primera temporada", places: 3, enterable: true },
          { id: "sq-pro", name: "Pro", rule: "Uso mixto", places: 3, enterable: true },
          { id: "sq-experto", name: "Experto", rule: "Coche de competición", places: 3, enterable: true },
        ],
      },
      {
        id: "install",
        name: "Instalación",
        description: "Oficio de montaje: cableado, integración y cómo se abre el coche.",
        classes: [
          { id: "install-daily", name: "Daily", rule: "Se usa entre semana", places: 3, enterable: true },
          { id: "install-show", name: "Show", rule: "Montaje de exhibición", places: 3, enterable: true },
        ],
      },
      {
        id: "show",
        name: "Show audio",
        description: "Demostración con público. Cuatro minutos.",
        classes: [{ id: "show", name: "Show audio", rule: "Pase de 4 minutos", places: 3, enterable: true }],
      },
      {
        id: "drag",
        name: "dB drag",
        description: "Subida de presión a tiempo. Gana el pico más rápido y más alto.",
        classes: [
          { id: "drag-street", name: "Street", rule: "Hasta 1.500 W", places: 3, enterable: true },
          { id: "drag-pro", name: "Pro", rule: "De 1.501 a 5.000 W", places: 3, enterable: true },
          { id: "drag-extreme", name: "Extreme", rule: "Más de 5.000 W", places: 3, enterable: true },
        ],
      },
      {
        id: "bass",
        name: "Bass race",
        description: "Solo grave, en pasadas cortas y micrófono fijo.",
        classes: [{ id: "bass-open", name: "Open", rule: "Categoría única", places: 3, enterable: true }],
      },
      {
        id: "especiales",
        name: "Especiales de audio",
        description: "Los otorga el jurado de sonido. No se eligen en la candidatura.",
        classes: [
          { id: "frontal", name: "Mejor frontal", rule: "Escena delantera", places: 1, enterable: false },
          { id: "muro", name: "Mejor muro", rule: "Pared de graves", places: 1, enterable: false },
        ],
      },
    ],
  },
  lineup: {
    kicker: "Escenario",
    title: "Escenario principal",
    intro: "Música todo el día, sábado y domingo. Artistas de esta edición, ficticios hasta que se confirme el cartel real.",
    days: [
      {
        id: "sabado",
        label: "Sábado 28",
        dateLabel: "Agosto",
        note: "Día 1",
        slots: [
          { time: "11:30", artist: "DJ Puerto", role: "Apertura" },
          { time: "13:00", artist: "Selva 909", role: "Mediodía" },
          { time: "15:00", artist: "DJ Bruma", role: "Tarde" },
          { time: "17:00", artist: "MC Bajo Cero", role: "Micrófono" },
          { time: "19:00", artist: "Los Filtros", role: "Directo" },
          { time: "21:30", artist: "Aura Phase", role: "Noche" },
          { time: "23:30", artist: "Nitro Velasco", role: "Cierre de sábado" },
        ],
      },
      {
        id: "domingo",
        label: "Domingo 29",
        dateLabel: "Agosto",
        note: "Día 2",
        slots: [
          { time: "11:30", artist: "Nieve 44", role: "Apertura" },
          { time: "13:30", artist: "DJ Tormenta", role: "Mediodía" },
          { time: "15:30", artist: "Luna Reverb", role: "Tarde" },
          { time: "17:30", artist: "Kálamo", role: "Sesión" },
          { time: "19:30", artist: "Club Envalira", role: "Directo" },
          { time: "21:30", artist: "Entrega de trofeos", role: "Jurado · cierre" },
        ],
      },
    ],
  },
  tickets: {
    kicker: "Taquilla",
    title: "Entradas de público",
    intro:
      "La entrada da acceso al recinto, al paddock en horario de visita y al escenario. No incluye plaza de expositor: eso va por candidatura.",
    note: "Elige tipo y cantidad. El pago se confirma al momento y guardamos el pedido con un código ENT-.",
    maxQuantity: 8,
    tiers: [
      {
        id: "general",
        name: "Público general",
        priceEur: 10,
        description: "Sábado y domingo: paddock, escenario y el ambiente del puerto.",
        perks: ["28 y 29 de agosto", "Paddock en visita", "Escenario principal"],
        featured: true,
      },
      {
        id: "vip",
        name: "VIP",
        priceEur: 100,
        description: "Zona reservada con vistas al circuito, acceso rápido y hospitalidad.",
        perks: ["Zona VIP con vistas", "Acceso rápido", "Welcome pack", "Merch", "Zona de catering", "Meet & greet"],
        featured: false,
      },
    ],
  },
  exhibitor: {
    kicker: "Paddock",
    title: "Candidatura de exposición",
    intro:
      "No se paga al enviar la solicitud. Evolon revisa las fotos y, si el coche entra, recibes un enlace único para pagar la cuota. Cuando el pago se confirma, la plaza queda reservada.",
    feeEur: 25,
    includes: [
      "Plaza de paddock asignada",
      "Entrada de piloto y copiloto",
      "Welcome pack",
      "Derecho a una categoría de tuning",
      "Opción de apuntarte también a car audio",
    ],
    rules:
      "Las fotos tienen que ser del coche que va a entrar. Evolon puede rechazar una candidatura sin explicar el fallo de un juez: falta de plaza, coche que no llega rodando o fotos que no dejan ver la preparación. La cuota no se cobra si no hay selección.",
    photoHint: "Mínimo 3 fotos: frontal, trasera o lateral, e interior o motor. Puedes añadir más.",
    dropoff: "El viernes 27 desde las 16:00 es una llegada anticipada, si quieres. La entrada principal de los coches es el sábado de 08:00 a 09:00.",
  },
  track: {
    kicker: "Circuito",
    title: "Track Day",
    oneDayEur: 100,
    twoDaysEur: 190,
    insuranceEur: 40,
    insuranceNote: "Importe de demostración, por confirmar con la aseguradora.",
    spotsPerDay: 60,
    spotsTaken: { sabado: 18, domingo: 11 },
    levels: [
      { id: "rookie", name: "Rookie", note: "Primeras tandas o poca experiencia en circuito." },
      { id: "medio", name: "Medio", note: "Ya has rodado en track days." },
      { id: "pro", name: "Pro", note: "Solo pilotos profesionales federados. Hay que indicar federación y número de licencia." },
    ],
    intro:
      "Sales a pista en Circuit Andorra: a 2.400 m, el circuito permanente más alto del mundo. 945 m, 7 curvas y una recta de 310 m.",
    facts: [
      { label: "Longitud", value: "945 m" },
      { label: "Curvas", value: "7" },
      { label: "Recta", value: "310 m" },
      { label: "Ancho", value: "10–11 m" },
      { label: "Aforo", value: "2.000" },
      { label: "Altitud", value: "2.400 m" },
    ],
    facilities: ["Sala VIP", "Welcome Center", "Boxes", "Race Control", "Restaurante Glassbar"],
    parking: "El público aparca en el arcén habilitado de la CG-2. Hay lanzadera desde Pas de la Casa.",
    includes: ["Tandas del sábado y del domingo", "Entrada de piloto y copiloto", "Welcome pack", "Briefing de seguridad"],
    rules: [
      "Casco homologado obligatorio. Se recomienda mono, guantes y calzado cerrado.",
      "Neumáticos en buen estado. No se admite un slick sin experiencia acreditada.",
      "Permiso de conducir en vigor. El copiloto también tiene que ir identificado.",
      "El briefing de la mañana es obligatorio. Sin briefing no se sale a pista.",
      "El director de pista puede retirar un coche por conducción peligrosa.",
    ],
    categories: [
      { id: "vuelta-street", name: "Mejor vuelta Street", description: "Coches de calle, sin slick.", places: 3, enterable: true },
      { id: "vuelta-sport", name: "Mejor vuelta Sport", description: "Preparación de circuito y neumático deportivo.", places: 3, enterable: true },
      { id: "vuelta-open", name: "Mejor vuelta Open", description: "Sin límite de preparación.", places: 3, enterable: true },
      { id: "piloto", name: "Mejor piloto", description: "Criterio del director de pista, no solo el crono.", places: 1, enterable: false },
      { id: "progresion", name: "Mejor progresión", description: "Quien más mejora entre el sábado y el domingo.", places: 1, enterable: false },
    ],
  },
  merch: {
    tshirtEur: 10,
    sizes: ["XS", "S", "M", "L", "XL", "XXL"],
    name: "Camiseta del evento",
  },
  practical: [
    { label: "Edad", text: "Entrada general desde los 16. Menores de 16 con un adulto que también tenga entrada." },
    { label: "Off road", text: "Trazado aparte del paddock de asfalto. Se entra con el coche preparado para ello y casco." },
    { label: "Aparcamiento", text: "Público en el arcén habilitado de la CG-2, más una lanzadera desde Pas de la Casa. El paddock es solo para candidaturas pagadas." },
    { label: "Mascotas", text: "No se admiten, salvo perro de asistencia." },
  ],
  gallery: {
    kicker: "Archivo Evolon",
    title: "Así se vive",
    intro:
      "Imágenes de concentraciones de Evolon. El metraje es de archivo: sirve para enseñar el ambiente, no como cartel de esta edición.",
    items: [
      { id: "maquinas", image: "/media/clean/01.webp", title: "300+ coches", caption: "El paddock, sin el texto del vídeo." },
      { id: "show", image: "/media/clean/05.webp", title: "El recinto", caption: "Sitio para mirar despacio." },
      { id: "audio", image: "/media/clean/03.webp", title: "Car audio", caption: "La zona de sonido." },
      { id: "live", image: "/media/clean/04.webp", title: "Escenario", caption: "Música todo el día." },
      { id: "premios", image: "/media/clean/08.webp", title: "108 trofeos", caption: "Solo trofeo." },
      { id: "offroad", image: "/media/clean/01.webp", title: "La pista", caption: "Pas de la Casa y Grau Roig." },
      { id: "respeto", image: "/media/clean/06.webp", title: "El paddock", caption: "Sitio para pasar entre los coches." },
      { id: "night", image: "/media/clean/02.webp", title: "De noche", caption: "Cuando baja la luz." },
      { id: "horas", image: "/media/clean/07.webp", title: "+20 h de música", caption: "Del sábado por la mañana al cierre del domingo." },
    ],
  },
  sponsors: {
    kicker: "Marcas",
    title: "Quienes empujan la edición",
    intro: "Marcas que acompañan la edición. Siguen abiertos huecos en principal, oficial y colaborador.",
    items: [
      { tier: "Principal", name: "Taller Norte 19", monogram: "N19" },
      { tier: "Principal", name: "Hidráulica Mora", monogram: "HM" },
      { tier: "Oficial", name: "Neón Sur", monogram: "NS" },
      { tier: "Oficial", name: "Baterías Órbita", monogram: "BO" },
      { tier: "Oficial", name: "Paddock Lumen", monogram: "PL" },
      { tier: "Colabora", name: "Radio Onda Motor", monogram: "OM" },
      { tier: "Colabora", name: "Café de Guardia", monogram: "CG" },
    ],
  },
  faq: [
    {
      q: "¿La entrada me deja exponer el coche?",
      a: "No. La entrada es de público: recinto, visita al paddock y escenario. La plaza de expositor sale de la candidatura y, si Evolon la selecciona, de la cuota de expositor.",
    },
    {
      q: "¿Cuándo pago si presento el coche?",
      a: "Al enviar la candidatura no se cobra nada. Si el coche queda seleccionado, te llega un enlace de pago único. El estado pasa a pagado solo cuando ese pago se confirma.",
    },
    {
      q: "¿Cómo consulto mi candidatura?",
      a: "Con el correo que usaste y el código VLJ- que te damos al enviarla. En la página de estado verás si sigue pendiente, si está seleccionada (y el enlace de pago) o si ya está pagada.",
    },
    {
      q: "¿Puedo competir en audio y en tuning?",
      a: "Sí. Eliges una categoría de tuning y, si quieres, una clase de car audio. Las dos caben en el mismo día; los horarios no se pisan con tu pase de escenario.",
    },
    {
      q: "¿Hay límite de volumen fuera del SPL?",
      a: "Sí. La medición fuerte solo se hace en la zona acotada. En el paddock y junto al escenario el volumen tiene techo para que se pueda hablar y oír el cartel.",
    },
    {
      q: "¿Puedo entrar con un menor?",
      a: "La entrada general es desde los 16 años. Quien tenga menos de 16 entra acompañado de un adulto con su propia entrada.",
    },
    {
      q: "¿Y si no estoy en el coche cuando pasa el jurado?",
      a: "No esperan. La franja de tu categoría está en el programa. Te avisan por megafonía y, si estás seleccionado, la página de estado muestra «Jueces en camino» durante esa hora.",
    },
    {
      q: "¿Puedo pedir que el jurado vuelva?",
      a: "Una vez, al cierre de tu franja, si estabas en el recinto. Cuando el jurado cambia de zona, no hay segunda pasada.",
    },
    {
      q: "¿Hay camping?",
      a: "No, no hay zona de acampada.",
    },
    {
      q: "¿Puedo dejar el coche el viernes?",
      a: "Sí, si quieres. El viernes 27 desde las 16:00 es opcional. La entrada principal es el sábado de 08:00 a 09:00, con acreditación y colocación.",
    },
    {
      q: "¿Los premios son en metálico?",
      a: "No. Todos los premios son trofeos. No hay dotación económica. El listado, con podios y especiales, está en la sección Premios.",
    },
  ],
  contact: {
    kicker: "Contacto",
    title: "Habla con la organización",
    intro: "Prensa, grupos y dudas de taquilla. El mensaje queda registrado para Evolon.",
    email: "hola@nolove.example",
    phone: "+34 960 000 127",
    topics: [
      { id: "entradas", label: "Entradas de público" },
      { id: "candidatura", label: "Candidatura de exposición" },
      { id: "prensa", label: "Prensa y acreditaciones" },
      { id: "patrocinio", label: "Patrocinio" },
      { id: "otro", label: "Otra consulta" },
    ],
  },
  socials: [
    { id: "instagram", label: "Instagram", handle: "@nolovefest" },
    { id: "tiktok", label: "TikTok", handle: "@nolovefest" },
    { id: "youtube", label: "YouTube", handle: "NO LOVE" },
    { id: "x", label: "X", handle: "@nolovefest" },
  ],
  timeline: [
    { date: "2027-08-28", day: "Sábado 28", time: "08:00", title: "Coches", detail: "Entrada de expo y de circuito. Verificación técnica." },
    { date: "2027-08-28", day: "Sábado 28", time: "10:00", title: "Puertas", detail: "Abre el público." },
    { date: "2027-08-28", day: "Sábado 28", time: "10:00", title: "Escenario", detail: "DJ Puerto abre el sábado." },
    { date: "2027-08-28", day: "Sábado 28", time: "10:00", title: "Jurado", detail: "Exterior y estética. Quédate junto al coche." },
    { date: "2027-08-28", day: "Sábado 28", time: "19:00", title: "Directo", detail: "Los Filtros." },
    { date: "2027-08-28", day: "Sábado 28", time: "23:30", title: "Cierre", detail: "Nitro Velasco." },
    { date: "2027-08-29", day: "Domingo 29", time: "10:00", title: "Escenario", detail: "Nieve 44 abre el domingo." },
    { date: "2027-08-29", day: "Domingo 29", time: "12:15", title: "Cronos", detail: "Vuelta final en Circuit Andorra." },
    { date: "2027-08-29", day: "Domingo 29", time: "13:30", title: "Trofeos", detail: "Entrega en el escenario. A las 15:00 se cierra." },
  ],
  nav: [
    { href: "#publico", label: "Público" },
    { href: "#exposicion", label: "Tu coche" },
    { href: "#track", label: "Pista" },
    { href: "#programa", label: "Horario" },
    { href: "#plano", label: "Plano" },
  ],
  footerNav: [
    { href: "#premios", label: "Trofeos" },
    { href: "#llegar", label: "Cómo llegar" },
    { href: "#galeria", label: "Galería" },
    { href: "#patrocinadores", label: "Patrocinadores" },
    { href: "#faq", label: "Preguntas" },
    { href: "#contacto", label: "Contacto" },
    { href: "/estado", label: "Estado de candidatura" },
    { href: "/admin", label: "Organización" },
  ],
} as const;

export type TuningCategory = (typeof event.tuning.categories)[number];
export type TicketTier = (typeof event.tickets.tiers)[number];

export function categoryById(id: string) {
  return event.tuning.categories.find((category) => category.id === id) ?? null;
}

export function audioById(id: string) {
  for (const modality of event.audio.modalities) {
    const klass = modality.classes.find((item) => item.id === id);
    if (klass) return { modality, klass };
  }
  return null;
}

export function trophyTotal() {
  const tuning = event.tuning.categories.reduce((sum, category) => sum + category.places, 0);
  const audio = event.audio.modalities.reduce(
    (sum, modality) => sum + modality.classes.reduce((inner, item) => inner + item.places, 0),
    0,
  );
  const track = event.track.categories.reduce((sum, category) => sum + category.places, 0);
  return tuning + audio + track;
}

export function placeLabels(count: number) {
  if (count <= 0) return [] as string[];
  if (count === 1) return ["Trofeo"];
  return ["1º", "2º", "3º"].slice(0, count);
}

export function spotsLeft(day: "sabado" | "domingo") {
  return Math.max(0, event.track.spotsPerDay - event.track.spotsTaken[day]);
}

export function registrationTotalEur(input: { kind: "exposicion" | "track"; days: 1 | 2; tshirt: boolean }) {
  const base = input.kind === "track" ? (input.days === 2 ? event.track.twoDaysEur : event.track.oneDayEur) : event.exhibitor.feeEur;
  const insurance = input.kind === "track" ? event.track.insuranceEur : 0;
  const shirt = input.tshirt ? event.merch.tshirtEur : 0;
  return { base, insurance, shirt, total: base + insurance + shirt };
}

export function tierById(id: string) {
  return event.tickets.tiers.find((tier) => tier.id === id) ?? null;
}

export function topicLabel(id: string) {
  return event.contact.topics.find((topic) => topic.id === id)?.label ?? id;
}
