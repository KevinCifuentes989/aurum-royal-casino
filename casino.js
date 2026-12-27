// ===== SISTEMA COMPARTIDO DEL CASINO =====

const API_URL = 'http://localhost:3000/api';

function getUsuarios(){
  return JSON.parse(localStorage.getItem('usuarios') || '[]');
}
function guardarUsuarios(arr){
  localStorage.setItem('usuarios', JSON.stringify(arr));
}
function registrarUsuario(usuario, correo, contrasena){
  usuario = usuario.trim().toLowerCase();
  correo = correo.trim().toLowerCase();
  const usuarios = getUsuarios();
  if(!usuario || !correo || !contrasena) return {ok:false, msg:'Completa todos los campos.'};
  if(usuarios.find(u => u.usuario === usuario)) return {ok:false, msg:'Ese nombre de usuario ya existe.'};
  if(usuarios.find(u => u.correo === correo)) return {ok:false, msg:'Ese correo ya está registrado.'};
  usuarios.push({usuario, correo, contrasena});
  guardarUsuarios(usuarios);
  return {ok:true};
}
function iniciarSesion(usuario, contrasena){
  usuario = usuario.trim().toLowerCase();
  const u = getUsuarios().find(u => u.usuario === usuario && u.contrasena === contrasena);
  if(!u) return false;
  localStorage.setItem('usuarioActual', usuario);
  return true;
}
function usuarioActual(){
  return localStorage.getItem('usuarioActual');
}
function requiereLogin(){
  if(!usuarioActual()){
    window.location.href = 'acceso.html';
  }
}
function cerrarSesion(){
  localStorage.removeItem('usuarioActual');
  window.location.href = 'acceso.html';
}
function clave(base){
  return base + '_' + usuarioActual();
}

function formatoCOP(valor){
  return new Intl.NumberFormat('es-CO', {
    style: 'currency', currency: 'COP', maximumFractionDigits: 0
  }).format(Math.round(Number(valor) || 0));
}

function getSaldo(){
  const u = usuarioActual();
  if(!u) return 0;
  const cached = localStorage.getItem(clave('puntos'));
  return cached !== null ? Number(cached) : 1000;
}
function setSaldo(valor){
  const u = usuarioActual();
  if(!u) return;
  localStorage.setItem(clave('puntos'), Math.max(0, Math.floor(Number(valor) || 0)));
}
function sumarSaldo(cantidad){
  setSaldo(getSaldo() + Number(cantidad || 0));
}
function depositar(monto){
  if(!monto || monto <= 0) return false;
  sumarSaldo(monto);
  agregarHistorial('Depósito', 0, 'Depósito', monto);
  return true;
}
function retirarPuntos(monto){
  if(!monto || monto <= 0 || monto > getSaldo()) return false;
  sumarSaldo(-monto);
  agregarHistorial('Retiro', 0, 'Retiro', -monto);
  return true;
}

function getXP(){ return Number(localStorage.getItem(clave('xp'))) || 0; }
function getNivel(){ return Math.floor(getXP() / 100) + 1; }
function xpParaSiguienteNivel(){ return getXP() % 100; }
function ganarXP(cantidad){
  const antes = getNivel();
  localStorage.setItem(clave('xp'), getXP() + Number(cantidad || 0));
  return getNivel() > antes;
}

function agregarHistorial(juego, apuesta, resultado, ganancia){
  const historial = JSON.parse(localStorage.getItem(clave('historial')) || '[]');
  historial.unshift({
    juego, apuesta, resultado, ganancia,
    fecha: new Date().toLocaleString('es-CO', {hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})
  });
  if(historial.length > 50) historial.pop();
  localStorage.setItem(clave('historial'), JSON.stringify(historial));
}
function getHistorial(){
  return JSON.parse(localStorage.getItem(clave('historial')) || '[]');
}

const PREGUNTAS_TRIVIA = [
  { pregunta: "¿Cuál es la capital de Colombia?", opciones: ["Medellín","Bogotá","Cali","Cartagena"], correcta: 1 },
  { pregunta: "¿En qué año se independizó Colombia de España?", opciones: ["1810","1819","1830","1800"], correcta: 0 },
  { pregunta: "¿Cuál es el río más largo de Colombia?", opciones: ["Cauca","Atrato","Magdalena","Meta"], correcta: 2 },
  { pregunta: "¿Qué escritor colombiano ganó el Premio Nobel de Literatura?", opciones: ["Álvaro Mutis","Gabriel García Márquez","Jorge Isaacs","Fernando Vallejo"], correcta: 1 },
  { pregunta: "¿Cuál es el departamento colombiano más grande en extensión?", opciones: ["Antioquia","Meta","Amazonas","Vichada"], correcta: 2 },
  { pregunta: "¿Cómo se llama la moneda oficial de Colombia?", opciones: ["Peso colombiano","Bolívar","Sol","Real"], correcta: 0 },
  { pregunta: "¿Qué ciudad colombiana es conocida como la 'Capital de la Salsa'?", opciones: ["Barranquilla","Cali","Cartagena","Bucaramanga"], correcta: 1 },
  { pregunta: "¿Cuál de estas es una bebida típica colombiana hecha de maíz fermentado?", opciones: ["Chicha","Horchata","Atole","Pulque"], correcta: 0 },
  { pregunta: "¿En qué región de Colombia se encuentra el Parque Tayrona?", opciones: ["Andina","Caribe","Pacífica","Orinoquía"], correcta: 1 },
  { pregunta: "¿Qué animal aparece en el escudo de Colombia junto al cóndor?", opciones: ["Jaguar","Águila","Ninguno, solo el cóndor","León"], correcta: 2 },
  { pregunta: "¿Cuál es el deporte más popular en Colombia?", opciones: ["Béisbol","Fútbol","Baloncesto","Ciclismo"], correcta: 1 },
  { pregunta: "¿Qué famoso festival se celebra cada año en Barranquilla?", opciones: ["Feria de las Flores","Carnaval de Barranquilla","Festival Vallenato","Rock al Parque"], correcta: 1 },
  { pregunta: "¿Cuál es la fruta exótica típica de Colombia con cáscara amarilla espinosa?", opciones: ["Lulo","Uchuva","Pitahaya","Granadilla"], correcta: 2 },
  { pregunta: "¿Qué ciudad colombiana es famosa por la Feria de las Flores?", opciones: ["Medellín","Cali","Bogotá","Manizales"], correcta: 0 },
  { pregunta: "¿Cuál es el punto más alto de Colombia?", opciones: ["Nevado del Ruiz","Pico Cristóbal Colón","Volcán Galeras","Nevado del Huila"], correcta: 1 },
  { pregunta: "¿Cuál es el océano más grande del mundo?", opciones: ["Atlántico","Índico","Pacífico","Ártico"], correcta: 2 },
  { pregunta: "¿Cuál es el río más largo del mundo?", opciones: ["Nilo","Amazonas","Yangtsé","Misisipi"], correcta: 1 },
  { pregunta: "¿Cuál es la capital de Australia?", opciones: ["Sídney","Melbourne","Canberra","Perth"], correcta: 2 },
  { pregunta: "¿Cuál es el desierto más grande del mundo?", opciones: ["Sahara","Gobi","Antártico","Atacama"], correcta: 2 },
  { pregunta: "¿Qué país tiene más habitantes en el mundo?", opciones: ["China","India","Estados Unidos","Indonesia"], correcta: 1 },
  { pregunta: "¿Cuál es el país más pequeño del mundo?", opciones: ["Mónaco","San Marino","Vaticano","Liechtenstein"], correcta: 2 },
  { pregunta: "¿En qué continente está Egipto?", opciones: ["Asia","África","Europa","Oceanía"], correcta: 1 },
  { pregunta: "¿Cuál es el planeta más grande del sistema solar?", opciones: ["Tierra","Júpiter","Saturno","Marte"], correcta: 1 },
  { pregunta: "¿Cuántos huesos tiene el cuerpo humano adulto?", opciones: ["186","206","250","150"], correcta: 1 },
  { pregunta: "¿Qué gas respiramos principalmente del aire?", opciones: ["Oxígeno","Nitrógeno","Dióxido de carbono","Hidrógeno"], correcta: 1 },
  { pregunta: "¿Cuál es el metal más abundante en la corteza terrestre?", opciones: ["Hierro","Aluminio","Cobre","Oro"], correcta: 1 },
  { pregunta: "¿Cuál es el órgano más grande del cuerpo humano?", opciones: ["Hígado","Piel","Pulmones","Cerebro"], correcta: 1 },
  { pregunta: "¿Cuántos corazones tiene un pulpo?", opciones: ["1","2","3","4"], correcta: 2 },
  { pregunta: "¿A qué velocidad viaja la luz aproximadamente?", opciones: ["300.000 km/s","150.000 km/s","1.000.000 km/s","30.000 km/s"], correcta: 0 },
  { pregunta: "¿Cuál es el hueso más largo del cuerpo humano?", opciones: ["Húmero","Fémur","Tibia","Radio"], correcta: 1 },
  { pregunta: "¿En qué año llegó el ser humano a la Luna?", opciones: ["1965","1969","1972","1958"], correcta: 1 },
  { pregunta: "¿En qué año cayó el Muro de Berlín?", opciones: ["1985","1989","1991","1993"], correcta: 1 },
  { pregunta: "¿Quién fue el primer presidente de Estados Unidos?", opciones: ["Abraham Lincoln","Thomas Jefferson","George Washington","John Adams"], correcta: 2 },
  { pregunta: "¿En qué año comenzó la Segunda Guerra Mundial?", opciones: ["1939","1941","1936","1945"], correcta: 0 },
  { pregunta: "¿Qué civilización construyó Machu Picchu?", opciones: ["Maya","Azteca","Inca","Olmeca"], correcta: 2 },
  { pregunta: "¿Quién pintó la Mona Lisa?", opciones: ["Miguel Ángel","Leonardo da Vinci","Rafael","Picasso"], correcta: 1 },
  { pregunta: "¿Qué banda británica lanzó el álbum 'Abbey Road'?", opciones: ["The Rolling Stones","The Beatles","Queen","Pink Floyd"], correcta: 1 },
  { pregunta: "¿Cuál es el idioma más hablado del mundo como lengua materna?", opciones: ["Inglés","Español","Mandarín","Hindi"], correcta: 2 },
  { pregunta: "¿Qué instrumento tiene 88 teclas?", opciones: ["Guitarra","Piano","Acordeón","Violín"], correcta: 1 },
  { pregunta: "¿Cuántos lados tiene un hexágono?", opciones: ["5","6","7","8"], correcta: 1 },
  { pregunta: "¿Cuál es el resultado de 9 x 8?", opciones: ["62","72","81","64"], correcta: 1 },
  { pregunta: "¿Cuántos grados tiene un ángulo recto?", opciones: ["45","90","180","360"], correcta: 1 },
  { pregunta: "¿Cada cuántos años se celebran los Juegos Olímpicos de verano?", opciones: ["2","3","4","5"], correcta: 2 },
  { pregunta: "¿Cuántos jugadores tiene un equipo de fútbol en la cancha?", opciones: ["9","10","11","12"], correcta: 2 },
  { pregunta: "¿En qué deporte se usa el término 'jaque mate'?", opciones: ["Damas","Ajedrez","Backgammon","Go"], correcta: 1 },
  { pregunta: "¿Qué país ha ganado más Copas Mundiales de fútbol?", opciones: ["Alemania","Argentina","Brasil","Italia"], correcta: 2 }
];
const MONTO_BASE_TRIVIA = 300;
const CANTIDAD_PREGUNTAS_TRIVIA = 5;

function puedeJugarTrivia(){
  const ultimo = localStorage.getItem(clave('ultimaTrivia'));
  if(!ultimo) return true;
  return (Date.now() - Number(ultimo)) / 3600000 >= 24;
}
function obtenerPreguntasDelDia(){
  const copia = [...PREGUNTAS_TRIVIA];
  for(let i = copia.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia.slice(0, CANTIDAD_PREGUNTAS_TRIVIA);
}
function completarTrivia(correctas, total){
  if(!puedeJugarTrivia()) return 0;
  const porcentaje = correctas / total;
  const monto = Math.round(MONTO_BASE_TRIVIA * porcentaje);
  if(monto > 0){
    sumarSaldo(monto);
    agregarHistorial('Trivia diaria', 0, correctas + '/' + total + ' correctas', monto);
  } else {
    agregarHistorial('Trivia diaria', 0, '0/' + total + ' correctas', 0);
  }
  localStorage.setItem(clave('ultimaTrivia'), Date.now());
  return monto;
}

let audioCtx;
function sonido(tipo){
  if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain); gain.connect(audioCtx.destination);
  const config = {
    click:{freq:300,dur:0.05,tipo:'sine'}, mineral:{freq:600,dur:0.12,tipo:'triangle'},
    bomba:{freq:100,dur:0.4,tipo:'sawtooth'}, ganar:{freq:800,dur:0.3,tipo:'sine'},
    nivel:{freq:1000,dur:0.5,tipo:'square'}
  };
  const c = config[tipo] || config.click;
  osc.type = c.tipo;
  osc.frequency.setValueAtTime(c.freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + c.dur);
  osc.start(); osc.stop(audioCtx.currentTime + c.dur);
}

// ===== SALDO GLOBAL SINCRONIZADO (SERVIDOR + LOCALSTORAGE) =====
async function obtenerDatosUsuario() {
  const user = usuarioActual();
  if (!user) return null;
  try {
    const res = await fetch(`${API_URL}/usuario/${user}`);
    const data = await res.json();
    if (data.ok && data.usuario) {
      setSaldo(data.usuario.saldo);
      localStorage.setItem(clave('xp'), Number(data.usuario.xp) || 0);
      return data.usuario;
    }
  } catch (e) {
    // Fallback local si el backend no está levantado
  }
  return { usuario: user, saldo: getSaldo(), xp: getXP() };
}

async function obtenerSaldoGlobal() {
  const u = await obtenerDatosUsuario();
  return u ? Number(u.saldo) || 0 : getSaldo();
}

async function guardarJugada(juego, apuesta, resultado, ganancia, xpGanado = 0) {
  const user = usuarioActual();
  if (!user) return { ok: false };

  // Actualiza caché local de inmediato para que todos los juegos vean lo mismo
  sumarSaldo(ganancia);
  if (xpGanado) ganarXP(xpGanado);
  agregarHistorial(juego, apuesta, resultado, ganancia);

  try {
    const res = await fetch(`${API_URL}/jugada`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usuario: user, juego, apuesta, resultado, ganancia, xpGanado })
    });
    const data = await res.json();
    if (data && data.ok) {
      if (data.saldo !== undefined) setSaldo(data.saldo);
      if (data.xp !== undefined) localStorage.setItem(clave('xp'), Number(data.xp));
      return data;
    }
    return data;
  } catch (e) {
    console.warn('Sin conexión al backend, saldo actualizado en caché local:', e);
    return { ok: true, offline: true, saldo: getSaldo(), xp: getXP() };
  }
}
