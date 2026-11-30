const express = require('express');
const router = express.Router();
const Evento = require('../models/evento');
const Recinto = require('../models/recinto');

router.get('/', async (req, res) => {
    try {
        const recintos = await Recinto.find();
        if (recintos.length > 0) {
            res.status(200).json({ ok: true, resultado: recintos });
        } else {
            res.status(500).json({ ok: false, error: 'No se han encontrado recintos' });
        }
    } catch (error) {
        res.status(500).json({ ok: false, error: 'No se han encontrado recintos' });
    }
});

router.get('/:id', async (req, res) => {
    const idRecinto = req.params.id;
    try {
        const recinto = await Recinto.findById(idRecinto);
        if (recinto) {
            res.status(200).json({ ok: true, resultado: recinto });
        } else {
            res.status(404).json({ ok: false, error: `Recinto ${idRecinto} no encontrado` });
        }
    } catch (error) {
        res.status(404).json({ ok: false, error: `Recinto ${idRecinto} no encontrado` });
    }
});

router.get('/localidad/:nombre', async (req, res) => {
    try {
        const nombreEscapado = req.params.nombre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regexLocalidad = new RegExp(`^${nombreEscapado}$`, 'i');

        const recintos = await Recinto.find({ localidad: regexLocalidad });
        if (recintos.length > 0) {
            res.status(200).json({ ok: true, resultado: recintos });
        } else {
            res.status(404).json({ ok: false, error: 'No se han encontrado recintos de la localidad indicada' });
        }
    } catch (error) {
        res.status(404).json({ ok: false, error: 'No se han encontrado recintos de la localidad indicada' });
    }
});

router.post('/', async (req, res) => {
    try {
        const nuevo = new Recinto({
            nombre: req.body.nombre,
            direccion: req.body.direccion,
            localidad: req.body.localidad,
            aforoMaximo: req.body.aforoMaximo
        });

        const resultado = await nuevo.save();
        res.status(201).json({ ok: true, resultado });
    } catch (error) {
        res.status(500).json({ ok: false, error: 'Error añadiendo recinto' });
    }
});

router.delete('/:id', async (req, res) => {
    const idRecinto = req.params.id;
    try {
        const recinto = await Recinto.findByIdAndDelete(idRecinto);
        if (!recinto) {
            return res.status(404).json({ ok: false, error: `Error eliminando recinto ${idRecinto}` });
        }

        const eventosAsociados = await Eventos.find({ recinto: { $in: recinto} });
        if (eventosAsociados) {
            return res.status(400).json({ ok: false, error: `El recinto con id ${idRecinto} tiene ${eventosAsociados.length} eventos asociados`});
        }

        res.status(200).json({ ok: true, resultado: recinto });
    } catch (error) {
        res.status(404).json({ ok: false, error: `Error eliminando recinto ${idRecinto}` });
    }
});

module.exports = router;