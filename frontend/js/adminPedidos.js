
// AGREGAR URL CUANDO EL .ENV ESTE LISTO
// Panel admin: lista todos los pedidos y permite cambiar su estado.


const ADMIN_API_URL = typeof API_URL !== 'undefined' ? API_URL : 'http://localhost:3000'
const ADMIN_CLAVE_TOKEN = 'token' 
const ADMIN_PAGINA_LOGIN = 'login.html'
// ---------------------------------------------------------------

const ESTADOS = ['pendiente', 'enviado', 'entregado', 'cancelado']

const ETIQUETAS_ESTADO = {
  pendiente: 'Pendiente',
  enviado: 'Enviado',
  entregado: 'Entregado',
  cancelado: 'Cancelado'
}

const cuerpoEl = document.getElementById('pedidos-cuerpo')
const tablaEl = document.getElementById('tabla-contenedor')
const mensajeEl = document.getElementById('mensaje')
const cargandoEl = document.getElementById('cargando')
const sinPedidosEl = document.getElementById('sin-pedidos')
const filtroEl = document.getElementById('filtro-estado')
const contadorEl = document.getElementById('contador')

let pedidos = []

const formatoPrecio = (n) =>
  'RD$ ' + Number(n).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const formatoFecha = (fecha) =>
  new Date(fecha).toLocaleString('es-DO', { dateStyle: 'medium', timeStyle: 'short' })

// Crea un elemento con texto 
const crear = (etiqueta, clase, texto) => {
  const el = document.createElement(etiqueta)
  if (clase) el.className = clase
  if (texto !== undefined) el.textContent = texto
  return el
}

const mostrarMensaje = (texto, tipo = 'error') => {
  mensajeEl.textContent = texto
  mensajeEl.className = `mensaje mensaje-${tipo}`
  mensajeEl.hidden = false
}

const ocultarMensaje = () => {
  mensajeEl.hidden = true
  mensajeEl.textContent = ''
}

const obtenerToken = () => {
  try {
    return localStorage.getItem(ADMIN_CLAVE_TOKEN)
  } catch (error) {
    return null
  }
}

const irALogin = () => {
  window.location.href = ADMIN_PAGINA_LOGIN
}

// Peticion al backend con el token 
const pedir = async (ruta, opciones = {}) => {
  const token = obtenerToken()
  if (!token) {
    irALogin()
    return null
  }

  const respuesta = await fetch(`${ADMIN_API_URL}${ruta}`, {
    ...opciones,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  })

  if (respuesta.status === 401) {
    irALogin()
    return null
  }

  let datos = {}
  try {
    datos = await respuesta.json()
  } catch (error) {
    datos = {}
  }
  return { respuesta, datos }
}

// Cambia el estado de un pedido en el backend
const cambiarEstado = async (pedido, nuevoEstado, selector) => {
  ocultarMensaje()

  if (nuevoEstado === 'cancelado') {
    const seguro = confirm(
      'Al cancelar el pedido se devuelve el stock y ya no se podra cambiar su estado. Continuar?'
    )
    if (!seguro) {
      selector.value = pedido.estado
      return
    }
  }

  selector.disabled = true
  try {
    const resultado = await pedir(`/pedidos/${pedido._id}/estado`, {
      method: 'PUT',
      body: JSON.stringify({ estado: nuevoEstado })
    })
    if (!resultado) return

    const { respuesta, datos } = resultado
    if (respuesta.ok) {
      pedido.estado = datos.estado
      mostrarMensaje('Estado actualizado', 'exito')
    } else {
      selector.value = pedido.estado // vuelve al valor anterior
      if (respuesta.status === 403) {
        mostrarMensaje('No tienes permiso para cambiar el estado')
      } else {
        mostrarMensaje(datos.mensaje || 'No se pudo cambiar el estado')
      }
    }
  } catch (error) {
    console.error('Error al cambiar el estado:', error)
    selector.value = pedido.estado
    mostrarMensaje('No se pudo conectar con el servidor. Intenta de nuevo')
  } finally {
    dibujar() // refresca la tabla y el filtro con el estado real
  }
}

const crearFila = (pedido) => {
  const fila = document.createElement('tr')

  // Numero corto del pedido
  const celdaId = crear('td', '', `#${String(pedido._id).slice(-6).toUpperCase()}`)
  celdaId.dataset.label = 'Pedido'

  // Cliente 
  const celdaCliente = crear('td')
  celdaCliente.dataset.label = 'Cliente'
  if (pedido.usuario && typeof pedido.usuario === 'object') {
    celdaCliente.append(
      crear('span', 'admin-cliente-nombre', pedido.usuario.nombre || 'Sin nombre'),
      crear('span', 'admin-cliente-email', pedido.usuario.email || '')
    )
  } else {
    celdaCliente.textContent = 'Usuario eliminado'
  }

  // Fecha
  const celdaFecha = crear('td', '', formatoFecha(pedido.fecha))
  celdaFecha.dataset.label = 'Fecha'

  // Productos
  const celdaItems = crear('td')
  celdaItems.dataset.label = 'Productos'
  const lista = crear('ul', 'admin-items')
  for (const item of pedido.items) {
    lista.append(crear('li', '', `${item.cantidad} x ${item.nombre}`))
  }
  celdaItems.append(lista)

  // Total
  const celdaTotal = crear('td', '', formatoPrecio(pedido.total))
  celdaTotal.dataset.label = 'Total'

  // Estado: selector. 
  const celdaEstado = crear('td')
  celdaEstado.dataset.label = 'Estado'
  const selector = document.createElement('select')
  selector.className = `selector-estado estado-${pedido.estado}`
  selector.setAttribute('aria-label', `Estado del pedido ${pedido._id}`)
  for (const estado of ESTADOS) {
    const opcion = document.createElement('option')
    opcion.value = estado
    opcion.textContent = ETIQUETAS_ESTADO[estado]
    selector.append(opcion)
  }
  selector.value = pedido.estado
  if (pedido.estado === 'cancelado') selector.disabled = true
  selector.addEventListener('change', () => cambiarEstado(pedido, selector.value, selector))
  celdaEstado.append(selector)

  fila.append(celdaId, celdaCliente, celdaFecha, celdaItems, celdaTotal, celdaEstado)
  return fila
}

// Dibuja la tabla segun el filtro elegido
const dibujar = () => {
  const filtro = filtroEl.value
  const visibles = filtro === 'todos' ? pedidos : pedidos.filter((p) => p.estado === filtro)

  contadorEl.textContent = `${visibles.length} de ${pedidos.length} pedidos`

  if (visibles.length === 0) {
    tablaEl.hidden = true
    sinPedidosEl.hidden = false
    return
  }

  sinPedidosEl.hidden = true
  tablaEl.hidden = false
  cuerpoEl.replaceChildren(...visibles.map(crearFila))
}

const cargarPedidos = async () => {
  try {
    const resultado = await pedir('/pedidos')
    if (!resultado) return

    const { respuesta, datos } = resultado
    if (respuesta.status === 403) {
      mostrarMensaje('Solo el administrador puede ver esta pagina')
      return
    }
    if (!respuesta.ok) {
      mostrarMensaje(datos.mensaje || 'No se pudieron cargar los pedidos')
      return
    }

    pedidos = Array.isArray(datos) ? datos : []
    dibujar()
  } catch (error) {
    console.error('Error al cargar los pedidos:', error)
    mostrarMensaje('No se pudo conectar con el servidor. Intenta de nuevo')
  } finally {
    cargandoEl.hidden = true
  }
}

filtroEl.addEventListener('change', dibujar)

cargarPedidos()