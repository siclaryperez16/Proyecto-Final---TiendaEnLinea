
const mongoose = require('mongoose');
const Pedido = require('../models/Pedido');
const Producto = require('../models/Producto');

const Estados = ['pendiente', 'enviado', 'entregado', 'cancelado']

//Devuelve una lista de items 

const devolverStock = async (items) => {
    for (const item of items) {
        await Producto.updateOne({
            _id: item.producto},
             {$inc: {stock: item.cantidad}})
          }
        }

    // Post pedidos cliente 
const crearPedido = async (req, res) => {
  const descontados = []
  try {
    const { items } = req.body

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'El pedido debe contener al menos un producto' })
    }

    const pedidos = new Map()
    for (const item of items) {
      const id = item && item.producto
      const cantidad = Number(item && item.cantidad)

      if (!id || !mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Hay un producto con id invalido' })
      }
      if (!Number.isInteger(cantidad) || cantidad < 1) {
        return res.status(400).json({ message: 'La cantidad debe ser un numero entero mayor o igual a 1' })
      }
      pedidos.set(String(id), (pedidos.get(String(id)) || 0) + cantidad)
    }

    // Leer productos en la bd y validar su existencia.
    const ids = [...pedidos.keys()]
    const productos = await Producto.find({ _id: { $in: ids } })

    if (productos.length !== ids.length) {
      return res.status(400).json({ message: 'Uno o mas productos no existen' })
    }

    for (const p of productos) {
      const cantidad = pedidos.get(String(p._id))
      if (p.stock < cantidad) {
        return res.status(400).json({ message: `No hay suficiente stock del producto ${p.nombre}. Disponible: ${p.stock}, solicitado: ${cantidad}` })
      }
    }

    // Construir items del pedido y calcular total.
    const itemsPedido = productos.map((p) => ({
      producto: p._id,
      nombre: p.nombre,
      precio: p.precio,
      cantidad: pedidos.get(String(p._id))
    }))

    const total = itemsPedido.reduce((acc, i) => acc + i.precio * i.cantidad, 0)

    // Descontar stock.
    for (const item of itemsPedido) {
      const resultado = await Producto.updateOne(
        { _id: item.producto, stock: { $gte: item.cantidad } },
        { $inc: { stock: -item.cantidad } }
      )
      if (resultado.modifiedCount === 0) {
        await devolverStock(descontados)
        descontados.length = 0
        return res.status(400).json({
          message: `No hay suficiente stock del producto ${item.nombre}. Intenta nuevamente`
        })
      }
      descontados.push(item)
    }

    // Crear pedido.
    const usuarioId = req.usuario.id || req.usuario._id
    const pedido = await Pedido.create({
      usuario: usuarioId,
      items: itemsPedido,
      total
    })

    res.status(201).json(pedido)
  } catch (error) {
    if (descontados.length > 0) {
      try {
        await devolverStock(descontados)
      } catch (e) {
        console.error('Error al devolver el stock', e)
      }
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({ mensaje: error.message })
    }
    console.error('Error al crear el pedido:', error)
    res.status(500).json({ mensaje: 'Error al crear el pedido' })
  }
}


// GET /pedidos/mis_pedidos cliente , solo los pedidos propios
const misPedidos = async (req, res) => {
  try {
    const usuarioId = req.usuario.id || req.usuario._id
    const pedidos = await Pedido.find({ usuario: usuarioId }).sort({ fecha: -1 })
    res.status(200).json(pedidos)
  } catch (error) {
    console.error('Error al obtener mis pedidos:', error)
    res.status(500).json({ mensaje: 'Error al obtener los pedidos' })
  }
}

// GET /pedidos administrador, todos los pedidos
const listarPedidos = async (req, res) => {
  try {
    const pedidos = await Pedido.find()
      .populate('usuario', 'nombre email')
      .sort({ fecha: -1 })
    res.status(200).json(pedidos)
  } catch (error) {
    console.error('Error al listar los pedidos:', error)
    res.status(500).json({ mensaje: 'Error al listar los pedidos' })
  }
}

// PUT /pedidos/:id/estado  (admin)
const cambiarEstado = async (req, res) => {
  try {
    const { id } = req.params
    const { estado } = req.body

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ mensaje: 'Id de pedido invalido' })
    }
    if (!estado || !ESTADOS.includes(estado)) {
      return res.status(400).json({
        mensaje: `Estado invalido. Valores permitidos: ${ESTADOS.join(', ')}`
      })
    }

    const pedido = await Pedido.findById(id)
    if (!pedido) {
      return res.status(404).json({ mensaje: 'Pedido no encontrado' })
    }

    if (pedido.estado === 'cancelado') {
      return res.status(400).json({ mensaje: 'Un pedido cancelado no puede cambiar de estado' })
    }
    if (pedido.estado === estado) {
      return res.status(200).json(pedido)
    }

    if (estado === 'cancelado') {
      await devolverStock(pedido.items)
    }

    pedido.estado = estado
    await pedido.save()

    res.status(200).json(pedido)
  } catch (error) {
    console.error('Error al cambiar el estado:', error)
    res.status(500).json({ mensaje: 'Error al cambiar el estado del pedido' })
  }
}

module.exports = { crearPedido, misPedidos, listarPedidos, cambiarEstado }