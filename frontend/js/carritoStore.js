

const CarritoStore = (() => {
  const CLAVE = 'carrito'

  // Lee el carrito
  const obtener = () => {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE))
      return Array.isArray(datos) ? datos : []
    } catch (error) {
      return []
    }
  }

  // Guarda el carrito y avisa a la pagina 
  const guardar = (items) => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(items))
    } catch (error) {
      console.error('No se pudo guardar el carrito:', error)
    }
    window.dispatchEvent(new CustomEvent('carrito:cambio', { detail: items }))
  }

  const idDe = (producto) => String(producto._id || producto.id)

  // Agrega un producto 

  const agregar = (producto, cantidad = 1) => {
    cantidad = Number(cantidad)
    if (!producto || !Number.isInteger(cantidad) || cantidad < 1) {
      return { ok: false, mensaje: 'Cantidad invalida' }
    }

    const id = idDe(producto)
    const stock = Number(producto.stock)
    const items = obtener()
    const existente = items.find((i) => i.producto === id)
    const nuevaCantidad = (existente ? existente.cantidad : 0) + cantidad

    if (stock <= 0) {
      return { ok: false, mensaje: 'Producto agotado' }
    }
    if (nuevaCantidad > stock) {
      return { ok: false, mensaje: `Solo hay ${stock} unidades disponibles` }
    }

    if (existente) {
      existente.cantidad = nuevaCantidad
      existente.stock = stock
    } else {
      items.push({
        producto: id,
        nombre: producto.nombre,
        precio: Number(producto.precio),
        imagen: producto.imagen,
        stock,
        cantidad
      })
    }

    guardar(items)
    return { ok: true, mensaje: 'Producto agregado al carrito' }
  }

  // Cambia la cantidad de un producto
  const cambiarCantidad = (id, cantidad) => {
    id = String(id)
    cantidad = Number(cantidad)
    if (!Number.isInteger(cantidad)) {
      return { ok: false, mensaje: 'Cantidad invalida' }
    }
    if (cantidad < 1) {
      return quitar(id)
    }

    const items = obtener()
    const item = items.find((i) => i.producto === id)
    if (!item) {
      return { ok: false, mensaje: 'El producto no esta en el carrito' }
    }
    if (cantidad > item.stock) {
      return { ok: false, mensaje: `Solo hay ${item.stock} unidades disponibles` }
    }

    item.cantidad = cantidad
    guardar(items)
    return { ok: true, mensaje: 'Cantidad actualizada' }
  }

  const quitar = (id) => {
    id = String(id)
    const items = obtener().filter((i) => i.producto !== id)
    guardar(items)
    return { ok: true, mensaje: 'Producto eliminado del carrito' }
  }

  const vaciar = () => {
    guardar([])
  }

  // Total que se muestra al cliente
  const total = () => obtener().reduce((acc, i) => acc + i.precio * i.cantidad, 0)

  // Cantidad total de unidades 
  const cantidadTotal = () => obtener().reduce((acc, i) => acc + i.cantidad, 0)

  // Formato que espera POST  solo id y cantidad, sin precios
  const itemsParaPedido = () =>
    obtener().map((i) => ({ producto: i.producto, cantidad: i.cantidad }))

  return {
    obtener,
    agregar,
    cambiarCantidad,
    quitar,
    vaciar,
    total,
    cantidadTotal,
    itemsParaPedido
  }
})()