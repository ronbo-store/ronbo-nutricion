/*
 * RONBO FIT — vista «Conoce tu equipo» (view-equip.js)
 *
 * Paquete 655 «Glosario visual de equipo» (2026-12-05): la puerta
 * vive DENTRO de la pestaña Biblioteca (decisión D3 de Ronald,
 * contra la recomendación de la verificación: no es pestaña
 * nueva) y desde ella el glosario abre como su PROPIA pantalla
 * (hoja .act-float/.act-sheet de index.html, con «‹ Volver» y
 * ✕), con la regla de navegación por pantallas de la casa.
 *
 * CONTENIDO EN DATOS, NO EN i18n (forma técnica de la
 * verificación): las 119 tarjetas (100 del carrusel de láminas +
 * anexo de 18 + la especial «Peso corporal», D7) viven en el
 * array EQUIP_ITEMS de este módulo con nombre EN/ES y línea
 * «para qué sirve» EN/ES — los textos entraron EN BLOQUE tal
 * como están en la lista final aprobada (D5) y los nombres de
 * los objetos sin ejercicios son GENÉRICOS, sin marca (D2).
 * i18n solo lleva la interfaz (prefijo equip.*, 10 claves).
 *
 * CONTEOS EN MEMORIA, 0 LECTURAS NUEVAS (D3): cada tarjeta trae
 * su tabla `match` (grupos de términos: OR entre grupos, AND
 * dentro del grupo) que se prueba contra el campo equipo de
 * cada ficha del catálogo YA cargado (LIB): el texto de equipo
 * en inglés (equipo_es si el inglés viniera vacío), en
 * minúsculas, debe CONTENER los términos. Es la tabla de
 * equivalencias de la verificación §1.2 convertida en datos;
 * sus conteos se validaron contra el manifiesto vivo el
 * 2026-12-05 (119/119 exactos: 71 tarjetas con ejercicios —
 * 52 del carrusel + Peso corporal con 68 + las 18 del anexo —
 * y 48 sin ejercicios, que no muestran pastilla, D4).
 *
 * ORDEN (D8): alfabético por el nombre EN (el nombre grande de
 * la tarjeta) dentro de cada grupo; la tarjeta «Peso corporal»
 * va fijada la primera del grupo 1 (D7). Los 5 grupos nacen
 * PLEGADOS (D3) y el buscador gemelo del de la Biblioteca
 * (misma normalización libNorm, misma pausa de ~150 ms) filtra
 * por nombre EN/ES y por la línea de uso en ambos idiomas; con
 * búsqueda activa los grupos con coincidencias se muestran
 * desplegados.
 *
 * ILUSTRACIONES (D6): propias, en el estilo de la casa, NUNCA
 * recortadas de las láminas de Erfan Raad. Esta construcción
 * integra SOLO EL PILOTO DE 6 (prensa de piernas, barra,
 * kettlebell, estación de poleas, pelota suiza y peso corporal
 * — una por tipo) en assets/equip-*.webp; las demás tarjetas
 * muestran el bloque suave de la casa hasta que Ronald apruebe
 * el estilo del piloto y lleguen las tandas de la fase 2.
 *
 * PUENTE: la vista usa del núcleo SOLO nombres publicados por
 * el anfitrión de vistas de app.js como accesos VIVOS en el
 * ámbito global — $, t, esc, libEnsure, libNameOf, libNorm,
 * libCardOpen, coverSync y el estado (LANG, LIB) —. La puerta
 * del núcleo es equipOpen() (app.js), que carga este módulo con
 * viewLoad('equip'). La vista no escribe en ningún sitio: su
 * estado (pliegues, búsqueda, listas desplegadas) vive aquí.
 * Delta de reglas: CERO. La puerta de la pestaña la pinta la
 * vista Biblioteca (libRenderEquipDoor en view-library.js) en
 * #lib-equip-box: la ven quienes pueden abrir la pestaña
 * (administrador, entrenador y alumno autónomo, como el bloque
 * Rutinas); el conteo de la puerta se lee de
 * globalThis.__equipCount, que este módulo publica al cargar.
 */
const EQUIP_ITEMS = [
  { id: 'bodyweight', g: 1, nameEn: 'Bodyweight', nameEs: 'Peso corporal', useEn: 'You train with your own body, no equipment: push-ups, squats, planks. It is the way to start anywhere.', useEs: 'Entrenas con tu propio cuerpo, sin equipo: flexiones, sentadillas, planchas. Es la forma de empezar en cualquier sitio.', match: [["bodyweight"], ["body weight"]], img: 'assets/equip-bodyweight.webp', pin: true },
  { id: 'squat-rack', g: 1, nameEn: 'Squat rack', nameEs: 'Rack de sentadillas', useEn: 'Holds the bar at your height for squats and presses, safely.', useEs: 'Sostiene la barra a tu altura para sentadillas y press con seguridad.', match: [["rack"]] },
  { id: 'power-rack', g: 1, nameEn: 'Power rack', nameEs: 'Jaula de potencia', useEn: 'A frame with adjustable safety stops for lifting heavy without a partner.', useEs: 'Estructura con topes ajustables para entrenar pesado sin compañero.', match: [["rack"]] },
  { id: 'smith-machine', g: 1, nameEn: 'Smith machine', nameEs: 'Máquina Smith', useEn: 'A bar guided on rails: the path is fixed and it has safety catches.', useEs: 'Barra guiada en rieles: el movimiento va fijo y lleva seguros.', match: [["smith machine"]] },
  { id: 'leg-press', g: 1, nameEn: 'Leg press machine', nameEs: 'Prensa de piernas', useEn: 'You push weight with your legs while seated, back supported.', useEs: 'Empujas peso con las piernas sentado, con la espalda apoyada.', match: [["leg press"]], img: 'assets/equip-leg-press.webp' },
  { id: 'hack-squat', g: 1, nameEn: 'Hack squat machine', nameEs: 'Máquina hack squat', useEn: 'A guided squat with the weight on your shoulders and an inclined backrest.', useEs: 'Sentadilla guiada con el peso sobre los hombros y respaldo inclinado.', match: [["hack squat"]] },
  { id: 'lat-pulldown', g: 1, nameEn: 'Lat pulldown machine', nameEs: 'Máquina de jalón al pecho', useEn: 'You pull a bar down from above to your chest for your back.', useEs: 'Tiras una barra desde arriba hacia el pecho para la espalda.', match: [["lat bar"]] },
  { id: 'cable-crossover', g: 1, nameEn: 'Cable crossover machine', nameEs: 'Estación de poleas', useEn: 'Adjustable pulleys with handles to pull in any direction.', useEs: 'Poleas ajustables con agarres para tirar en cualquier dirección.', match: [["cable machine"], ["cable pulley"], ["high pulley"], ["low pulley"]], img: 'assets/equip-cable-crossover.webp' },
  { id: 'chest-press', g: 1, nameEn: 'Chest press machine', nameEs: 'Máquina de press de pecho', useEn: 'You push forward with your back supported, for your chest.', useEs: 'Empujas hacia adelante con la espalda apoyada para el pecho.', match: [["chest press machine"]] },
  { id: 'shoulder-press-machine', g: 1, nameEn: 'Shoulder press machine', nameEs: 'Máquina de press de hombros', useEn: 'You push upward on a guided path for your shoulders.', useEs: 'Empujas hacia arriba con recorrido guiado para los hombros.', match: [["shoulder press machine"]] },
  { id: 'leg-extension', g: 1, nameEn: 'Leg extension machine', nameEs: 'Máquina de extensión de piernas', useEn: 'You straighten your legs against resistance for your quadriceps.', useEs: 'Estiras las piernas contra resistencia para los cuádriceps.', match: [["leg extension machine"]] },
  { id: 'seated-leg-curl', g: 1, nameEn: 'Seated leg curl machine', nameEs: 'Máquina de curl femoral sentado', useEn: 'Seated, you bend your legs against resistance for your hamstrings.', useEs: 'Flexionas las piernas sentado contra resistencia para los femorales.', match: [["seated leg curl"]] },
  { id: 'lying-leg-curl', g: 1, nameEn: 'Lying leg curl machine', nameEs: 'Máquina de curl femoral tumbado', useEn: 'Lying face down, you bend your legs for your hamstrings.', useEs: 'Boca abajo, flexionas las piernas para los femorales.', match: [["lying leg curl"]] },
  { id: 'pec-deck', g: 1, nameEn: 'Pec deck machine', nameEs: 'Máquina pec deck (mariposa)', useEn: 'You bring your arms together in front on a guided path, for your chest.', useEs: 'Juntas los brazos al frente con recorrido guiado para el pecho.', match: [["pec deck"]] },
  { id: 'seated-row', g: 1, nameEn: 'Seated row machine', nameEs: 'Máquina de remo sentado', useEn: 'Seated, you pull toward your belly for your back.', useEs: 'Tiras hacia el abdomen sentado para la espalda.', match: [["seated row machine"]] },
  { id: 'hip-abductor', g: 1, nameEn: 'Hip abductor machine', nameEs: 'Máquina de abducción de cadera', useEn: 'You open your legs against resistance for the outer hip.', useEs: 'Abres las piernas contra resistencia para la parte externa de la cadera.', match: [["hip abduction"]] },
  { id: 'hip-adductor', g: 1, nameEn: 'Hip adductor machine', nameEs: 'Máquina de aducción de cadera', useEn: 'You close your legs against resistance for the inner thigh.', useEs: 'Cierras las piernas contra resistencia para la parte interna del muslo.', match: [["hip adduction"]] },
  { id: 'calf-raise-machine', g: 1, nameEn: 'Calf raise machine', nameEs: 'Máquina de pantorrillas', useEn: 'You raise and lower your heels under load for your calves.', useEs: 'Subes y bajas los talones con peso para las pantorrillas.', match: [["calf raise machine"]] },
  { id: 'glute-kickback', g: 1, nameEn: 'Glute kickback machine', nameEs: 'Máquina de patada de glúteo', useEn: 'You push your leg backward on a guided path for your glutes.', useEs: 'Empujas la pierna hacia atrás con recorrido guiado para el glúteo.', match: [["glute kickback"]] },
  { id: 'hip-thrust-machine', g: 1, nameEn: 'Hip thrust machine', nameEs: 'Máquina de hip thrust', useEn: 'You drive your hips upward under load for your glutes.', useEs: 'Empujas la cadera hacia arriba con peso para los glúteos.', match: [["hip thrust machine"]] },
  { id: 'elliptical', g: 1, nameEn: 'Elliptical trainer', nameEs: 'Elíptica', useEn: 'Low-impact cardio moving legs and arms together.', useEs: 'Cardio de bajo impacto moviendo piernas y brazos a la vez.', match: [] },
  { id: 'stair-climber', g: 1, nameEn: 'Stair climber', nameEs: 'Escaladora', useEn: 'Simulates climbing stairs non-stop: cardio and legs.', useEs: 'Simula subir escaleras sin parar: cardio y piernas.', match: [] },
  { id: 'air-bike', g: 1, nameEn: 'Air bike', nameEs: 'Bicicleta de aire', useEn: 'You pedal against a fan: the harder you go, the more it resists.', useEs: 'Pedaleas contra un ventilador: mientras más fuerte, más resiste.', match: [] },
  { id: 'preacher-bench', g: 1, nameEn: 'Preacher curl bench', nameEs: 'Banco predicador', useEn: 'You rest your arms on the angled pad for strict biceps curls.', useEs: 'Apoyas los brazos en el pupitre inclinado para curl de bíceps estricto.', match: [["preacher"]] },
  { id: 'back-extension-bench', g: 1, nameEn: 'Back extension bench', nameEs: 'Banco de extensión de espalda', useEn: 'You lean your torso forward and lift it back up for your lower back.', useEs: 'Inclinas el tronco hacia adelante y lo levantas para la espalda baja.', match: [["back extension machine"]] },
  { id: 'dip-station', g: 1, nameEn: 'Dip station', nameEs: 'Estación de fondos', useEn: 'Two parallel bars for dips with your own body weight.', useEs: 'Dos barras paralelas para fondos con tu propio peso.', match: [["parallel bars"]] },
  { id: 'dumbbells', g: 2, nameEn: 'Dumbbells', nameEs: 'Mancuernas', useEn: 'Independent hand weights: one in each hand.', useEs: 'Pesos de mano independientes: un peso en cada mano.', match: [["dumbbell"]] },
  { id: 'kettlebell', g: 2, nameEn: 'Kettlebell', nameEs: 'Kettlebell (pesa rusa)', useEn: 'A weight with a handle for swings and full-body moves.', useEs: 'Pesa con asa para balanceos y movimientos con todo el cuerpo.', match: [["kettlebell"]], img: 'assets/equip-kettlebell.webp' },
  { id: 'barbell', g: 2, nameEn: 'Barbell', nameEs: 'Barra', useEn: 'A long bar loaded with plates on both ends.', useEs: 'Barra larga que se carga con discos en los extremos.', match: [["barbell"]], img: 'assets/equip-barbell.webp' },
  { id: 'weight-plate', g: 2, nameEn: 'Weight plate', nameEs: 'Disco de peso', useEn: 'Plates that go on the bar or are used on their own, in hand.', useEs: 'Discos que se ponen en la barra o se usan solos en la mano.', match: [["weight plate"]] },
  { id: 'jump-rope', g: 2, nameEn: 'Jump rope', nameEs: 'Cuerda de saltar', useEn: 'You jump as the rope passes under your feet: cardio and coordination.', useEs: 'Saltas pasando la cuerda bajo los pies: cardio y coordinación.', match: [["jump rope"]] },
  { id: 'resistance-band', g: 2, nameEn: 'Resistance band', nameEs: 'Banda elástica', useEn: 'A band that resists as you stretch it; works anywhere.', useEs: 'Banda que resiste al estirarla; sirve en cualquier sitio.', match: [["band"]] },
  { id: 'yoga-mat', g: 2, nameEn: 'Yoga mat', nameEs: 'Colchoneta', useEn: 'A soft surface for floor exercises.', useEs: 'Superficie blanda para ejercicios en el suelo.', match: [["mat;"]] },
  { id: 'bench', g: 2, nameEn: 'Exercise bench', nameEs: 'Banco de ejercicios', useEn: 'A flat or adjustable bench to support your body or sit on.', useEs: 'Banco plano o regulable para apoyar el cuerpo o sentarte.', match: [["bench"]] },
  { id: 'medicine-ball', g: 2, nameEn: 'Medicine ball', nameEs: 'Balón medicinal', useEn: 'A weighted ball to throw, slam or carry.', useEs: 'Balón con peso para lanzar, golpear o cargar.', match: [["medicine ball"]] },
  { id: 'foam-roller', g: 2, nameEn: 'Foam roller', nameEs: 'Rodillo de espuma', useEn: 'You roll on it to release and massage your muscles.', useEs: 'Te ruedas encima para soltar y masajear los músculos.', match: [["foam roller"]] },
  { id: 'ab-wheel', g: 2, nameEn: 'Ab wheel', nameEs: 'Rueda abdominal', useEn: 'A wheel with handles to roll forward, working your core.', useEs: 'Rueda con asas para rodar hacia adelante trabajando el abdomen.', match: [["ab wheel"]] },
  { id: 'step-platform', g: 2, nameEn: 'Step platform', nameEs: 'Escalón (step)', useEn: 'A low platform to step up, down and lean on.', useEs: 'Plataforma baja para subir, bajar y apoyarse.', match: [["step"]] },
  { id: 'lifting-belt', g: 2, nameEn: 'Lifting belt', nameEs: 'Cinturón de levantamiento', useEn: 'It braces your core and protects your lower back under heavy loads.', useEs: 'Aprieta el abdomen y protege la espalda baja en cargas pesadas.', match: [["belt"]] },
  { id: 'lifting-gloves', g: 2, nameEn: 'Lifting gloves', nameEs: 'Guantes de gimnasio', useEn: 'They protect your hands and improve your grip.', useEs: 'Protegen las manos y mejoran el agarre.', match: [] },
  { id: 'wrist-wraps', g: 2, nameEn: 'Wrist wraps', nameEs: 'Muñequeras', useEn: 'They support your wrist on heavy presses.', useEs: 'Dan firmeza a la muñeca en empujes pesados.', match: [] },
  { id: 'ankle-weights', g: 2, nameEn: 'Ankle weights', nameEs: 'Tobilleras con peso', useEn: 'Weights strapped to the ankle to load your legs.', useEs: 'Pesos que se atan al tobillo para dar carga a las piernas.', match: [["ankle weight"]] },
  { id: 'gym-towel', g: 2, nameEn: 'Gym towel', nameEs: 'Toalla de gimnasio', useEn: 'For sweat, and to lay over benches and machines.', useEs: 'Para el sudor y para poner sobre bancos y máquinas.', match: [] },
  { id: 'shaker-bottle', g: 2, nameEn: 'Shaker bottle', nameEs: 'Vaso mezclador', useEn: 'A bottle with a mixing grid for shakes.', useEs: 'Botella con rejilla para mezclar batidos.', match: [] },
  { id: 'heart-rate-monitor', g: 2, nameEn: 'Heart rate monitor', nameEs: 'Monitor de ritmo cardíaco', useEn: 'It tracks your heart rate while you train.', useEs: 'Mide tus pulsaciones mientras entrenas.', match: [] },
  { id: 'pull-up-bar', g: 2, nameEn: 'Pull-up bar', nameEs: 'Barra de dominadas', useEn: 'A high bar to hang from and pull your own weight up.', useEs: 'Barra alta para colgarte y subir tu propio peso.', match: [["pull-up bar"]] },
  { id: 'treadmill', g: 2, nameEn: 'Treadmill', nameEs: 'Caminadora', useEn: 'A belt for walking or running at your chosen speed and incline.', useEs: 'Cinta para caminar o correr a velocidad e inclinación elegidas.', match: [] },
  { id: 'stationary-bike', g: 2, nameEn: 'Stationary bike', nameEs: 'Bicicleta estática', useEn: 'You pedal without moving: low-impact cardio.', useEs: 'Pedaleas sin moverte del sitio: cardio de bajo impacto.', match: [] },
  { id: 'rowing-machine', g: 2, nameEn: 'Rowing machine', nameEs: 'Máquina de remo', useEn: 'It mimics rowing: cardio that moves legs, back and arms.', useEs: 'Imita remar: cardio que mueve piernas, espalda y brazos.', match: [["rowing machine"]] },
  { id: 'battle-ropes', g: 2, nameEn: 'Battle ropes', nameEs: 'Cuerdas de batalla', useEn: 'Thick ropes you wave with your arms for cardio and strength.', useEs: 'Cuerdas gruesas que se agitan con los brazos para cardio y fuerza.', match: [["battle ropes"]] },
  { id: 'agility-ladder', g: 2, nameEn: 'Agility ladder', nameEs: 'Escalera de agilidad', useEn: 'A flat ladder on the floor for fast feet and coordination.', useEs: 'Escalera plana en el suelo para pies rápidos y coordinación.', match: [] },
  { id: 'stability-ball', g: 3, nameEn: 'Stability ball', nameEs: 'Pelota suiza (de estabilidad)', useEn: 'A big inflatable ball for balance, core work and stretching.', useEs: 'Pelota grande inflable para equilibrio, abdomen y estiramientos.', match: [["exercise ball"]], img: 'assets/equip-stability-ball.webp' },
  { id: 'balance-trainer', g: 3, nameEn: 'Balance trainer', nameEs: 'Plataforma de equilibrio (tipo BOSU)', useEn: 'Half a ball on a firm base to train your balance.', useEs: 'Media pelota sobre base firme para entrenar el equilibrio.', match: [] },
  { id: 'slam-ball', g: 3, nameEn: 'Slam ball', nameEs: 'Balón de golpeo (slam ball)', useEn: 'A heavy ball made to be slammed into the floor.', useEs: 'Balón pesado pensado para azotarlo contra el suelo.', match: [] },
  { id: 'wall-ball', g: 3, nameEn: 'Wall ball', nameEs: 'Balón de pared (wall ball)', useEn: 'A soft ball you throw against the wall and catch.', useEs: 'Balón blando que se lanza contra la pared y se recibe.', match: [] },
  { id: 'suspension-trainer', g: 3, nameEn: 'Suspension trainer', nameEs: 'Entrenador en suspensión (tipo TRX)', useEn: 'Hanging straps to train with your own weight, leaning.', useEs: 'Correas colgadas para entrenar con tu propio peso inclinado.', match: [] },
  { id: 'plyo-box', g: 3, nameEn: 'Plyometric box', nameEs: 'Cajón pliométrico', useEn: 'A sturdy box to jump onto and step up with power.', useEs: 'Cajón firme para saltar encima y subir con potencia.', match: [["box"]] },
  { id: 'training-cone', g: 3, nameEn: 'Training cone', nameEs: 'Cono de entrenamiento', useEn: 'It marks spots and paths on the floor.', useEs: 'Marca puntos y recorridos en el suelo.', match: [["cones"]] },
  { id: 'agility-hurdle', g: 3, nameEn: 'Agility hurdle', nameEs: 'Valla de agilidad', useEn: 'Mini hurdles for jumps and quick moves.', useEs: 'Mini vallas para saltos y desplazamientos rápidos.', match: [] },
  { id: 'training-sled', g: 3, nameEn: 'Training sled', nameEs: 'Trineo de entrenamiento', useEn: 'A sled you push or drag loaded with plates.', useEs: 'Trineo que empujas o arrastras cargado de discos.', match: [["sled"]] },
  { id: 'running-parachute', g: 3, nameEn: 'Running parachute', nameEs: 'Paracaídas de resistencia', useEn: 'It opens as you run and slows you down to build power.', useEs: 'Se abre al correr y frena tu avance para ganar potencia.', match: [] },
  { id: 'exercise-sliders', g: 3, nameEn: 'Exercise sliders', nameEs: 'Discos deslizantes', useEn: 'Discs that slide on the floor under feet or hands.', useEs: 'Discos que se deslizan en el suelo bajo pies o manos.', match: [] },
  { id: 'balance-board', g: 3, nameEn: 'Balance board', nameEs: 'Tabla de equilibrio', useEn: 'An unstable board to work on balance and ankles.', useEs: 'Tabla inestable para trabajar equilibrio y tobillos.', match: [] },
  { id: 'push-up-bars', g: 3, nameEn: 'Push-up bars', nameEs: 'Barras para flexiones', useEn: 'Low handles that raise your hands and spare your wrists in push-ups.', useEs: 'Asas bajas que elevan las manos y cuidan las muñecas en flexiones.', match: [] },
  { id: 'gymnastics-rings', g: 3, nameEn: 'Gymnastics rings', nameEs: 'Anillas de gimnasia', useEn: 'Rings hanging from straps for bodyweight strength.', useEs: 'Anillas colgadas de correas para fuerza con tu peso.', match: [["rings"]] },
  { id: 'climbing-rope', g: 3, nameEn: 'Climbing rope', nameEs: 'Cuerda de trepar', useEn: 'A thick vertical rope to climb with arms and legs.', useEs: 'Cuerda gruesa vertical para subir con brazos y piernas.', match: [] },
  { id: 'training-sandbag', g: 3, nameEn: 'Training sandbag', nameEs: 'Saco de arena', useEn: 'A heavy, soft bag to load, lift and carry.', useEs: 'Saco pesado y blando para cargar, levantar y llevar.', match: [] },
  { id: 'bulgarian-bag', g: 3, nameEn: 'Bulgarian bag', nameEs: 'Saco búlgaro', useEn: 'A crescent-shaped bag with handles for swings.', useEs: 'Saco en forma de media luna con asas para balanceos.', match: [] },
  { id: 'hand-gripper', g: 3, nameEn: 'Hand gripper', nameEs: 'Fortalecedor de agarre', useEn: 'A hand spring to squeeze and strengthen your grip.', useEs: 'Resorte de mano para apretar y fortalecer el agarre.', match: [] },
  { id: 'finger-exerciser', g: 3, nameEn: 'Finger exerciser', nameEs: 'Ejercitador de dedos', useEn: 'It works your fingers one by one, also to open the hand.', useEs: 'Trabaja los dedos uno a uno, también para abrir la mano.', match: [] },
  { id: 'pilates-ring', g: 3, nameEn: 'Pilates ring', nameEs: 'Aro de Pilates', useEn: 'A flexible ring you squeeze between hands or legs.', useEs: 'Aro flexible que se aprieta entre manos o piernas.', match: [] },
  { id: 'pilates-reformer', g: 3, nameEn: 'Pilates reformer', nameEs: 'Reformer de Pilates', useEn: 'A bed with springs and a moving carriage for guided Pilates.', useEs: 'Cama con resortes y carro móvil para Pilates guiado.', match: [] },
  { id: 'massage-gun', g: 3, nameEn: 'Massage gun', nameEs: 'Pistola de masaje', useEn: 'It percusses the muscle to release it after training.', useEs: 'Percute el músculo para soltarlo tras entrenar.', match: [] },
  { id: 'massage-ball', g: 3, nameEn: 'Massage ball', nameEs: 'Pelota de masaje', useEn: 'A firm ball to press on specific muscle spots.', useEs: 'Pelota firme para presionar puntos concretos del músculo.', match: [] },
  { id: 'water-bottle', g: 3, nameEn: 'Water bottle', nameEs: 'Botella de agua', useEn: 'Your water: staying hydrated is part of training too.', useEs: 'Tu agua: hidratarte también es parte del entrenamiento.', match: [] },
  { id: 'gym-bag', g: 3, nameEn: 'Gym bag', nameEs: 'Bolsa de gimnasio', useEn: 'Where you carry your clothes, towel and gym things.', useEs: 'Donde llevas tu ropa, tu toalla y tus cosas del gimnasio.', match: [] },
  { id: 'ez-bar', g: 4, nameEn: 'EZ curl bar', nameEs: 'Barra Z', useEn: 'A bar with bends that spare your wrists on curls and extensions.', useEs: 'Barra con curvas que cuida las muñecas en curl y extensiones.', match: [["ez bar"]] },
  { id: 'trap-bar', g: 4, nameEn: 'Trap bar', nameEs: 'Barra hexagonal (trap bar)', useEn: 'You stand inside the hexagon to lift while sparing your back.', useEs: 'Te metes dentro del hexágono para levantar peso cuidando la espalda.', match: [["trap bar"]] },
  { id: 'safety-squat-bar', g: 4, nameEn: 'Safety squat bar', nameEs: 'Barra de sentadilla de seguridad', useEn: 'A padded bar with handles for more comfortable squats.', useEs: 'Barra acolchada con asas para sentadillas más cómodas.', match: [] },
  { id: 'multi-grip-bar', g: 4, nameEn: 'Multi-grip bar', nameEs: 'Barra multiagarre', useEn: 'A bar with several neutral grips for pressing and pulling.', useEs: 'Barra con varios agarres neutros para empujar y tirar.', match: [] },
  { id: 'barbell-collars', g: 4, nameEn: 'Barbell collars', nameEs: 'Topes de barra', useEn: 'They lock the plates so they cannot slide off the bar.', useEs: 'Sujetan los discos para que no se salgan de la barra.', match: [] },
  { id: 'lifting-straps', g: 4, nameEn: 'Lifting straps', nameEs: 'Correas de levantamiento', useEn: 'They tie your hand to the bar when your grip tires before your back.', useEs: 'Unen tu mano a la barra cuando el agarre se cansa antes que la espalda.', match: [] },
  { id: 'knee-sleeves', g: 4, nameEn: 'Knee sleeves', nameEs: 'Rodilleras de compresión', useEn: 'They give warmth and support to the knee on leg days.', useEs: 'Dan calor y firmeza a la rodilla al entrenar piernas.', match: [] },
  { id: 'elbow-sleeves', g: 4, nameEn: 'Elbow sleeves', nameEs: 'Coderas de compresión', useEn: 'They give warmth and support to the elbow.', useEs: 'Dan calor y firmeza al codo.', match: [] },
  { id: 'knee-wraps', g: 4, nameEn: 'Knee wraps', nameEs: 'Vendas de rodilla', useEn: 'Wrapped tight for maximum support on heavy squats.', useEs: 'Se enrollan apretadas para apoyo máximo en sentadillas pesadas.', match: [] },
  { id: 'weightlifting-shoes', g: 4, nameEn: 'Weightlifting shoes', nameEs: 'Zapatos de halterofilia', useEn: 'A firm sole and raised heel to lift heavy with stability.', useEs: 'Suela firme y tacón elevado para levantar pesado con estabilidad.', match: [] },
  { id: 'training-shoes', g: 4, nameEn: 'Training shoes', nameEs: 'Zapatos de entrenamiento', useEn: 'Stable, comfortable footwear for everyday gym training.', useEs: 'Calzado estable y cómodo para el día a día del gimnasio.', match: [] },
  { id: 'weighted-vest', g: 4, nameEn: 'Weighted vest', nameEs: 'Chaleco con peso', useEn: 'It adds kilos to your body for pull-ups, dips and cardio.', useEs: 'Añade kilos a tu cuerpo en dominadas, fondos y cardio.', match: [] },
  { id: 'wrist-weights', g: 4, nameEn: 'Wrist weights', nameEs: 'Pesas de muñeca', useEn: 'Weights strapped to the wrist to load your arms.', useEs: 'Pesos que se atan a la muñeca para dar carga a los brazos.', match: [] },
  { id: 'gym-chalk', g: 4, nameEn: 'Gym chalk', nameEs: 'Magnesio en polvo', useEn: 'Hand powder: it dries sweat and firms up your grip.', useEs: 'Polvo para las manos: seca el sudor y afirma el agarre.', match: [] },
  { id: 'liquid-chalk', g: 4, nameEn: 'Liquid chalk', nameEs: 'Magnesio líquido', useEn: 'The same as powder, without the mess: you apply it and it dries on your hand.', useEs: 'Lo mismo que el polvo, sin ensuciar: se aplica y se seca en la mano.', match: [] },
  { id: 'barbell-pad', g: 4, nameEn: 'Barbell pad', nameEs: 'Almohadilla para barra', useEn: 'A soft sleeve that protects your neck or hips from the bar\'s metal.', useEs: 'Funda blanda que protege cuello o cadera del metal de la barra.', match: [] },
  { id: 'ankle-strap', g: 4, nameEn: 'Ankle strap', nameEs: 'Tobillera de polea', useEn: 'It straps to the ankle and clips to the cable to work legs and glutes.', useEs: 'Se ata al tobillo y se engancha a la polea para trabajar piernas y glúteos.', match: [["ankle cuff"]] },
  { id: 'triceps-rope', g: 4, nameEn: 'Triceps rope', nameEs: 'Cuerda de tríceps', useEn: 'A rope that clips to the cable to press and pull with hands apart.', useEs: 'Cuerda que se engancha a la polea para empujar y tirar con las manos separadas.', match: [["with rope"]] },
  { id: 'straight-bar-attachment', g: 4, nameEn: 'Straight bar attachment', nameEs: 'Barra recta de polea', useEn: 'A straight bar that clips to the cable to pull or press.', useEs: 'Barra recta que se engancha a la polea para tirar o empujar.', match: [["straight bar"]] },
  { id: 'v-bar', g: 4, nameEn: 'V-bar attachment', nameEs: 'Maneral en V', useEn: 'A double V grip for cable rows and presses.', useEs: 'Agarre doble en V para remos y empujes en polea.', match: [["v-handle"]] },
  { id: 'd-handle', g: 4, nameEn: 'D-handle attachment', nameEs: 'Maneral individual (agarre D)', useEn: 'A single handle to work one arm or leg at a time on the cable.', useEs: 'Un asa para trabajar un brazo o una pierna cada vez en la polea.', match: [["single handle"], ["two handles"], ["pulley with handle"]] },
  { id: 'landmine', g: 4, nameEn: 'Landmine attachment', nameEs: 'Base landmine (barra en esquina)', useEn: 'The bar rests on a pivoting base and moves in an arc.', useEs: 'La barra se apoya en una base giratoria y se mueve en arco.', match: [["landmine"]] },
  { id: 'weightlifting-platform', g: 4, nameEn: 'Weightlifting platform', nameEs: 'Plataforma de halterofilia', useEn: 'Reinforced flooring where the bar is lifted and dropped.', useEs: 'Suelo reforzado donde se levanta y se deja caer la barra.', match: [] },
  { id: 'dumbbell-rack', g: 4, nameEn: 'Dumbbell rack', nameEs: 'Rack de mancuernas', useEn: 'The rack where dumbbells are stored in weight order.', useEs: 'Mueble donde se guardan las mancuernas ordenadas por peso.', match: [] },
  { id: 'weight-plate-rack', g: 4, nameEn: 'Weight plate rack', nameEs: 'Rack de discos', useEn: 'The stand where plates are stored hung by size.', useEs: 'Soporte donde se guardan los discos colgados por tamaño.', match: [] },
  { id: 'assisted-pull-up-machine', g: 5, nameEn: 'Assisted pull-up machine', nameEs: 'Máquina de dominadas asistidas', useEn: 'It takes part of your weight off so you can do pull-ups while you build strength.', useEs: 'Te quita parte de tu peso para que logres dominadas mientras ganas fuerza.', match: [["assisted pull-up"]] },
  { id: 'assisted-dip-machine', g: 5, nameEn: 'Assisted dip machine', nameEs: 'Máquina de fondos asistidos', useEn: 'It helps with part of your weight on parallel-bar dips.', useEs: 'Te ayuda con parte de tu peso en los fondos en paralelas.', match: [["assisted dip"]] },
  { id: 'dip-machine', g: 5, nameEn: 'Dip machine', nameEs: 'Máquina de fondos', useEn: 'Dips with guided weight, seated with back support.', useEs: 'Fondos con peso guiado, sentado y con respaldo.', match: [["dip machine"]] },
  { id: 'incline-press-machine', g: 5, nameEn: 'Incline press machine', nameEs: 'Máquina de press inclinado', useEn: 'A guided press on an incline bench for the upper chest.', useEs: 'Press guiado en banco inclinado para la parte alta del pecho.', match: [["incline press machine"]] },
  { id: 'leverage-row-machine', g: 5, nameEn: 'Leverage row machine', nameEs: 'Máquina de remo de palanca', useEn: 'A row with plate-loaded levers and chest support.', useEs: 'Remo con palancas cargadas con discos y apoyo de pecho.', match: [["leverage row"]] },
  { id: 'pullover-machine', g: 5, nameEn: 'Pullover machine', nameEs: 'Máquina de pullover', useEn: 'A seated arc movement for back and chest.', useEs: 'Recorrido en arco sentado para espalda y pecho.', match: [["pullover machine"]] },
  { id: 'lateral-raise-machine', g: 5, nameEn: 'Lateral raise machine', nameEs: 'Máquina de elevaciones laterales', useEn: 'It lifts your arms out to the sides on a guided path for the shoulders.', useEs: 'Levanta los brazos a los lados con recorrido guiado para el hombro.', match: [["lateral raise machine"]] },
  { id: 'bicep-curl-machine', g: 5, nameEn: 'Bicep curl machine', nameEs: 'Máquina de curl de bíceps', useEn: 'A guided curl with arm support on a pad.', useEs: 'Curl guiado con apoyo de brazos en pupitre.', match: [["bicep curl machine"]] },
  { id: 'ab-crunch-machine', g: 5, nameEn: 'Ab crunch machine', nameEs: 'Máquina de abdominales', useEn: 'Seated, you crunch your torso against resistance.', useEs: 'Flexionas el tronco contra resistencia, sentado.', match: [["ab crunch machine"]] },
  { id: 'triceps-extension-machine', g: 5, nameEn: 'Triceps extension machine', nameEs: 'Máquina de extensión de tríceps', useEn: 'You extend your elbows against resistance on a guided path.', useEs: 'Extiendes los codos contra resistencia con recorrido guiado.', match: [["triceps extension machine"]] },
  { id: 'standing-leg-curl-machine', g: 5, nameEn: 'Standing leg curl machine', nameEs: 'Máquina de curl femoral de pie', useEn: 'Standing, you curl one leg against resistance.', useEs: 'Flexionas una pierna de pie contra resistencia.', match: [["standing leg curl"]] },
  { id: 'roman-chair', g: 5, nameEn: 'Roman chair', nameEs: 'Banco romano', useEn: 'A bench with hip support for back extensions.', useEs: 'Banco con apoyo de cadera para extensiones de espalda.', match: [["roman chair"]] },
  { id: 'captains-chair', g: 5, nameEn: 'Captain\'s chair', nameEs: 'Silla romana (captain\'s chair)', useEn: 'You rest your forearms and raise your legs for your core.', useEs: 'Apoyas los antebrazos y subes las piernas para el abdomen.', match: [["captain's chair"]] },
  { id: 'ghd', g: 5, nameEn: 'Glute-ham developer (GHD)', nameEs: 'Máquina GHD', useEn: 'A bench for glute, hamstring and back work with your own weight.', useEs: 'Banco para trabajo de glúteos, femorales y espalda con tu peso.', match: [["glute-ham developer"]] },
  { id: 'reverse-hyperextension-machine', g: 5, nameEn: 'Reverse hyperextension machine', nameEs: 'Máquina de hiperextensión inversa', useEn: 'Lying down, you lift your legs behind you for glutes and lower back.', useEs: 'Tumbado, subes las piernas por detrás para glúteos y espalda baja.', match: [["reverse hyperextension"]] },
  { id: 'wrist-roller', g: 5, nameEn: 'Wrist roller', nameEs: 'Rodillo de muñeca', useEn: 'You wind a weighted rope by turning a stick: forearms.', useEs: 'Enrollas una cuerda con peso girando un palo: antebrazos.', match: [["wrist roller"]] },
  { id: 'plate-loaded-leverage-machine', g: 5, nameEn: 'Plate-loaded leverage machine (Hammer Strength type)', nameEs: 'Máquina de palanca con discos (tipo Hammer Strength)', useEn: 'Independent levers loaded with plates, no cables.', useEs: 'Palancas independientes cargadas con discos, sin poleas.', match: [["plate-loaded leverage machine"]] },
  { id: 'heavy-tire', g: 5, nameEn: 'Heavy tire', nameEs: 'Llanta pesada', useEn: 'A big tire you flip by pushing with your whole body.', useEs: 'Llanta grande que se voltea empujando con todo el cuerpo.', match: [["heavy tire"]] },
];
const EQUIP_GROUPS = [1, 2, 3, 4, 5];
/* Estado de la vista: los grupos nacen PLEGADOS (D3) y las
   listas de ejercicios nacen recogidas tras su pastilla (D4). */
const EQUIP_OPEN_GROUPS = new Set();
const EQUIP_OPEN_EX = new Set();
let EQUIP_Q = '';
globalThis.__equipCount = EQUIP_ITEMS.length;
/* El texto de equipo de una ficha, como lo prueba la tabla:
   el inglés manda y el español cubre si el inglés viniera
   vacío (la misma precedencia que libField(ex, 'equipo')). */
function equipFichaEq(ex) {
  const v = String(ex.equipo_en || '').trim() || String(ex.equipo_es || '').trim();
  return v.toLowerCase();
}
function equipMatchEx(item, ex) {
  const eq = equipFichaEq(ex);
  return (item.match || []).some(grp => grp.every(tm => eq.includes(tm)));
}
/* Los ejercicios de una tarjeta, del catálogo ya cargado y en
   el orden del catálogo (por id): 0 lecturas nuevas. */
function equipExercises(item) {
  if (!LIB) return [];
  return LIB.filter(ex => equipMatchEx(item, ex)).sort((a, b) => String(a.id).localeCompare(String(b.id)));
}
function equipUse(item) { return LANG === 'es' ? item.useEs : item.useEn; }
/* D8 + D7: alfabético por el nombre EN dentro del grupo; la
   tarjeta fijada (Peso corporal) abre su grupo. */
function equipSortGroup(items) {
  return [...items].sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || a.nameEn.localeCompare(b.nameEn));
}
function equipCardMatches(item, terms) {
  const hay = libNorm([item.nameEn, item.nameEs, item.useEn, item.useEs].join(' '));
  return terms.every(tm => hay.includes(tm));
}
function equipCardHTML(item) {
  const exs = equipExercises(item);
  const open = EQUIP_OPEN_EX.has(item.id);
  const media = item.img
    ? `<img class="lib-thumb equip-thumb" src="${esc(item.img)}" alt="" loading="lazy" decoding="async">`
    : `<div class="lib-thumb lib-thumb-soft equip-thumb" aria-hidden="true"><span class="lib-thumb-glyph">🏋️</span></div>`;
  return `
    <div class="user-row lib-ex-row equip-card">
      ${media}
      <div class="lib-card-main"><div><b>${esc(item.nameEn)}</b><br><span class="muted">${esc(item.nameEs)}</span><br><span class="equip-use">${esc(equipUse(item))}</span></div>
      ${exs.length ? `<div class="user-actions"><button type="button" class="btn-ghost btn-sm equip-pill" data-equip-ex="${esc(item.id)}" aria-expanded="${open ? 'true' : 'false'}">${esc(t('equip.exercises', { n: exs.length }))}</button></div>` : ''}
      ${open ? `<div class="equip-exlist">${exs.map(ex => `<button type="button" class="equip-exrow" data-equip-open-ex="${esc(ex.id)}"><span>${esc(libNameOf(ex))}</span><span class="libf-chev" aria-hidden="true">›</span></button>`).join('')}</div>` : ''}</div>
    </div>`;
}
function equipRender() {
  const body = $('equip-body'); if (!body) return;
  const q = libNorm(EQUIP_Q).trim();
  const terms = q ? q.split(/\s+/) : [];
  let html = '';
  for (const g of EQUIP_GROUPS) {
    let items = equipSortGroup(EQUIP_ITEMS.filter(it => it.g === g));
    if (terms.length) items = items.filter(it => equipCardMatches(it, terms));
    if (terms.length && !items.length) continue;
    const open = terms.length ? true : EQUIP_OPEN_GROUPS.has(g);
    html += `<button type="button" class="prog569-line equip-foldline" data-equip-group="${g}" aria-expanded="${open ? 'true' : 'false'}"><span class="p569-tx">${esc(t('equip.g' + g))} · ${items.length}</span><span class="p569-chev" aria-hidden="true">${open ? '▴' : '▾'}</span></button>`;
    if (open) html += items.map(equipCardHTML).join('');
  }
  body.innerHTML = html || `<div class="wempty">${esc(t('equip.empty'))}</div>`;
  body.querySelectorAll('[data-equip-group]').forEach(b => b.onclick = () => {
    const g = Number(b.dataset.equipGroup);
    if (EQUIP_OPEN_GROUPS.has(g)) EQUIP_OPEN_GROUPS.delete(g); else EQUIP_OPEN_GROUPS.add(g);
    equipRender();
  });
  body.querySelectorAll('[data-equip-ex]').forEach(b => b.onclick = () => {
    const id = b.dataset.equipEx;
    if (EQUIP_OPEN_EX.has(id)) EQUIP_OPEN_EX.delete(id); else EQUIP_OPEN_EX.add(id);
    equipRender();
  });
  /* D4: tocar un ejercicio abre su ficha de solo lectura del
     núcleo (libCardOpen); la hoja del glosario se cierra antes
     para no apilar dos hojas de la misma familia. */
  body.querySelectorAll('[data-equip-open-ex]').forEach(b => b.onclick = () => {
    const id = b.dataset.equipOpenEx;
    equipClose();
    libCardOpen(id);
  });
}
async function equipOpen() {
  await libEnsure();
  const title = $('equip-title'); if (title) title.textContent = t('equip.title');
  const back = $('equip-back'); if (back) back.textContent = t('equip.back');
  const q = $('equip-q');
  if (q) {
    q.placeholder = t('equip.search');
    if (!q.dataset.wired) {
      q.dataset.wired = '1';
      let qt = 0;
      q.addEventListener('input', () => { EQUIP_Q = q.value; if (qt) clearTimeout(qt); qt = setTimeout(() => { qt = 0; equipRender(); }, 150); });
    }
  }
  equipRender();
  const bd = $('equip-backdrop'); if (bd) bd.style.display = '';
  const fl = $('equip-float'); if (fl) fl.style.display = '';
  try { coverSync(); } catch {}
}
function equipClose() {
  const bd = $('equip-backdrop'); if (bd) bd.style.display = 'none';
  const fl = $('equip-float'); if (fl) fl.style.display = 'none';
  try { coverSync(); } catch {}
}
(function equipWireSheet() {
  const c = $('equip-close'); if (c) c.onclick = equipClose;
  const b = $('equip-back'); if (b) b.onclick = equipClose;
  const bd = $('equip-backdrop'); if (bd) bd.onclick = equipClose;
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const f = $('equip-float');
    if (f && f.style.display !== 'none') equipClose();
  });
})();

/* Única exportación de la vista: la puerta que el núcleo
   conoce (equipOpen en app.js, tras viewLoad('equip')). */
export { equipOpen };
