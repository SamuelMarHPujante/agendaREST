const mongoose = require('mongoose');
const Recinto = require('./models/recinto');
const Evento = require('./models/evento');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/eventos';

async function poblarBaseDatos() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Conectado a MongoDB para cargar datos iniciales...');

        // Limpia colecciones previas si existen para evitar duplicados al re-ejecutar
        await Evento.deleteMany({});
        await Recinto.deleteMany({});

        // 1. Crear recintos
        const recintos = await Recinto.insertMany([
            {
                nombre: 'Auditorio Municipal',
                direccion: 'Avenida de la Estación 12',
                localidad: 'Alicante',
                aforoMaximo: 1500
            },
            {
                nombre: 'Palacio de Congresos',
                direccion: 'Calle de las Cortes 45',
                localidad: 'Valencia',
                aforoMaximo: 3000
            }
        ]);

        const [auditorio, palacio] = recintos;

        // 2. Crear eventos relacionados por ID de recinto y con subdocumentos de entradas
        const ahora = Date.now();
        const diaMs = 24 * 60 * 60 * 1000;

        await Evento.insertMany([
            {
                nombre: 'Summer Party 2026',
                fecha: new Date(ahora + 15 * diaMs),
                recinto: auditorio._id,
                entradas: [
                    { tipo: 'General', precio: 25, disponibles: 120 },
                    { tipo: 'VIP', precio: 75, disponibles: 30 }
                ]
            },
            {
                nombre: 'Festival Indie Mediterráneo',
                fecha: new Date(ahora + 40 * diaMs),
                recinto: palacio._id,
                entradas: [
                    { tipo: 'General', precio: 40, disponibles: 250 },
                    { tipo: 'VIP', precio: 90, disponibles: 50 }
                ]
            },
            {
                nombre: 'Concierto Pasado Prueba',
                fecha: new Date(ahora - 10 * diaMs),
                recinto: auditorio._id,
                entradas: [
                    { tipo: 'General', precio: 20, disponibles: 0 }
                ]
            }
        ]);

        console.log('Base de datos poblada correctamente con recintos y eventos.');
    } catch (error) {
        console.error('Error al poblar la base de datos:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Desconectado de MongoDB.');
    }
}

poblarBaseDatos();