
// Historial de pedidos del cliente: fecha, productos, total y estado.


// AJUSTES PROVISIONALES cambiar por lo que tenga el .env con la url y demas


const PEDIDOS_API_URL = typeof API_URL !== 'undefined' ? API_URL : 'http://localhost:3000'
const PEDIDOS_CLAVE_TOKEN = 'token' // clave con la que P1 guarda el token
const PEDIDOS_PAGINA_LOGIN = 'login.html'


const listaEl = document.getElementById('lista-pedidos')
const mensajeEl = document.getElementById('mensaje')
const cargandoEl = document.getElementById('cargando')
const sinPedidosEl = document.getElementById('sin-pedidos')

const ETIQUETAS_ESTADO = {
  pendiente: 'Pendiente',
  enviado: 'Enviado',
  entregado: 'Entregado',
  cancelado: 'Cancelado'
}

const formatoPrecio = (n) =>
  'RD$ ' + Number(n).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const formatoFecha = (fecha) =>
  new Date(fecha).toLocaleString('es-DO', { dateStyle: 'medium', timeStyle: 'short' })

const crear = (etiqueta, clase, texto) => {
  const el = document.createElement(etiqueta)
  if (clase) el.className = clase
  if (texto !== undefined) el.textContent = texto
  return el
}

const mostrarError = (texto) => {
  mensajeEl.textContent = texto
  mensajeEl.className = 'mensaje mensaje-error'
  mensajeEl.hidden = false
}

const obtenerToken = () => {
  try {
    return localStorage.getItem(PEDIDOS_CLAVE_TOKEN)
  } catch (error) {
    return null
  }
}

const irALogin = () => {
  window.location.href = PEDIDOS_PAGINA_LOGIN
}

// Crea la tarjeta de un pedido 
const crearTarjeta = (pedido) => {
  const tarjeta = crear('article', 'pedido-tarjeta')

  // Encabezado: numero corto, fecha y estado
  const encabezado = crear('header', 'pedido-encabezado')
  const titulo = crear('div')
  titulo.append(
    crear('h2', 'pedido-titulo', `Pedido #${String(pedido._id).slice(-6).toUpperCase()}`),
    crear('p', 'pedido-fecha', formatoFecha(pedido.fecha))
  )
  const estado = crear(
    'span',
    `estado estado-${pedido.estado}`,
    ETIQUETAS_ESTADO[pedido.estado] || pedido.estado
  )
  encabezado.append(titulo, estado)

  // Productos
  const lista = crear('ul', 'pedido-items')
  for (const item of pedido.items) {
    const li = crear('li', 'pedido-item')
    li.append(
      crear('span', 'pedido-item-nombre', `${item.cantidad} x ${item.nombre}`),
      crear('span', 'pedido-item-subtotal', formatoPrecio(item.precio * item.cantidad))
    )
    lista.append(li)
  }

  // Total
  const pie = crear('footer', 'pedido-total')
  pie.append('Total: ', crear('strong', '', formatoPrecio(pedido.total)))

  tarjeta.append(encabezado, lista, pie)
  return tarjeta
}

const cargarPedidos = async () => {
  const token = obtenerToken()
  if (!token) {
    irALogin()
    return
  }

  try {
    const respuesta = await fetch(`${PEDIDOS_API_URL}/pedidos/mis-pedidos`, {
      headers: { Authorization: `Bearer ${token}` }
    })

    if (respuesta.status === 401) {
      irALogin() // sesion vencida o sin iniciar
      return
    }

    let datos = []
    try {
      datos = await respuesta.json()
    } catch (error) {
      datos = []
    }

    if (!respuesta.ok) {
      mostrarError(datos.mensaje || 'No se pudieron cargar tus pedidos')
      return
    }

    if (!Array.isArray(datos) || datos.length === 0) {
      sinPedidosEl.hidden = false
      return
    }

    listaEl.replaceChildren(...datos.map(crearTarjeta))
  } catch (error) {
    console.error('Error al cargar los pedidos:', error)
    mostrarError('No se pudo conectar con el servidor. Intenta de nuevo')
  } finally {
    cargandoEl.hidden = true
  }
}

cargarPedidos()