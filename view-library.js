/*
 * RONBO FIT — vista «Biblioteca» (view-library.js)
 *
 * L-2 «Arranque por vistas» · FASE 2 (P6 «Pintado por trozos y
 * arranque por vistas», 2026-11-23): segunda vista partida del
 * monolito, tras Comunicaciones (fase 1, AUTH-553). Este archivo es
 * el bloque BIBLIOTECA (vista propia) de app.js trasladado BYTE A
 * BYTE — mismas funciones, mismo estado (LIBADM_F), mismos textos
 * y mismas rutas de datos — con SOLO estos cambios declarados:
 * (a) el pintado por tramos del catálogo (40 + «ver más», clase C3
 * de la auditoría de repintado: libAdminChunkHTML y compañía, y el
 * reinicio del tramo al cambiar el contexto de filtro); (b) esta
 * cabecera y la línea de exportación del final.
 *
 * CÓMO VIVE: app.js lo importa con viewLoad('library') la primera
 * vez que la vista se abre (la pastilla «Biblioteca» de switchTab
 * sigue llamando renderLibrary(), sin saber que detrás hay una
 * carga); el service worker lo precarga en segundo plano con el
 * sello de la versión, así que la primera apertura es normalmente
 * instantánea y, sin precarga, se pide una sola vez y queda en la
 * caché de la cáscara.
 *
 * PUENTE: la vista usa del núcleo SOLO nombres publicados por el
 * anfitrión de vistas de app.js como accesos VIVOS en el ámbito
 * global — funciones de la casa ($, t, esc, toast, failToast,
 * libEnsure, libField, libNameOf, libByLineHTML, libStateBadge,
 * gripPendMarkHTML, libNorm, libGroupKey, libFacetKey, libSections,
 * libGroupCounts, libChipsHTML, libWireChips, libGroupSelMatch,
 * libSubChipsHTML, libFacetSheetOpen,
 * libFacetCounted, libFacetBtnFace, libFacetBtnWire,
 * libFacetValueLabel, libThumbSrc, ytThumbOf, libCardOpen,
 * libOpenEditor, libMemPut, libMemDrop, libAssignOpen, coverSync,
 * routinesList, routineScreenOpen, equipOpen, isAutonomousUser,
 * selDistHTML, selGroupKindName, selAddToday, selCreateRoutineScreen,
 * selGroupScreen, selAssignScreen, selAddToRoutineScreen, selShare,
 * selWeekList, selWeekOpen, selWeekCreateFromSelection,
 * selPlanDirectScreen, tplIsWeek665,
 * exFavHas, exFavEnsure, exFavToggle, exFavFirst, favStarBtnHTML), enlaces del SDK (auth, db,
 * setDoc, deleteDoc, doc, serverTimestamp) y estado/constantes
 * (ROLE, LANG, LIB, LIB_BY_ID, LIB_OWN, LIB_PENDING, LIB_STATE,
 * LIBADM_WRITE_ENABLED, LIB_CAT_ORDER, LIB_LEVEL_ORDER) —. La
 * vista no escribe en ninguno: su estado (LIBADM_F y el tramo) es
 * suyo y vive aquí dentro. El estado y la carga del catálogo, el
 * editor de la ficha y «Asignar desde la Biblioteca» se quedan en
 * el núcleo: son maquinaria compartida, no la vista de consulta.
 */

/* ================= BIBLIOTECA (vista propia) =================
   Nació en la corrección de la reprueba (2026-10-24) como la mesa de
   trabajo del administrador sobre el catálogo de fábrica, y la
   decisión de Ronald de esa misma noche (20:57) la hizo COMUNITARIA:
   la píldora y la vista las tienen el administrador Y el entrenador.
   - El catálogo compartido (fábrica + aportes aprobados) se busca y
     se consulta aquí; el administrador edita cualquier ficha y da de
     alta ejercicios que nacen aprobados con su firma; el entrenador
     lo consulta en lectura.
   - «Mis aportes»: los ejercicios del propio usuario con su estado;
     el autor edita y borra lo suyo en pendiente/rechazado, y al
     guardar un rechazado lo REENVÍA a revisión.
   - «Crear ejercicio» (entrenador): el mismo formulario completo del
     administrador; el aporte nace 'pendiente' con su autoría y solo
     lo ven él y el administrador hasta la aprobación.
   - La BANDEJA del administrador: los pendientes con su conteo;
     aprobar firma la decisión (approvedBy/approvedAt) y el ejercicio
     entra en el catálogo de todos (esta lista, el navegador del
     editor de planes y el catálogo del cliente, que leen de LIB);
     rechazar lo devuelve al autor con su nota suave.
   Todo ejercicio comunitario aprobado lleva en su tarjeta la marca
   «Creado por {nombre} · {fecha}»; la fábrica, sin marca. NO es el
   explorador visual del editor de planes (ese queda intacto): esto
   escribe en exercise_library, y la memoria de la sesión
   (LIB/LIB_BY_ID/LIB_OWN/LIB_PENDING) se actualiza en el acto. El
   guardado usa merge: los campos que el formulario no trae quedan
   como estaban. Las reglas del paquete son la barrera real; la
   interfaz solo ofrece lo que cada rol puede hacer. */
const LIBADM_F = { group: '', cat: '', level: '' }; // facetas de la vista (paquete de categorías): grupo (chip) + categoría + nivel
/* 665 · SELECCIÓN: el estado de la selección vive en la VISTA
   (ids en el orden en que se marcaron) y el núcleo lo lee por
   window.LIBSEL / window.LIBSELR para sus pantallas de acción
   (#sel-float) y lo limpia por window.libSelClear/libSelRClear.
   LIBSEL = ejercicios del catálogo (staff); LIBSELR = rutinas
   diarias del bloque «Rutinas» (todos los roles de la vista). */
const LIBSEL = { on: false, ids: [], moreOpen: false };
const LIBSELR = { on: false, ids: [] };
/* AUTH-592 (pliegues nº 10): estado de los tres pliegues de la
   vista — el texto explicativo fijo, la bandeja del
   administrador y «Mis aportes» nacen recogidos en su línea
   (título + nº + ›) y su estado vive en memoria de sesión,
   como los pliegues de la 589. */
let LIB592_HINT_OPEN = false;
let LIB592_TRAY_OPEN = false;
let LIB592_MINE_OPEN = false;
async function renderLibrary() {
  const sec = $('library-section'); if (!sec) return;
  /* 664 (D1): el alumno AUTÓNOMO también entra en la vista —
     pero SOLO ve el bloque «Rutinas»: todo lo de staff (cabecera
     de aportes, explicación, bandeja, buscador, chips, filtros,
     contador, catálogo y «Mis aportes») se oculta por DOM y no
     se pinta nada de ello. */
  const autonomous = ROLE !== 'administrador' && ROLE !== 'entrenador' && isAutonomousUser();
  if (ROLE !== 'administrador' && ROLE !== 'entrenador' && !autonomous) { sec.style.display = 'none'; return; }
  sec.style.display = '';
  if (autonomous) {
    const subA = $('lib-role-sub'); if (subA) subA.textContent = '';
    const hideA = (id) => { const el = $(id); if (el) el.style.display = 'none'; };
    hideA('lib-admin-new'); hideA('lib592-hint-btn'); hideA('lib-hint');
    hideA('lib-pending-box'); hideA('lib-admin-chips'); hideA('lib-admin-subchips');
    hideA('lib-admin-count'); hideA('lib-admin-list'); hideA('lib-mine-box');
    hideA('lib-sel-btn'); hideA('lib-sel-bar');
    const qA = $('lib-admin-q'); if (qA) { const cA = qA.closest('.eval-actions'); if (cA) cA.style.display = 'none'; }
    const fA = $('lib-admin-filters-btn'); if (fA) { const cF = fA.closest('.libcat-filters'); if (cF) cF.style.display = 'none'; }
    await libEnsure();
    libRenderRoutines();
    /* 655 (D3): la puerta del glosario SÍ se pinta para el
       alumno autónomo, como el bloque Rutinas: no está en la
       lista de ocultación de arriba a propósito. */
    libRenderEquipDoor();
    libRenderWeeks();
    return;
  }
  const sub = $('lib-role-sub');
  if (sub) sub.textContent = t(ROLE === 'administrador' ? 'libcom.subAdmin' : 'libcom.subTrainer');
  const hint = $('lib-hint');
  if (hint) hint.textContent = t(ROLE === 'administrador' ? 'libadm.hint' : 'libcom.hintTrainer');
  /* AUTH-592: la línea «Qué es esta vista» (botón estático de
     index.html) despliega el texto de siempre, que nace oculto.
     Se cablea una sola vez y su cara se sincroniza con el
     estado en cada apertura de la vista. */
  const hb = $('lib592-hint-btn');
  if (hb) {
    if (!hb.dataset.wired592) {
      hb.dataset.wired592 = '1';
      hb.onclick = () => {
        LIB592_HINT_OPEN = !LIB592_HINT_OPEN;
        const b = $('lib-hint'); if (b) b.style.display = LIB592_HINT_OPEN ? '' : 'none';
        hb.setAttribute('aria-expanded', LIB592_HINT_OPEN ? 'true' : 'false');
        const ch = hb.querySelector('.p569-chev'); if (ch) ch.textContent = LIB592_HINT_OPEN ? '▴' : '▾';
      };
    }
    hb.setAttribute('aria-expanded', LIB592_HINT_OPEN ? 'true' : 'false');
    const chb = hb.querySelector('.p569-chev'); if (chb) chb.textContent = LIB592_HINT_OPEN ? '▴' : '▾';
    if (hint) hint.style.display = LIB592_HINT_OPEN ? '' : 'none';
  }
  const nb = $('lib-admin-new');
  if (nb) nb.textContent = t(ROLE === 'administrador' ? 'libadm.new' : 'libcom.createBtn');
  if (nb && !nb.dataset.wired) {
    nb.dataset.wired = '1';
    nb.onclick = () => libOpenEditor(null, ROLE === 'administrador' ? 'admin' : 'mine');
  }
  const q = $('lib-admin-q');
  /* AUTH-629 (V3): el buscador repintaba la lista en CADA tecla;
     ahora espera una pausa de ~150 ms sin teclear antes de
     repintar (240 fichas: el repintado de 40 filas por tecla se
     notaba en aparatos justos). */
  if (q && !q.dataset.wired) { q.dataset.wired = '1'; let qt = 0; q.addEventListener('input', () => { if (qt) clearTimeout(qt); qt = setTimeout(() => { qt = 0; libAdminListReset(); }, 150); }); }
  /* 665: el botón «Seleccionar» de la cabecera enciende/apaga el
     modo selección del catálogo; la barra (#lib-sel-bar) la pinta
     libSelBarPaint y las filas cambian su botón «Acciones» por el
     círculo de marcado (libAdminRowHTML). */
  const sb = $('lib-sel-btn');
  if (sb && !sb.dataset.wired) {
    sb.dataset.wired = '1';
    sb.onclick = () => { if (LIBSEL.on) libSelClear(); else { LIBSEL.on = true; libSelBarPaint(); libAdminRenderList(); } };
  }
  await libEnsure();
  await exFavEnsure();   /* PAQUETE «FAVORITOS» (2026-12-04): las estrellas del catálogo nacen con el conjunto ya leído */
  LIBADM_SHOWN = LIB_CHUNK;
  libRenderRoutines();
  libRenderEquipDoor();
  libRenderWeeks();
  libRenderTray();
  libAdminRenderList();
  libRenderMine();
  libSelBarPaint();
}
/* 655 · PUERTA «CONOCE TU EQUIPO» (D3): la puerta del glosario
   vive DENTRO de esta pestaña, bajo el bloque Rutinas, como una
   línea-puerta de la casa (mismo traje .prog569-line) con la
   flecha de navegación › — no es un pliegue: su toque abre la
   pantalla propia del glosario por la puerta del núcleo
   (equipOpen, que carga la vista partida view-equip.js). La
   puerta NO se añade a la lista de ocultación del alumno
   autónomo: la ve quien puede abrir la pestaña, igual que
   Rutinas. El conteo (119) lo publica la propia vista del
   glosario en globalThis.__equipCount al cargarse; antes de la
   primera apertura la línea va sin número. Pintarla no lee
   nada ni escribe nada. */
function libRenderEquipDoor() {
  const box = $('lib-equip-box'); if (!box) return;
  const n = Number(globalThis.__equipCount || 0);
  box.innerHTML = `<button type="button" class="prog569-line equip-doorline" data-lib655-equip><span class="p569-tx">🏋️ ${esc(t('equip.title'))}${n ? ' · ' + n : ''}</span><span class="p569-chev" aria-hidden="true">›</span></button>`;
  const b = box.querySelector('[data-lib655-equip]');
  if (b) b.onclick = () => equipOpen();
}
/* BANDEJA DEL ADMINISTRADOR: los aportes en 'pendiente', con su
   conteo. Aprobar firma la decisión y el ejercicio entra en el
   catálogo de todos; rechazar se lo devuelve a su autor. */
/* TARJETA DE BIBLIOTECA CON FOTO GRANDE (2026-10-30, orden directa
   de Ronald con captura): la miniatura redonda pequeña da paso a un
   CUADRADO grande (84×84) alineado a la IZQUIERDA de la tarjeta, con
   el texto — y el botón donde la vista lo tenga — en la columna de
   su derecha. Sin foto, el cuadrado lleva la MINIATURA TEMPORAL
   del video de la ficha (puntos 94/95: la sirve el propio YouTube
   y solo aparece sin foto propia; si no carga, ytThumbErr la
   devuelve a este bloque); sin video utilizable, el bloque suave
   de la ficha (AUTH-087): mismo tamaño y posición, con la marca de
   video si la ficha lo tiene; la marca es SOLO visual (un span): el
   toque de la tarjeta sigue haciendo lo que hacía en cada vista
   (abrir la ficha en el catálogo; nada en bandeja y aportes, cuyos
   botones viven dentro de la columna). */
function libCardMediaHTML(ex) {
  if (ex.foto_url) {
    const th = libThumbSrc(ex.foto_url);
    if (th !== ex.foto_url) return `<img class="lib-thumb" src="${esc(th)}" alt="" loading="lazy" decoding="async" data-full="${esc(ex.foto_url)}" onerror="libThumbErr(this)">`;
    return `<img class="lib-thumb" src="${esc(ex.foto_url)}" alt="" loading="lazy" decoding="async">`;
  }
  const th = ytThumbOf(ex.video_youtube_url);
  if (th) return `<img class="lib-thumb" src="${esc(th)}" alt="" loading="lazy" data-yt-fb="lib" onerror="ytThumbErr(this)">`;
  return `<div class="lib-thumb lib-thumb-soft" aria-hidden="true">${ex.video_youtube_url ? `<span class="lib-thumb-play">▶</span><span class="lib-thumb-lab">${esc(t('train.lib.video'))}</span>` : `<span class="lib-thumb-glyph">🏋️</span>`}</div>`;
}
function libRenderTray() {
  const box = $('lib-pending-box'); if (!box) return;
  if (ROLE !== 'administrador' || !LIB_PENDING || !LIB_PENDING.length) { box.style.display = 'none'; box.innerHTML = ''; return; }
  box.style.display = '';
  const rows = [...LIB_PENDING].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  /* AUTH-592 (pliegues nº 10): la bandeja nace recogida en su
     línea (título + nº + ›); las filas quedan en el DOM tras
     ella y Aprobar/Rechazar funcionan igual al desplegarla. */
  box.innerHTML = `<button type="button" class="prog569-line lib592-foldline" data-lib592-tray aria-expanded="${LIB592_TRAY_OPEN ? 'true' : 'false'}"><span class="p569-tx">${esc(t('libcom.trayTitle', { n: rows.length }))}</span><span class="p569-chev" aria-hidden="true">${LIB592_TRAY_OPEN ? '▴' : '▾'}</span></button>
  <div data-lib592-tray-body${LIB592_TRAY_OPEN ? '' : ' style="display:none"'}>` + rows.map(ex => `
    <div class="user-row lib-ex-row">
      ${libCardMediaHTML(ex)}
      <div class="lib-card-main"><div><b>${esc(libNameOf(ex))}</b>${gripPendMarkHTML(ex)}<br><span class="muted">${esc(libField(ex, 'grupo_muscular'))}${(ex.equipo_es || ex.equipo_en) ? ' · ' + esc(libField(ex, 'equipo')) : ''}</span>${libByLineHTML(ex)}</div>
      <div class="user-actions"><button type="button" class="btn-primary btn-sm" data-lib-approve="${esc(ex.id)}">${esc(t('libcom.approve'))}</button><button type="button" class="btn-ghost btn-sm" data-lib-reject="${esc(ex.id)}">${esc(t('libcom.reject'))}</button></div></div>
    </div>`).join('') + `</div>`;
  const tb = box.querySelector('[data-lib592-tray]');
  if (tb) tb.onclick = () => { LIB592_TRAY_OPEN = !LIB592_TRAY_OPEN; libRenderTray(); };
  box.querySelectorAll('[data-lib-approve]').forEach(b => b.onclick = () => libDecide(b.dataset.libApprove, true));
  box.querySelectorAll('[data-lib-reject]').forEach(b => b.onclick = () => libDecide(b.dataset.libReject, false));
}
/* 664 · BLOQUE «RUTINAS» (D1): nace PLEGADO en su línea
   (patrón de pliegue de la casa, como la bandeja y «Mis
   aportes») con su conteo; al desplegar, una tarjeta por
   rutina con la foto de su primer ejercicio, su nombre y
   objetivo ya resueltos por idioma desde el núcleo
   (routinesList) y su conteo de ejercicios. El toque abre la
   pantalla propia de la rutina en el núcleo. */
let LIB664_ROUTINES_OPEN = false;
async function libRenderRoutines() {
  const box = $('lib-routines-box'); if (!box) return;
  let list = [];
  try { list = await routinesList(); } catch { list = []; }
  let h = `<button type="button" class="prog569-line lib592-foldline" data-lib664-routines aria-expanded="${LIB664_ROUTINES_OPEN ? 'true' : 'false'}"><span class="p569-tx">${esc(t('routines.title'))} · ${list.length}</span><span class="p569-chev" aria-hidden="true">${LIB664_ROUTINES_OPEN ? '▴' : '▾'}</span></button>`;
  if (LIB664_ROUTINES_OPEN) {
    /* 665: la fila de encendido del modo selección de rutinas
       (crear semana / plan directo); con el modo activo, las
       tarjetas marcan en vez de abrir y la barra va al final. */
    h += `<div class="selr-toggle-row"><button type="button" class="btn-ghost btn-sm" data-libselr-toggle>${esc(LIBSELR.on ? t('sel.cancel') : t('sel.select'))}</button>${LIBSELR.on ? `<span class="muted">${esc(t('sel.tapRoutineHint'))}</span>` : ''}</div>`;
    h += list.length ? list.map(r => {
      const marked = LIBSELR.on && LIBSELR.ids.includes(r.id);
      return `
    <div class="user-row lib-ex-row lib-card-row rtn-card${marked ? ' sel-on' : ''}" data-lib664-routine="${esc(r.id)}" role="button" tabindex="0">
      ${LIBSELR.on ? `<button type="button" class="sel-circle${marked ? ' on' : ''}" data-libselr-circle="${esc(r.id)}" aria-label="${esc(r.name)}">${marked ? '✓' : ''}</button>` : ''}
      ${(r.firstExId && LIB_BY_ID[r.firstExId]) ? libCardMediaHTML(LIB_BY_ID[r.firstExId]) : `<div class="lib-thumb lib-thumb-soft" aria-hidden="true"><span class="lib-thumb-glyph">🏋️</span></div>`}
      <div class="lib-card-main"><div><b>${esc(r.name)}</b>${r.objective ? `<br><span class="muted">${esc(r.objective)}</span>` : ''}<br><span class="muted">${esc(t('routines.exCount', { n: r.exCount }))}</span></div></div>
    </div>`;
    }).join('') : `<div class="wempty">${esc(t('routines.empty'))}</div>`;
    if (LIBSELR.on && LIBSELR.ids.length) {
      const n = LIBSELR.ids.length;
      h += `<div class="sel-bar sel-bar-routines">
        <div class="sel-bar-top"><span class="sel-bar-count">${esc(n === 1 ? t('sel.routinesSelected1') : t('sel.routinesSelectedN', { n }))}</span></div>
        <div class="sel-bar-btns">
          <button type="button" class="btn-primary" data-selr-week>${esc(t('sel.createWeek'))}</button>
          <button type="button" class="btn-ghost" data-selr-plan>${esc(t('sel.createPlanDirect'))}</button>
          <button type="button" class="btn-ghost" data-selr-cancel>${esc(t('sel.cancel'))}</button>
        </div>
      </div>`;
    }
  }
  box.innerHTML = h;
  const fb = box.querySelector('[data-lib664-routines]');
  if (fb) fb.onclick = () => { LIB664_ROUTINES_OPEN = !LIB664_ROUTINES_OPEN; libRenderRoutines(); };
  const tg = box.querySelector('[data-libselr-toggle]');
  if (tg) tg.onclick = () => { if (LIBSELR.on) libSelRClear(); else { LIBSELR.on = true; libRenderRoutines(); } };
  box.querySelectorAll('[data-libselr-circle]').forEach(b => b.onclick = e => { e.stopPropagation(); libSelRToggle(b.dataset.libselrCircle); });
  const wk = box.querySelector('[data-selr-week]'); if (wk) wk.onclick = () => selWeekCreateFromSelection();
  const pl = box.querySelector('[data-selr-plan]'); if (pl) pl.onclick = () => selPlanDirectScreen();
  const cx = box.querySelector('[data-selr-cancel]'); if (cx) cx.onclick = () => libSelRClear();
  box.querySelectorAll('[data-lib664-routine]').forEach(c => {
    const open = () => { if (LIBSELR.on) { libSelRToggle(c.dataset.lib664Routine); return; } routineScreenOpen(c.dataset.lib664Routine); };
    c.onclick = open;
    c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };
  });
}
function libSelRToggle(id) {
  const i = LIBSELR.ids.indexOf(id);
  if (i >= 0) LIBSELR.ids.splice(i, 1); else LIBSELR.ids.push(id);
  libRenderRoutines();
}
function libSelRClear() { LIBSELR.on = false; LIBSELR.ids = []; libRenderRoutines(); }

/* 665 · BLOQUE «SEMANAS»: la misma línea plegada de la casa; las
   semanas las lee del núcleo (selWeekList, con su permiso ya
   aplicado) y el toque abre la pantalla de semana del núcleo. */
let LIB665_WEEKS_OPEN = false;
async function libRenderWeeks() {
  const box = $('lib-weeks-box'); if (!box) return;
  let list = [];
  try { list = selWeekList(); } catch { list = []; }
  let h = `<button type="button" class="prog569-line lib592-foldline" data-lib665-weeks aria-expanded="${LIB665_WEEKS_OPEN ? 'true' : 'false'}"><span class="p569-tx">${esc(t('sel.weeksTitle'))} · ${list.length}</span><span class="p569-chev" aria-hidden="true">${LIB665_WEEKS_OPEN ? '▴' : '▾'}</span></button>`;
  if (LIB665_WEEKS_OPEN) {
    h += list.length ? list.map(w => {
      const nm = w['nombre_' + LANG] || w.nombre_es || w.nombre_en || '';
      const nd = (w.days || []).filter(d => d && d.rutinaId).length;
      return `
    <div class="user-row lib-ex-row lib-card-row rtn-card" data-lib665-week="${esc(w.id)}" role="button" tabindex="0">
      <div class="lib-thumb lib-thumb-soft" aria-hidden="true"><span class="lib-thumb-glyph">🗓️</span></div>
      <div class="lib-card-main"><div><b>${esc(nm)}</b><br><span class="muted">${esc(t('sel.weekDays', { n: nd }))}</span></div></div>
    </div>`;
    }).join('') : `<div class="wempty">${esc(t('sel.weekEmpty'))}</div>`;
  }
  box.innerHTML = h;
  const fb = box.querySelector('[data-lib665-weeks]');
  if (fb) fb.onclick = () => { LIB665_WEEKS_OPEN = !LIB665_WEEKS_OPEN; libRenderWeeks(); };
  box.querySelectorAll('[data-lib665-week]').forEach(c => {
    const open = () => selWeekOpen(c.dataset.lib665Week);
    c.onclick = open;
    c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } };
  });
}

/* 665 · BARRA DE SELECCIÓN DE EJERCICIOS (§3, muestra 4): vive
   sobre la lista del catálogo mientras el modo está activo —
   cancelar, conteo, las dos acciones grandes, el botón de grupo
   con su nombre por conteo (desactivado con menos de 2), el
   reparto y «Más acciones» plegado. Sus botones llaman a las
   pantallas del núcleo (#sel-float). */
function libSelBarPaint() {
  const bar = $('lib-sel-bar'); if (!bar) return;
  const btn = $('lib-sel-btn'); if (btn) btn.textContent = t(LIBSEL.on ? 'sel.cancel' : 'sel.select');
  if (!LIBSEL.on) { bar.innerHTML = ''; return; }
  const n = LIBSEL.ids.length;
  const items = LIBSEL.ids.map(id => ({ exerciseId: id, sets: '3' }));
  const isStaff = ROLE === 'entrenador' || ROLE === 'administrador';
  bar.innerHTML = `<div class="sel-bar">
    <div class="sel-bar-top">
      <button type="button" class="btn-ghost btn-sm" data-selbar-cancel>✕ ${esc(t('sel.cancel'))}</button>
      <span class="sel-bar-count">${esc(n === 1 ? t('sel.selected1') : t('sel.selectedN', { n }))}</span>
    </div>
    <p class="muted sel-bar-hint">${esc(t('sel.tapHint'))}</p>
    <div class="sel-bar-btns">
      <button type="button" class="btn-primary" data-selbar-today ${n ? '' : 'disabled'}>${esc(t('sel.addToday'))}</button>
      <button type="button" class="btn-ghost sel-btn-outline" data-selbar-routine ${n ? '' : 'disabled'}>${esc(t('sel.createRoutine', { n }))}</button>
    </div>
    <button type="button" class="btn-ghost sel-btn-group" data-selbar-group ${n >= 2 ? '' : 'disabled'}>${n >= 2 ? esc(t('sel.createGroup', { n, name: selGroupKindName(n) })) : esc(t('sel.groupNeed2'))}</button>
    ${n ? selDistHTML(items) : ''}
    <button type="button" class="prog569-line sel-more-line" data-selbar-more aria-expanded="${LIBSEL.moreOpen ? 'true' : 'false'}"><span class="p569-tx">${esc(t('sel.more'))}</span><span class="p569-chev" aria-hidden="true">${LIBSEL.moreOpen ? '▴' : '▾'}</span></button>
    ${LIBSEL.moreOpen ? `<div class="sel-more-box">
      ${isStaff ? `<button type="button" class="sel-more-opt" data-selbar-assign ${n ? '' : 'disabled'}><b>${esc(t('sel.assign'))}</b><br><span class="muted">${esc(t('sel.assignHint'))}</span></button>` : ''}
      <button type="button" class="sel-more-opt" data-selbar-existing ${n ? '' : 'disabled'}><b>${esc(t('sel.addExisting'))}</b><br><span class="muted">${esc(t('sel.addExistingHint'))}</span></button>
      <button type="button" class="sel-more-opt" data-selbar-share ${n ? '' : 'disabled'}><b>${esc(t('sel.share'))}</b><br><span class="muted">${esc(t('sel.shareHint'))}</span></button>
    </div>` : ''}
  </div>`;
  const q = (s) => bar.querySelector(s);
  q('[data-selbar-cancel]').onclick = () => libSelClear();
  q('[data-selbar-more]').onclick = () => { LIBSEL.moreOpen = !LIBSEL.moreOpen; libSelBarPaint(); };
  const wire = (s, fn) => { const b = q(s); if (b) b.onclick = fn; };
  wire('[data-selbar-today]', () => selAddToday());
  wire('[data-selbar-routine]', () => selCreateRoutineScreen());
  wire('[data-selbar-group]', () => selGroupScreen());
  wire('[data-selbar-assign]', () => selAssignScreen());
  wire('[data-selbar-existing]', () => selAddToRoutineScreen());
  wire('[data-selbar-share]', () => selShare());
}
function libSelToggle(id) {
  const i = LIBSEL.ids.indexOf(id);
  if (i >= 0) LIBSEL.ids.splice(i, 1); else LIBSEL.ids.push(id);
  libSelBarPaint();
  libAdminRenderList();
}
function libSelClear() {
  LIBSEL.on = false; LIBSEL.ids = []; LIBSEL.moreOpen = false;
  libSelBarPaint();
  libAdminRenderList();
}
async function libDecide(id, approve) {
  if (ROLE !== 'administrador') return;
  const ex = LIB_BY_ID[id]; if (!ex) return;
  const uid = auth.currentUser.uid;
  const patch = approve
    ? { estado: 'aprobado', approvedAt: serverTimestamp(), approvedBy: uid, updatedAt: serverTimestamp(), updatedBy: uid }
    : { estado: 'rechazado', updatedAt: serverTimestamp(), updatedBy: uid };
  try {
    await setDoc(doc(db, 'exercise_library', id), patch, { merge: true });
    const merged = { ...ex, estado: approve ? 'aprobado' : 'rechazado', updatedBy: uid };
    if (approve) { merged.approvedBy = uid; merged.approvedAt = new Date(); }
    libMemPut(merged);
    toast(t(approve ? 'libcom.approvedToast' : 'libcom.rejectedToast'));
    libRenderTray(); libAdminRenderList(); libRenderMine();
  } catch (e) { failToast(e); }
}
/* «MIS APORTES»: lo del propio usuario con su estado. El autor
   edita/borra lo suyo en pendiente o rechazado (las reglas ponen el
   mismo límite); lo aprobado ya es de la comunidad y aquí solo se
   muestra, con su insignia. */
function libRenderMine() {
  const box = $('lib-mine-box'); if (!box) return;
  const rows = [...(LIB_OWN || [])].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  /* AUTH-592 (pliegues nº 10): «Mis aportes» nace recogido en
     su línea (título + nº + ›), con su explicación y sus filas
     en el DOM tras ella; y cada fila lleva UN solo botón
     «Acciones» que abre la hoja de acciones (hallazgo de las
     filas del catálogo), en vez de los botones sueltos. */
  box.innerHTML = `<button type="button" class="prog569-line lib592-foldline" data-lib592-mine aria-expanded="${LIB592_MINE_OPEN ? 'true' : 'false'}"><span class="p569-tx">${esc(t('libcom.mineTitle'))} · ${rows.length}</span><span class="p569-chev" aria-hidden="true">${LIB592_MINE_OPEN ? '▴' : '▾'}</span></button>
  <div data-lib592-mine-body${LIB592_MINE_OPEN ? '' : ' style="display:none"'}>
    <p class="progress-hint">${esc(t('libcom.mineHint'))}</p>` + (rows.length ? rows.map(ex => {
    const editable = ex.estado === 'pendiente' || ex.estado === 'rechazado';
    const note = ex.estado === 'rechazado' ? `<br><span class="muted">${esc(t('libcom.rejectedNote'))}</span>`
      : ex.estado === 'pendiente' ? `<br><span class="muted">${esc(t('libcom.pendingNote'))}</span>` : '';
    return `
    <div class="user-row lib-ex-row">
      ${libCardMediaHTML(ex)}
      <div class="lib-card-main"><div><b>${esc(libNameOf(ex))}</b>${libStateBadge(ex)}${gripPendMarkHTML(ex)}<br><span class="muted">${esc(libField(ex, 'grupo_muscular'))}${(ex.equipo_es || ex.equipo_en) ? ' · ' + esc(libField(ex, 'equipo')) : ''}</span>${libByLineHTML(ex)}${note}</div>
      ${(editable && LIBADM_WRITE_ENABLED) || ex.estado === 'aprobado' ? `<div class="user-actions"><button type="button" class="btn-ghost btn-sm lib592-actbtn" data-lib592-mine-actions="${esc(ex.id)}">${esc(t('lib592.actions'))}</button></div>` : ''}</div>
    </div>`;
  }).join('') : `<div class="wempty">${esc(t('libcom.mineEmpty'))}</div>`) + `</div>`;
  const mb = box.querySelector('[data-lib592-mine]');
  if (mb) mb.onclick = () => { LIB592_MINE_OPEN = !LIB592_MINE_OPEN; libRenderMine(); };
  box.querySelectorAll('[data-lib592-mine-actions]').forEach(b => b.onclick = () => libRowActionsOpen(b.dataset.lib592MineActions, 'mine'));
}
async function libDeleteOwn(id) {
  const ex = LIB_BY_ID[id]; if (!ex) return;
  if (ex.createdBy !== auth.currentUser.uid) return;
  if (!window.confirm(t('libcom.delConfirm'))) return;
  try {
    await deleteDoc(doc(db, 'exercise_library', id));
    libMemDrop(id);
    toast(t('libcom.deletedToast'));
    libRenderMine(); libAdminRenderList(); libRenderTray();
  } catch (e) { failToast(e); }
}
function libAdminFiltered() {
  if (LIB_STATE !== 'ok' || !LIB) return [];
  const q = libNorm(($('lib-admin-q') || {}).value || '').trim();
  const all = [...LIB].sort((a, b) => String(a.id).localeCompare(String(b.id)));
  if (!q) return all;
  const terms = q.split(/\s+/);
  const hits = all.filter(ex => terms.every(tm => libNorm([ex.nombre_es, ex.nombre_en, ex.grupo_muscular_es, ex.grupo_muscular_en, ex.equipo_es, ex.equipo_en, ex.id].join(' ')).includes(tm)));
  /* FAVORITOS PRIMERO al buscar (paquete «Favoritos»,
     2026-12-04): partición estable sobre el orden de siempre;
     sin texto buscado la lista no se reordena. */
  return exFavFirst(hits, ex => ex.id);
}
/* La búsqueda primero (libAdminFiltered); encima, las facetas. Con
   ignore se obtiene el contexto de conteo de una faceta (los chips
   cuentan sin el grupo; cada selector no se filtra a sí mismo). */
function libAdminFaceted(ignore) {
  let rows = libAdminFiltered();
  if (ignore !== 'cat' && LIBADM_F.cat) rows = rows.filter(ex => libFacetKey(ex, 'categoria') === LIBADM_F.cat);
  if (ignore !== 'level' && LIBADM_F.level) rows = rows.filter(ex => libFacetKey(ex, 'nivel') === LIBADM_F.level);
  if (ignore !== 'group' && LIBADM_F.group) rows = rows.filter(ex => libGroupSelMatch(libGroupKey(ex), LIBADM_F.group));
  return rows;
}
function libAdminRowHTML(ex) {
  /* 665: con el modo selección activo, la fila cambia su botón
     «Acciones» por el círculo de marcado de 44 px y la tarjeta
     marcada lleva su tinte; el toque en la tarjeta marca y
     desmarca (el oyente delegado de la lista lo resuelve). */
  if (LIBSEL.on) {
    const marked = LIBSEL.ids.includes(ex.id);
    return `
    <div class="user-row lib-ex-row lib-card-row${marked ? ' sel-on' : ''}" data-lib-card="${esc(ex.id)}">
      <button type="button" class="sel-circle${marked ? ' on' : ''}" data-libsel-circle="${esc(ex.id)}" aria-label="${esc(libNameOf(ex))}">${marked ? '✓' : ''}</button>
      ${libCardMediaHTML(ex)}
      <div class="lib-card-main"><div><b>${esc(libNameOf(ex))}</b>${gripPendMarkHTML(ex)} <span class="muted">${esc(ex.id)}</span><br><span class="muted">${esc(libField(ex, 'grupo_muscular'))}${(ex.equipo_es || ex.equipo_en) ? ' · ' + esc(libField(ex, 'equipo')) : ''}</span>${libByLineHTML(ex)}</div></div>
    </div>`;
  }
  return `
    <div class="user-row lib-ex-row lib-card-row" data-lib-card="${esc(ex.id)}">
      ${libCardMediaHTML(ex)}
      <div class="lib-card-main"><div><b>${esc(libNameOf(ex))}</b>${gripPendMarkHTML(ex)} <span class="muted">${esc(ex.id)}</span><br><span class="muted">${esc(libField(ex, 'grupo_muscular'))}${(ex.equipo_es || ex.equipo_en) ? ' · ' + esc(libField(ex, 'equipo')) : ''}</span>${libByLineHTML(ex)}</div>
      <div class="user-actions">${favStarBtnHTML(ex.id)}<button type="button" class="btn-ghost btn-sm lib592-actbtn" data-lib592-actions="${esc(ex.id)}">${esc(t('lib592.actions'))}</button></div></div>
    </div>`;
}
/* AUTH-592 (pliegues nº 10): la cara del botón ÚNICO «Filtros»
   del catálogo — se repinta con cada pintado de la lista, como
   antes las caras de los dos botones de facetas —: la etiqueta
   «Filtros», el valor con lo elegido (o «Todos») y el tinte de
   filtro activo. Su toque abre la hoja de filtros en su modo
   puerta (una por faceta), y cada puerta abre la hoja de
   opciones de siempre de esa faceta. La fila de chips de
   grupos NO se tocó en aquel paquete: su rediseño llegó con
   el del selector (2026-11-24) — libChipsHTML enseña los 8
   grupos de primer nivel con «Piernas» agregado y, con
   Piernas o uno de sus puntos elegido, la fila de sus puntos.
   El nombre histórico libAdminFacetBtns SE QUEDA a propósito:
   los extractores de los arneses de regresión (la lista fija
   del parche-587) lo buscan por nombre en esta vista. */
function libAdminFacetBtns() {
  const btn = $('lib-admin-filters-btn'); if (!btn) return;
  libFacetBtnWire(btn, () => libAdminFiltersOpen());
  const cat = LIBADM_F.cat ? libFacetValueLabel('categoria', LIB_CAT_ORDER, t('libcat.allCategories'), LIBADM_F.cat) : '';
  const lvl = LIBADM_F.level ? libFacetValueLabel('nivel', LIB_LEVEL_ORDER, t('libcat.allLevels'), LIBADM_F.level) : '';
  libFacetBtnFace(btn, 'lib592.filters', [cat, lvl].filter(Boolean).join(' · ') || t('lib592.filtersNone'), !!(cat || lvl));
}
function libAdminFiltersOpen() {
  libFacetSheetOpen({
    mode: 'home', title: t('lib592.filters'), sub: t('lib592.filtersHint'),
    doors: [
      { label: t('libcat.category'), value: libFacetValueLabel('categoria', LIB_CAT_ORDER, t('libcat.allCategories'), LIBADM_F.cat), open: () => libAdminFacetOpen('cat') },
      { label: t('libcat.level'), value: libFacetValueLabel('nivel', LIB_LEVEL_ORDER, t('libcat.allLevels'), LIBADM_F.level), open: () => libAdminFacetOpen('level') },
    ]
  });
}
/* AUTH-592 (pliegues nº 10): la hoja de ACCIONES de una fila —
   un solo botón por fila abre su pantalla con lo que la fila
   puede hacer según su contexto: en el catálogo, Asignar y (el
   administrador con escritura) Editar; en «Mis aportes»,
   Asignar si está aprobado y Editar/Borrar si es del autor y
   sigue pendiente o rechazado — las mismas puertas que ponían
   los botones sueltos de antes. La hoja es la #libact-float
   estática de index.html, hermana de #libf-float. */
function libRowActionsOpen(id, ctx) {
  const ex = LIB_BY_ID[id]; if (!ex) return;
  const fl = $('libact-float'); if (!fl) return;
  const title = $('libact-title'); if (title) title.textContent = libNameOf(ex);
  const sub = $('libact-sub'); if (sub) sub.textContent = [ex.id, libField(ex, 'grupo_muscular'), libField(ex, 'equipo')].filter(Boolean).join(' · ');
  const body = $('libact-body'); if (!body) return;
  const opts = [];
  if (ctx === 'admin') {
    opts.push({ key: 'assign', label: t('lib.assign.btn') });
    if (ROLE === 'administrador' && LIBADM_WRITE_ENABLED) opts.push({ key: 'edit', label: t('libadm.edit') });
  } else {
    if (ex.estado === 'aprobado') opts.push({ key: 'assign', label: t('lib.assign.btn') });
    if ((ex.estado === 'pendiente' || ex.estado === 'rechazado') && LIBADM_WRITE_ENABLED) { opts.push({ key: 'edit', label: t('libadm.edit') }); opts.push({ key: 'del', label: t('libcom.del') }); }
  }
  body.innerHTML = opts.map(o => `<button type="button" class="libf-opt" data-libact="${o.key}"><span>${esc(o.label)}</span><span class="libf-chev">›</span></button>`).join('');
  body.querySelectorAll('[data-libact]').forEach(b => b.onclick = () => {
    const k = b.dataset.libact;
    libRowActionsClose();
    if (k === 'assign') libAssignOpen(id);
    else if (k === 'edit') libOpenEditor(id, ctx);
    else if (k === 'del') libDeleteOwn(id);
  });
  const bd = $('libact-backdrop'); if (bd) bd.style.display = '';
  fl.style.display = '';
  try { coverSync(); } catch {}
}
function libRowActionsClose() {
  const bd = $('libact-backdrop'); if (bd) bd.style.display = 'none';
  const fl = $('libact-float'); if (fl) fl.style.display = 'none';
  try { coverSync(); } catch {}
}
(function libactWireSheet() {
  const c = $('libact-close'); if (c) c.onclick = libRowActionsClose;
  const bd = $('libact-backdrop'); if (bd) bd.onclick = libRowActionsClose;
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const f = $('libact-float');
    if (f && f.style.display !== 'none') libRowActionsClose();
  });
})();
function libAdminRenderList() {
  const box = $('lib-admin-list'); if (!box) return;
  const cnt = $('lib-admin-count');
  const chipsBox = $('lib-admin-chips');
  if (LIB_STATE !== 'ok') { box.innerHTML = `<div class="wempty">${esc(t('train.lib.unavailable'))}</div>`; if (cnt) cnt.textContent = ''; if (chipsBox) chipsBox.innerHTML = ''; const subBox0 = $('lib-admin-subchips'); if (subBox0) subBox0.innerHTML = ''; return; }
  if (chipsBox) {
    const ctx = libAdminFaceted('group');
    const counts = libGroupCounts(ctx);
    chipsBox.innerHTML = libChipsHTML(counts, ctx.length, LIBADM_F.group);
    libWireChips(chipsBox, k => { LIBADM_F.group = k; libAdminListReset(); });
    /* REDISEÑO DEL SELECTOR (2026-11-24): la fila de puntos
       del supergrupo elegido («Piernas»), en su contenedor
       hermano — afinar al punto sin perder el grupo grande. */
    const subBox = $('lib-admin-subchips');
    if (subBox) {
      subBox.innerHTML = libSubChipsHTML(counts, LIBADM_F.group);
      libWireChips(subBox, k => { LIBADM_F.group = k; libAdminListReset(); });
    }
  }
  libAdminFacetBtns();
  const rows = libAdminFaceted();
  if (cnt) cnt.textContent = t('libadm.count', { n: rows.length });
  const gateNote = LIBADM_WRITE_ENABLED ? '' : `<div class="wempty">${esc(t('libadm.readonlyNote'))}</div>`;
  box.innerHTML = gateNote + (rows.length ? libAdminChunkHTML(rows, 0, LIBADM_SHOWN) + libAdminMoreHTML(rows.length) : `<div class="wempty">${esc(t('libadm.empty'))}</div>`);
  libAdminWireRows(box);
  libAdminWireMore(box);
  /* LA FICHA DESDE LA BIBLIOTECA (D6, 2026-10-30): tocar el cuerpo
     de una fila del catálogo (fuera de sus botones) abre la ficha
     del ejercicio en solo lectura. Delegación ÚNICA sobre el
     contenedor: sobrevive a los re-pintados de la lista (filtros,
     «mostrar más») sin duplicar escuchas. */
  if (!box.dataset.cardWired) {
    box.dataset.cardWired = '1';
    box.addEventListener('click', e => {
      if (e.target.closest('button, a, input, select, textarea, label')) return;
      const row = e.target.closest('[data-lib-card]');
      if (!row) return;
      /* 665: en modo selección, el toque en la tarjeta marca o
         desmarca en vez de abrir la ficha. */
      if (LIBSEL.on) { libSelToggle(row.dataset.libCard); return; }
      libCardOpen(row.dataset.libCard);
    });
  }
}
/* Las dos puertas de la hoja: el contexto de conteo es el de
   cada superficie sin la propia faceta (libAdminFaceted /
   vizFiltered con ignore), como contaban los chips. */
function libAdminFacetOpen(facet) {
  const isCat = facet === 'cat';
  const base = isCat ? 'categoria' : 'nivel';
  const order = isCat ? LIB_CAT_ORDER : LIB_LEVEL_ORDER;
  const c = libFacetCounted(libAdminFaceted(facet), base, order);
  libFacetSheetOpen({
    title: t(isCat ? 'libcat.category' : 'libcat.level'),
    allLabel: t(isCat ? 'libcat.allCategories' : 'libcat.allLevels'),
    total: c.total, options: c.options,
    current: isCat ? LIBADM_F.cat : LIBADM_F.level,
    onPick: key => { if (isCat) LIBADM_F.cat = key; else LIBADM_F.level = key; libAdminListReset(); }
  });
}
/* PINTADO POR TRAMOS DEL CATÁLOGO (P6, clase C3 de la auditoría
   de repintado): la lista pinta LIB_CHUNK filas y un botón
   «Mostrar más (quedan {n})» — el marcado y la clave de Recetas
   (.rcp-more + recipes.moreBtn) —; cada toque AÑADE el tramo
   siguiente sin tocar los nodos ya pintados. El tramo se
   reinicia cuando cambia el contexto (abrir la vista, buscar,
   chip de grupo, faceta): libAdminListReset es esa puerta; las
   repintadas por decisión de la bandeja, borrado propio o
   guardado de ficha llaman a libAdminRenderList a secas y
   conservan el tramo abierto. */
const LIB_CHUNK = 40;
let LIBADM_SHOWN = LIB_CHUNK;
function libAdminListReset() { LIBADM_SHOWN = LIB_CHUNK; libAdminRenderList(); }
/* El HTML de las filas [from, to) de la lista filtrada, con la
   cabecera de cada sección SOLO si su primera fila cae dentro
   del tramo (la cabecera dice el total de la sección, como
   siempre). */
function libAdminChunkHTML(rows, from, to) {
  let idx = 0, html = '';
  for (const sec of libSections(rows)) {
    const start = idx, end = idx + sec.items.length; idx = end;
    const a = Math.max(from, start), b = Math.min(to, end);
    if (a >= b) continue;
    if (a === start) html += `<div class="libcat-sec">${esc(sec.label)} <span class="libcat-sec-n">${sec.items.length}</span></div>`;
    html += sec.items.slice(a - start, b - start).map(libAdminRowHTML).join('');
  }
  return html;
}
function libAdminMoreHTML(total) {
  return LIBADM_SHOWN < total ? `<div class="rcp-more lib-more-wrap"><button type="button" class="btn-secondary" data-lib-more="1">${esc(t('recipes.moreBtn', { n: total - LIBADM_SHOWN }))}</button></div>` : '';
}
function libAdminWireRows(scope) {
  /* AUTH-592: la fila ya no lleva botones sueltos de Editar ni
     de Asignar (Asignar lo cogía un oyente delegado del núcleo
     sobre [data-lib-assign], que queda sin elementos) — su
     botón «Acciones» abre la hoja de acciones de la fila. */
  scope.querySelectorAll('[data-lib592-actions]').forEach(b => b.onclick = () => libRowActionsOpen(b.dataset.lib592Actions, 'admin'));
  /* 665: el círculo de marcado de cada fila en modo selección. */
  scope.querySelectorAll('[data-libsel-circle]').forEach(b => b.onclick = e => { e.stopPropagation(); libSelToggle(b.dataset.libselCircle); });
  /* PAQUETE «FAVORITOS» (2026-12-04): la estrella de la fila —
     es un botón, así que la delegación de apertura de la ficha
     la ignora, como a «Acciones»; su toque solo marca. */
  scope.querySelectorAll('[data-fav-star]').forEach(b => b.onclick = e => { e.stopPropagation(); exFavToggle(b.dataset.favStar); });
}
function libAdminWireMore(box) {
  box.querySelectorAll('[data-lib-more]').forEach(b => b.onclick = () => libAdminShowMore());
}
/* «Ver más»: nace SOLO el tramo nuevo y se inserta antes del
   botón; las tarjetas ya pintadas conservan su nodo byte a byte
   y el desplazamiento no se mueve. El botón se repinta a sí
   mismo: su etiqueta ES su estado (cuántas quedan), como el
   botón «ver más» de Recetas. */
function libAdminShowMore() {
  const box = $('lib-admin-list'); if (!box) return;
  const rows = libAdminFaceted();
  const from = Math.min(LIBADM_SHOWN, rows.length);
  LIBADM_SHOWN = Math.min(rows.length, LIBADM_SHOWN + LIB_CHUNK);
  if (LIBADM_SHOWN <= from) return;
  const wrap = box.querySelector('.lib-more-wrap');
  const tmp = document.createElement('div');
  tmp.innerHTML = libAdminChunkHTML(rows, from, LIBADM_SHOWN);
  const frag = document.createDocumentFragment();
  while (tmp.firstChild) frag.appendChild(tmp.firstChild);
  if (wrap) box.insertBefore(frag, wrap); else box.appendChild(frag);
  libAdminWireRows(box);
  if (wrap) { wrap.outerHTML = libAdminMoreHTML(rows.length); libAdminWireMore(box); }
}

/* El repintado de la vista que el núcleo invoca por su puerta
   (libViewRepaint): la revalidación del catálogo con la sección
   visible y el guardado de una ficha repintan bandeja, lista y
   aportes, como hacían las tres llamadas directas de antes. */
function libViewRepaint() { libRenderRoutines(); libRenderEquipDoor(); libRenderWeeks(); libRenderTray(); libAdminRenderList(); libRenderMine(); libSelBarPaint(); }

/* 665: puentes de la selección para el núcleo — su estado
   (window.LIBSEL/LIBSELR, objetos vivos que la vista muta) y sus
   dos limpiezas, que las pantallas del núcleo llaman al terminar
   una acción; libRenderWeeks la repinta el renombrado de semana. */
window.LIBSEL = LIBSEL;
window.LIBSELR = LIBSELR;
window.libSelClear = libSelClear;
window.libSelRClear = libSelRClear;
window.libRenderWeeks = libRenderWeeks;

/* Únicas exportaciones de la vista: las dos puertas que el núcleo
   conoce (renderLibrary para switchTab y libViewRepaint para la
   revalidación del catálogo y el guardado de fichas). */
export { renderLibrary, libViewRepaint };
