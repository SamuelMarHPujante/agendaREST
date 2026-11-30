const express = require('express');
const router = express.Router();
const Evento = require('../models/evento');
const Recinto = require('../models/recinto');

router.get('/', async (req, res) => {
    try {
        const eventos = await Evento.find().populate('recinto');
        if (eventos.length > 0) {
            res.status(200).json({ ok: true, resultado: eventos });
        } else {
            res.status(500).json({ ok: false, error: 'No se han encontrado eventos' });
        }
    } catch (error) {
        res.status(500).json({ ok: false, error: 'No se han encontrado eventos' });
    }
});

router.get('/nombre/:nombre', async (req, res) => {
    try {
        const nombreEscapado = req.params.nombre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regexNombre = new RegExp(`^${nombreEscapado}$`, 'i');
        const eventos = await Eventos.find({ nombre: { $in: regexNombre} }).populate('evento');

        if (eventos.length > 0) {
            res.status(200).json({ ok: true, resultado: eventos });
        } else {
            res.status(404).json({ ok: false, error: 'No se han encontrado eventos' });
        }
    } catch (error) {
        res.status(404).json({ ok: false, error: 'No se han encontrado eventos' });
    }
});

router.get('/localidad/:nombre', async (req, res) => {
    try {
        const nombreEscapado = req.params.nombre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regexLocalidad = new RegExp(`^${nombreEscapado}$`, 'i');

        const recintosLocalidad = await Recinto.find({ localidad: regexLocalidad }).select('_id');
        const idsRecintos = recintosLocalidad.map(r => r._id);

        const eventos = await Evento.find({
            recinto: { $in: idsRecintos },
            fecha: { $gte: new Date() }
        }).populate('recinto');

        if (eventos.length > 0) {
            res.status(200).json({ ok: true, resultado: eventos });
        } else {
            res.status(404).json({ ok: false, error: 'No se han encontrado eventos' });
        }
    } catch (error) {
        res.status(404).json({ ok: false, error: 'No se han encontrado eventos' });
    }
});

router.get('/entradas/:idEvento/:tipoEntrada', async (req, res) => {
    const { idEvento, tipoEntrada } = req.params;
    try {
        const evento = await Evento.findById(idEvento);
        if (!evento) {
            return res.status(404).json({ ok: false, error: `Error obteniendo datos de entrada para evento ${idEvento}` });
        }

        const entrada = evento.entradas.find(
            e => e.tipo.toLowerCase() === tipoEntrada.toLowerCase()
        );

        if (!entrada) {
            return res.status(404).json({ ok: false, error: `Error obteniendo datos de entrada para evento ${idEvento}` });
        }

        res.status(200).json({
            ok: true,
            resultado: {
                precio: entrada.precio,
                disponibles: entrada.disponibles
            }
        });
    } catch (error) {
        res.status(404).json({ ok: false, error: `Error obteniendo datos de entrada para evento ${idEvento}` });
    }
});

router.put('/entradas/:idEvento/:tipoEntrada/:cantidad', async (req, res) => {
    const { idEvento, tipoEntrada, cantidad } = req.params;
    const cantidadRestar = Number(cantidad);

    try {
        if (!Number.isInteger(cantidadRestar) || cantidadRestar <= 0) {
            return res.status(404).json({ ok: false, error: `Error actualizando entradas del evento ${idEvento}` });
        }

        const evento = await Evento.findById(idEvento);
        if (!evento) {
            return res.status(404).json({ ok: false, error: `Error actualizando entradas del evento ${idEvento}` });
        }

        const entrada = evento.entradas.find(
            e => e.tipo.toLowerCase() === tipoEntrada.toLowerCase()
        );

        if (!entrada || entrada.disponibles < cantidadRestar) {
            return res.status(404).json({ ok: false, error: `Error actualizando entradas del evento ${idEvento}` });
        }

        entrada.disponibles -= cantidadRestar;
        const eventoActualizado = await evento.save();

        res.status(200).json({ ok: true, resultado: eventoActualizado });
    } catch (error) {
        res.status(404).json({ ok: false, error: `Error actualizando entradas del evento ${idEvento}` });
    }
});

router.get('/:id', async (req, res) => {
    const idEvento = req.params.id;
    try {
        const evento = await Evento.findById(idEvento).populate('recinto');
        if (evento) {
            res.status(200).json({ ok: true, resultado: evento });
        } else {
            res.status(404).json({ ok: false, error: `Evento ${idEvento} no encontrado` });
        }
    } catch (error) {
        res.status(404).json({ ok: false, error: `Evento ${idEvento} no encontrado` });
    }
});

router.post('/', async (req, res) => {
    try {
        const nuevo = new Evento({
            nombre: req.body.nombre,
            fecha: req.body.fecha,
            entradas: req.body.entradas,
            recinto: req.body.recinto
        });

        const resultado = await nuevo.save();
        res.status(201).json({ ok: true, resultado });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'Error añadiendo evento' });
    }
});

router.put('/:id', async (req, res) => {
    const idEvento = req.params.id;
    try {
        const evento = await Evento.findByIdAndUpdate(
            idEvento,
            {
                nombre: req.body.nombre,
                fecha: req.body.fecha,
                entradas: req.body.entradas,
                recinto: req.body.recinto
            },
            { new: true, runValidators: true }
        );

        if (!evento) {
            return res.status(404).json({ ok: false, error: `Error actualizando evento ${idEvento}` });
        }

        res.status(200).json({ ok: true, resultado: evento });
    } catch (error) {
        res.status(404).json({ ok: false, error: `Error actualizando evento ${idEvento}` });
    }
});

router.delete('/:id', async (req, res) => {
    const idEvento = req.params.id;
    try {
        const evento = await Evento.findByIdAndDelete(idEvento);
        if (!evento) {
            return res.status(404).json({ ok: false, error: `Error eliminando evento ${idEvento}` });
        }
        res.status(200).json({ ok: true, resultado: evento });
    } catch (error) {
        res.status(404).json({ ok: false, error: `Error eliminando evento ${idEvento}` });
    }
});

module.exports = router;