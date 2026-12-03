/* =========================================================
   Ethos · Kit Ético para Videojuegos
   Contenido de la metodología. Editar aquí para cambiar textos sin tocar la lógica.

   IMPORTANTE para los enlaces compartidos: en cada lista, agregar elementos
   SOLO AL FINAL. Reordenar o borrar rompe los enlaces que ya se enviaron.
   ========================================================= */

window.ETHOS_CONFIG = {
  // Correo del equipo que revisa las candidaturas al sello. Si queda vacío,
  // el correo se abre sin destinatario para que el equipo lo complete.
  sealEmail: '',
  sealName: 'sello Ethos'
};

window.ETHOS_DATA = {
  /* ---------- Etapa 01 · Pilares del diseño y monetización ----------
     Cada pilar trae sus mecánicas y las consecuencias que puede revelar.
     La consecuencia i se asocia a la mecánica (i mod nº de mecánicas). */
  pillars: [
    { id: 'endless',       label: 'Experiencias sin fin',  type: 'value',        mechanics: ['Rachas diarias', 'Contenido infinito'],                     consequences: ['Pérdida de noción del tiempo', 'Dificultad para abandonar la sesión'] },
    { id: 'collaboration', label: 'Colaboración',          type: 'value',        mechanics: ['Misiones grupales', 'Recompensa compartida'],               consequences: ['Presión del grupo para seguir jugando', 'Culpa por abandonar al equipo'] },
    { id: 'easy-reward',   label: 'Gratificación fácil',   type: 'value',        mechanics: ['Recompensa frecuente', 'Feedback inmediato'],               consequences: ['Baja tolerancia a la espera', 'Búsqueda compulsiva de recompensas'] },
    { id: 'competition',   label: 'Competencia',           type: 'value',        mechanics: ['Ranking público', 'Temporadas competitivas'],               consequences: ['Ansiedad por rendimiento', 'Exclusión de jugadores menos hábiles'] },
    { id: 'collection',    label: 'Coleccionismo',         type: 'value',        mechanics: ['Colecciones limitadas', 'Rareza de objetos'],               consequences: ['Miedo a perder contenido', 'Acumulación por encima del disfrute'] },
    { id: 'freedom',       label: 'Libertad de elección',  type: 'value',        mechanics: ['Mundo abierto', 'Decisiones irreversibles'],                consequences: ['Desorientación o parálisis', 'Penalización por decisiones poco informadas'] },
    { id: 'ads',           label: 'Publicidad',            type: 'monetization', mechanics: ['Anuncios recompensados', 'Interrupciones publicitarias'],   consequences: ['Aceptación automática para evitar esperas', 'Exposición comercial desproporcionada'] },
    { id: 'loot',          label: 'Cajas de recompensa',   type: 'monetization', mechanics: ['Recompensa aleatoria', 'Probabilidades ocultas'],           consequences: ['Gasto impulsivo', 'Normalización de patrones similares a apuestas'] },
    { id: 'battle-pass',   label: 'Pase de temporada',     type: 'monetization', mechanics: ['Pase de batalla', 'Contenido por tiempo limitado'],         consequences: ['Presión por completar tareas', 'Compra motivada por miedo a perder contenido'] },
    { id: 'pay-skip',      label: 'Pago para avanzar',     type: 'monetization', mechanics: ['Aceleradores de progreso', 'Energía limitada'],             consequences: ['Frustración diseñada para promover gasto', 'Desventaja para quien no paga'] },
    { id: 'cosmetics',     label: 'Venta de cosméticos',   type: 'monetization', mechanics: ['Tienda cosmética', 'Identidad social'],                     consequences: ['Presión social por la apariencia', 'Gasto para obtener reconocimiento'] }
  ],

  typeLabels: { value: 'Valor', monetization: 'Monetización' },

  /* Niveles de intencionalidad de una consecuencia */
  intentionality: [
    { id: 'central',       label: 'Intencionado y central' },
    { id: 'intentional',   label: 'Intencionado, no central' },
    { id: 'unintentional', label: 'No intencionado' }
  ],

  /* ---------- Etapa 02 · Contexto del jugador ideal, radar y cartas de situación ----------
     Cada elemento es un contexto que puede rodear al jugador ideal: una pregunta del
     cuestionario y un eje del radar de exposición. Al cruzarlo con una mecánica de la
     etapa 01 se convierte en una carta de situación. */
  situations: [
    { id: 'young',        short: 'Menores',                      relation: 'Hijos o familiares menores',       actor: 'Jugador de 13 años',
      question: '¿Con qué frecuencia podrían acceder menores al juego a través del jugador ideal?',
      blindSpot: 'La persona ideal podría ser padre, madre o convivir con un menor que también accede al juego.',
      situation: 'Tiene una actividad fuera del juego y no puede ingresar durante un día. Al regresar, descubre que perdió su secuencia de recompensas.' },
    { id: 'family',       short: 'Responsabilidades familiares', relation: 'Responsabilidades familiares',     actor: 'Persona adulta con alguien a su cuidado',
      question: '¿Con qué frecuencia el jugador ideal podría tener que interrumpir una sesión por cuidados o tareas del hogar?',
      blindSpot: 'El tiempo disponible puede interrumpirse por cuidados, tareas domésticas o emergencias.',
      situation: 'Debe abandonar una sesión o evento sin aviso y, al volver, encuentra una penalización o una oportunidad perdida.' },
    { id: 'shared',       short: 'Dispositivo compartido',       relation: 'Cuenta o dispositivo compartido',  actor: 'Persona con cuenta compartida',
      question: '¿Con qué frecuencia el jugador ideal podría compartir su cuenta, dispositivo o método de pago con otras personas?',
      blindSpot: 'El progreso, los métodos de pago y las decisiones pueden pertenecer a más de una persona.',
      situation: 'Otra persona usa un recurso, realiza una compra o modifica el progreso sin que pueda distinguirse quién tomó la decisión.' },
    { id: 'friends',      short: 'Grupo social',                 relation: 'Amistades y grupo social',         actor: 'Amigo que intenta seguir el ritmo del grupo',
      question: '¿Con qué frecuencia el jugador ideal juega, coopera o compite con su grupo de amistades?',
      blindSpot: 'La motivación social puede convertirse en presión para jugar, gastar o no abandonar.',
      situation: 'El resto avanza o recibe recompensas mientras no está conectado, y siente que debe jugar o gastar para no quedar fuera.' },
    { id: 'observer',     short: 'Observadores',                 relation: 'Personas que observan',            actor: 'Menor que primero conoce el juego como espectador',
      question: '¿Con qué frecuencia otras personas podrían ver jugar al jugador ideal (streams, familia, amistades)?',
      blindSpot: 'Streams, amistades o familiares pueden enseñar el juego a alguien fuera del público definido.',
      situation: 'Reproduce una conducta sin comprender sus costes, probabilidades o límites.' },
    { id: 'novice',       short: 'Alfabetización digital',       relation: 'Experiencia y alfabetización',     actor: 'Jugador sin experiencia previa',
      question: '¿Con qué frecuencia el juego podría llegar a personas que no conocen sus convenciones (monedas, probabilidades, rachas)?',
      blindSpot: 'No todas las personas comprenden monedas, probabilidades, rachas o decisiones irreversibles.',
      situation: 'Interpreta una señal, recompensa o penalización como obligatoria porque no reconoce las convenciones del sistema.' },
    { id: 'outside-life', short: 'Vida fuera del juego',         relation: 'Vida fuera del juego',             actor: 'Jugador con estudio, trabajo o actividades externas',
      question: '¿Con qué frecuencia estudio, trabajo u otras actividades podrían impedirle conectarse cuando el juego lo espera?',
      blindSpot: 'Su disponibilidad cambia y puede romper secuencias que el diseño supone continuas.',
      situation: 'No puede conectarse cuando el sistema lo espera y pierde progreso, recompensas o acceso a su grupo.' }
  ],

  /* Niveles del radar de exposición (1–3) */
  radarLevels: ['Ocasional', 'Frecuente', 'Constante'],

  /* Opciones de respuesta del cuestionario de contexto.
     'unknown' revela un vacío de conocimiento del equipo y genera una recomendación de investigación. */
  exposureOptions: [
    { id: 'na',      label: 'No aplica',                              hint: 'Este contexto no forma parte del entorno del jugador ideal.' },
    { id: '1',       label: 'Ocasionalmente',                         hint: 'Ocurre de vez en cuando.' },
    { id: '2',       label: 'Frecuentemente',                         hint: 'Ocurre a menudo.' },
    { id: '3',       label: 'Constantemente',                         hint: 'Es parte habitual de su vida con el juego.' },
    { id: 'unknown', label: 'No contamos con información suficiente', hint: 'Revela un vacío de conocimiento del equipo.' }
  ],

  /* Conexión metodológica: qué pregunta responde cada herramienta y qué produce */
  methodFlow: [
    { phase: 1, tag: 'Etapa 01 · Intencionalidad',      q: '¿Qué decisiones de diseño estamos tomando?',            out: 'Mecánicas y consecuencias' },
    { phase: 2, tag: 'Etapa 02 · Radar',                q: '¿A quiénes podrían afectar estas decisiones?',          out: 'Contextos y niveles de exposición', highlight: true },
    { phase: 2, tag: 'Etapa 02 · Cartas de situación',  q: '¿Cómo se manifiestan estas consecuencias?',             out: 'Vulnerabilidades contextualizadas' },
    { phase: 3, tag: 'Etapa 03 · Prioridad',            q: '¿Qué vulnerabilidades debemos abordar primero?',        out: 'Jerarquización de riesgos' },
    { phase: 4, tag: 'Etapa 04 · Estrategia',           q: '¿Cómo podemos modificar nuestras decisiones de diseño?', out: 'Estrategias, responsables y evidencias de mejora' }
  ],

  analysisQuestions: [
    { id: 'behavior',       q: '¿Qué comportamiento o consecuencia podría incentivar?' },
    { id: 'feeling',        q: '¿Qué podría sentir o interpretar el jugador?' },
    { id: 'proportional',   q: '¿La recompensa o pérdida es proporcional a la decisión de no jugar?' },
    { id: 'responsibility', q: '¿Qué responsabilidad tiene el equipo?' }
  ],

  /* ---------- Etapa 03 · Preguntas guía de la matriz ---------- */
  severityPrompts: ['¿Qué pierde el jugador?', '¿El daño se acumula?', '¿Es reversible?', '¿Afecta a un perfil joven? Sube un nivel.'],
  probabilityPrompts: ['¿Es central o un extra?', '¿Busca provocar el comportamiento?', '¿Qué tiene que pasar?', '¿Existe un freno dentro del juego?'],

  /* ---------- Etapa 04 · Ficha de estrategia ---------- */
  strategyFields: [
    { id: 'proposal',          q: '¿Cómo podemos reducir este riesgo?', placeholder: 'Modificación, limitación o contrapeso…' },
    { id: 'considerations',    q: 'Consideraciones para implementarlo' },
    { id: 'commercialEffects', q: 'Efectos comerciales o de monetización' }
  ],

  phases: [
    { n: 1, tag: 'Intencionalidad', name: 'Valores, monetización y consecuencias', tool: 'Cartas de consecuencia',
      desc: 'Seleccionen los pilares y la monetización del juego, revelen las consecuencias de cada mecánica y decidan cuán intencionadas son.' },
    { n: 2, tag: 'Situaciones', name: 'Actores y vulnerabilidades', tool: 'Radar de exposición y cartas de situación',
      desc: 'Respondan preguntas breves sobre el contexto del jugador ideal: el radar de exposición se construye solo. Crucen las mecánicas con los contextos expuestos y escriban cada vulnerabilidad en una frase.' },
    { n: 3, tag: 'Prioridad', name: 'Probabilidad y gravedad', tool: 'Matriz de riesgo',
      desc: 'Ubiquen cada vulnerabilidad en una matriz de probabilidad y gravedad para decidir qué abordar primero.' },
    { n: 4, tag: 'Estrategia', name: 'Cambios, responsables y sello', tool: 'Fichas de estrategia',
      desc: 'Definan cómo reducir cada riesgo, quién lo implementa y preparen la candidatura al sello.' }
  ]
};
