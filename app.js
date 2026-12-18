// ===== Racha: lógica de la app =====

// Clave con la que se guarda todo en localStorage
const CLAVE_GUARDADO = 'racha-habitos';

// Referencias a elementos de la página
const formulario = document.getElementById('form-habito');
const campoNombre = document.getElementById('nombre-habito');
const lista = document.getElementById('lista-habitos');
const titulo = document.getElementById('fecha-hoy');

// Lista de hábitos: { id, nombre, emoji, fechas: ['2026-12-18', ...] }
let habitos = cargar();

// ----- Guardar y cargar -----

function cargar() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE_GUARDADO));
    return Array.isArray(datos) ? datos : [];
  } catch (error) {
    // Si los datos están dañados, empezamos con la lista vacía
    return [];
  }
}

function guardar() {
  try {
    localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(habitos));
  } catch (error) {
    alert('No se pudo guardar en este navegador.');
  }
}

// ----- Fechas -----

// Devuelve la fecha como texto AAAA-MM-DD con la hora local (no UTC)
function claveFecha(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');
  return fecha.getFullYear() + '-' + mes + '-' + dia;
}

function hoy() {
  return claveFecha(new Date());
}

// Muestra la fecha de hoy en el título
function pintarFecha() {
  const texto = new Date().toLocaleDateString('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
  // Solo la primera letra en mayúscula: "Viernes, 18 de diciembre"
  titulo.textContent = texto.charAt(0).toUpperCase() + texto.slice(1);
}

// ----- Racha -----

// Cuenta los días seguidos terminando hoy (o ayer, si hoy aún no se marcó)
function calcularRacha(fechas) {
  const marcadas = new Set(fechas);
  const dia = new Date();
  if (!marcadas.has(claveFecha(dia))) {
    dia.setDate(dia.getDate() - 1);
  }
  let racha = 0;
  while (marcadas.has(claveFecha(dia))) {
    racha++;
    dia.setDate(dia.getDate() - 1);
  }
  return racha;
}

// ----- Dibujar la lista -----

function crearTarjeta(habito) {
  const hechoHoy = habito.fechas.includes(hoy());
  const racha = calcularRacha(habito.fechas);

  const tarjeta = document.createElement('li');
  tarjeta.className = 'tarjeta';
  tarjeta.dataset.id = habito.id;

  // Cabecera: emoji, nombre y contador de racha
  const cabecera = document.createElement('div');
  cabecera.className = 'tarjeta-cabecera';

  const emoji = document.createElement('span');
  emoji.className = 'tarjeta-emoji';
  emoji.setAttribute('aria-hidden', 'true');
  emoji.textContent = habito.emoji;

  const nombre = document.createElement('h3');
  nombre.className = 'tarjeta-nombre';
  nombre.textContent = habito.nombre;

  const contador = document.createElement('p');
  contador.className = 'racha';
  const numero = document.createElement('span');
  numero.className = 'racha-numero';
  numero.textContent = racha;
  contador.append(numero, racha === 1 ? ' día' : ' días');

  cabecera.append(emoji, nombre, contador);

  // Botón grande de marcar o desmarcar hoy
  const marcar = document.createElement('button');
  marcar.type = 'button';
  marcar.className = 'boton boton-marcar' + (hechoHoy ? ' hecho' : '');
  marcar.dataset.accion = 'marcar';
  marcar.setAttribute('aria-pressed', hechoHoy);
  marcar.textContent = hechoHoy ? '¡Hecho hoy! ✓' : 'Marcar hoy';

  // Botón para borrar el hábito
  const borrar = document.createElement('button');
  borrar.type = 'button';
  borrar.className = 'boton-borrar';
  borrar.dataset.accion = 'borrar';
  borrar.textContent = 'Borrar';
  borrar.setAttribute('aria-label', 'Borrar el hábito ' + habito.nombre);

  tarjeta.append(cabecera, marcar, borrar);
  return tarjeta;
}

function pintar() {
  lista.replaceChildren();

  // Mensaje cuando no hay hábitos
  if (habitos.length === 0) {
    const vacio = document.createElement('li');
    vacio.className = 'vacio';
    vacio.textContent = 'Todavía no tienes hábitos. ¡Añade el primero arriba!';
    lista.append(vacio);
    return;
  }

  habitos.forEach(function (habito) {
    lista.append(crearTarjeta(habito));
  });
}

// ----- Acciones -----

function anadirHabito(nombre, emoji) {
  habitos.push({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    nombre: nombre,
    emoji: emoji,
    fechas: []
  });
  guardar();
  pintar();
}

// Indica si todos los hábitos (y hay al menos uno) están hechos hoy
function todosHechosHoy() {
  const fecha = hoy();
  return habitos.length > 0 && habitos.every(function (h) {
    return h.fechas.includes(fecha);
  });
}

// ----- Celebración con confeti -----

const COLORES_CONFETI = ['#d9480f', '#f59f00', '#2f9e5b', '#1c7ed6', '#d6336c', '#7048e8'];

function celebrar() {
  // Quita una celebración anterior si sigue en pantalla
  document.querySelectorAll('.confeti, .celebracion').forEach(function (el) {
    el.remove();
  });

  const aviso = document.createElement('div');
  aviso.className = 'celebracion';
  aviso.setAttribute('role', 'status');
  aviso.textContent = '🎉 ¡Todos los hábitos de hoy hechos!';

  const confeti = document.createElement('div');
  confeti.className = 'confeti';
  confeti.setAttribute('aria-hidden', 'true');

  // Si la persona prefiere menos movimiento, solo se muestra el mensaje
  const sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!sinMovimiento) {
    for (let i = 0; i < 70; i++) {
      const pieza = document.createElement('span');
      pieza.className = 'confeti-pieza';
      pieza.style.left = Math.random() * 100 + '%';
      pieza.style.width = 6 + Math.random() * 6 + 'px';
      pieza.style.height = 10 + Math.random() * 6 + 'px';
      pieza.style.background = COLORES_CONFETI[i % COLORES_CONFETI.length];
      pieza.style.borderRadius = Math.random() < 0.3 ? '50%' : '2px';
      pieza.style.animationDuration = 2.5 + Math.random() * 2 + 's';
      pieza.style.animationDelay = Math.random() * 0.6 + 's';
      pieza.style.setProperty('--deriva', Math.random() * 160 - 80 + 'px');
      pieza.style.setProperty('--giro', 360 + Math.random() * 720 + 'deg');
      confeti.append(pieza);
    }
  }

  document.body.append(confeti, aviso);

  // Se quita sola cuando termina
  setTimeout(function () {
    confeti.remove();
    aviso.remove();
  }, 5500);
}

// Si hoy está marcado lo quita; si no, lo añade
function alternarHoy(habito) {
  const estabanTodos = todosHechosHoy();
  const fecha = hoy();
  if (habito.fechas.includes(fecha)) {
    habito.fechas = habito.fechas.filter(function (f) {
      return f !== fecha;
    });
  } else {
    habito.fechas.push(fecha);
    habito.fechas.sort();
  }
  guardar();
  pintar();

  // Celebra solo al completar el último hábito pendiente de hoy
  if (!estabanTodos && todosHechosHoy()) {
    celebrar();
  }
}

function borrarHabito(habito) {
  if (!confirm('¿Borrar "' + habito.nombre + '" y toda su racha?')) {
    return;
  }
  habitos = habitos.filter(function (h) {
    return h.id !== habito.id;
  });
  guardar();
  pintar();
}

// ----- Eventos -----

// Enviar el formulario: añade el hábito
formulario.addEventListener('submit', function (evento) {
  evento.preventDefault();
  const nombre = campoNombre.value.trim();
  if (nombre === '') {
    campoNombre.focus();
    return;
  }
  const emoji = formulario.elements['emoji'].value;
  anadirHabito(nombre, emoji);
  formulario.reset(); // vuelve a dejar el primer emoji marcado
  campoNombre.focus();
});

// Clics en las tarjetas (marcar o borrar)
lista.addEventListener('click', function (evento) {
  const boton = evento.target.closest('button[data-accion]');
  if (!boton) return;
  const tarjeta = boton.closest('.tarjeta');
  const habito = habitos.find(function (h) {
    return h.id === tarjeta.dataset.id;
  });
  if (!habito) return;

  if (boton.dataset.accion === 'marcar') {
    alternarHoy(habito);
  } else if (boton.dataset.accion === 'borrar') {
    borrarHabito(habito);
  }
});

// Si vuelves a la pestaña otro día, se actualiza la fecha y las rachas
document.addEventListener('visibilitychange', function () {
  if (!document.hidden) {
    pintarFecha();
    pintar();
  }
});

// ----- Inicio -----
pintarFecha();
pintar();
