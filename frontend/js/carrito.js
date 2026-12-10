
const CARRITO_API_URL = typeof API_URL !== 'undefined' ? API_URL : 'http://localhost:3000'
const PAGINA_LOGIN = 'login.html'
const PAGINA_MIS_PEDIDOS = 'mispedidos.html'
const IMAGEN_POR_DEFECTO = 'img/sin-imagen.jpg'

const cuerpoTabla = document.getElementById('carrito-items')
const totalEl = document.getElementById('carrito-total')
const mensajeEl = document.getElementById('mensaje')
const seccionVacia = document.getElementById('carrito-vacio')
const seccionContenido = document.getElementById('carrito-contenido')
const seccionAdminNoCompra = document.getElementById('admin-no-compra')
const btnVaciar = document.getElementById('btn-vaciar')
const btnPedido = document.getElementById('btn-pedido')
const esAdministrador = obtenerUsuario()?.rol === 'admin'

const formatoPrecio = (n) =>
  'RD$ ' + Number(n).toLocaleString('es-DO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

const urlImagen = (ruta) => {
  if (!ruta) return IMAGEN_POR_DEFECTO
  if (/^https?:\/\//i.test(ruta)) return ruta
  return `${CARRITO_API_URL}/${String(ruta).replace(/^\/+/, '')}`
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

// Crea un elemento con texto 
const crear = (etiqueta, clase, texto) => {
  const el = document.createElement(etiqueta)
  if (clase) el.className = clase
  if (texto !== undefined) el.textContent = texto
  return el
}

const crearFila = (item) => {
  const fila = document.createElement('tr')

  // Producto foto y nombre
  const celdaProducto = crear('td', 'celda-producto')
  const img = document.createElement('img')
  img.src = urlImagen(item.imagen)
  img.alt = item.nombre
  img.className = 'carrito-foto'
  img.addEventListener('error', () => {
    img.onerror = null
    img.src = IMAGEN_POR_DEFECTO
  })
  celdaProducto.append(img, crear('span', 'carrito-nombre', item.nombre))

  // Precio
  const celdaPrecio = crear('td', '', formatoPrecio(item.precio))
  celdaPrecio.dataset.label = 'Precio'

  // Cantidad editable
  const celdaCantidad = crear('td')
  celdaCantidad.dataset.label = 'Cantidad'
  const input = document.createElement('input')
  input.type = 'number'
  input.min = '1'
  input.max = String(item.stock)
  input.step = '1'
  input.value = item.cantidad
  input.className = 'carrito-cantidad'
  input.setAttribute('aria-label', `Cantidad de ${item.nombre}`)
  input.addEventListener('change', () => {
    ocultarMensaje()
    const resultado = CarritoStore.cambiarCantidad(item.producto, input.value)
    if (!resultado.ok) mostrarMensaje(resultado.mensaje)
    dibujar() // vuelve a dibujar con el valor correcto
  })
  celdaCantidad.append(input)

  // Subtotal
  const celdaSubtotal = crear('td', '', formatoPrecio(item.precio * item.cantidad))
  celdaSubtotal.dataset.label = 'Subtotal'

  // Quitar
  const celdaQuitar = crear('td')
  const btnQuitar = crear('button', 'boton-quitar', 'Quitar')
  btnQuitar.type = 'button'
  btnQuitar.addEventListener('click', () => {
    CarritoStore.quitar(item.producto)
    ocultarMensaje()
    dibujar()
  })
  celdaQuitar.append(btnQuitar)

  fila.append(celdaProducto, celdaPrecio, celdaCantidad, celdaSubtotal, celdaQuitar)
  return fila
}

// Dibuja la tabla segun lo que haya en el carrito
const dibujar = () => {
  const items = CarritoStore.obtener()

  if (items.length === 0) {
    seccionContenido.hidden = true
    seccionVacia.hidden = false
    return
  }

  seccionVacia.hidden = true
  seccionContenido.hidden = false

  cuerpoTabla.replaceChildren(...items.map(crearFila))
  totalEl.textContent = formatoPrecio(CarritoStore.total())
}

const irALogin = () => {
  window.location.href = PAGINA_LOGIN
}

// Envia el pedido al backend: solo id y cantidad, nunca precios
const realizarPedido = async () => {
  ocultarMensaje()

  if (esAdministrador) {
    seccionAdminNoCompra.hidden = false
    return
  }

  const items = CarritoStore.itemsParaPedido()
  if (items.length === 0) {
    mostrarMensaje('Tu carrito esta vacio')
    return
  }

  const token = obtenerToken()
  if (!token) {
    irALogin()
    return
  }

  btnPedido.disabled = true
  btnPedido.textContent = 'Enviando...'

  try {
    const respuesta = await fetch(`${CARRITO_API_URL}/pedidos`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ items })
    })

    let datos = {}
    try {
      datos = await respuesta.json()
    } catch (error) {
      datos = {}
    }

    if (respuesta.status === 201) {
      CarritoStore.vaciar()
      dibujar()
      mostrarMensaje('Pedido realizado con exito. Redirigiendo a tus pedidos...', 'exito')
      setTimeout(() => {
        window.location.href = PAGINA_MIS_PEDIDOS
      }, 1500)
      return
    }

    if (respuesta.status === 401) {
      irALogin() // sesion vencida o sin iniciar
      return
    }

    if (respuesta.status === 403) {
      mostrarMensaje('Solo los clientes pueden realizar pedidos')
    } else {
      // 400 (stock insuficiente, datos invalidos), 404 (producto no existe), etc.
      mostrarMensaje(datos.mensaje || datos.message || datos.error || 'No se pudo realizar el pedido')
    }
  } catch (error) {
    console.error('Error al realizar el pedido:', error)
    mostrarMensaje('No se pudo conectar con el servidor. Intenta de nuevo')
  } finally {
    btnPedido.disabled = false
    btnPedido.textContent = 'Realizar pedido'
  }
}

btnVaciar.addEventListener('click', () => {
  if (confirm('Seguro que quieres vaciar el carrito?')) {
    CarritoStore.vaciar()
    ocultarMensaje()
    dibujar()
  }
})

btnPedido.addEventListener('click', realizarPedido)

if (esAdministrador) {
  seccionVacia.hidden = true
  seccionContenido.hidden = true
  seccionAdminNoCompra.hidden = false
} else {
  dibujar()
}
