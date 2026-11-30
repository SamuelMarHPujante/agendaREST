const mongoose = require('mongoose');
const Recinto = require('./models/recinto');
const Evento = require('./models/evento');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/eventos';

async function poblarBaseDatos() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('Conectado a MongoDB para cargar datos de prueba...');

        // Limpia colecciones previas si existen para evitar duplicados al re-ejecutar
        await Evento.deleteMany({});
        await Recinto.deleteMany({});

        // 1. Crear recintos variados en distintas localidades
        const recintos = await Recinto.insertMany([
            {
                nombre: 'Auditorio Municipal',
                direccion: 'Avenida de la Estación 12',
                localidad: 'Alicante',
                aforoMaximo: 1500
            },
            {
                nombre: 'Sala Puerto Alicante',
                direccion: 'Muelle de Levante s/n',
                localidad: 'Alicante',
                aforoMaximo: 800
            },
            {
                nombre: 'Palacio de Congresos',
                direccion: 'Calle de las Cortes 45',
                localidad: 'Valencia',
                aforoMaximo: 3000
            },
            {
                nombre: 'Teatro Principal',
                direccion: 'Calle de las Barcas 15',
                localidad: 'Valencia',
                aforoMaximo: 1200
            },
            {
                nombre: 'Arena Central Madrid',
                direccion: 'Avenida de la Ilustración 88',
                localidad: 'Madrid',
                aforoMaximo: 6500
            },
            {
                nombre: 'Espacio Cultural Norte',
                direccion: 'Paseo de la Alameda 24',
                localidad: 'Sevilla',
                aforoMaximo: 950
            }
        ]);

        const [
            auditorioAlicante,
            puertoAlicante,
            palacioValencia,
            teatroValencia,
            arenaMadrid,
            espacioSevilla
        ] = recintos;

        // 2. Crear eventos futuros y pasados con varios tipos de entrada
        const ahora = Date.now();
        const diaMs = 24 * 60 * 60 * 1000;

        await Evento.insertMany([
            {
                nombre: 'Summer Party 2026',
                fecha: new Date(ahora + 12 * diaMs),
                recinto: auditorioAlicante._id,
                entradas: [
                    { tipo: 'General', precio: 25, disponibles: 150 },
                    { tipo: 'VIP', precio: 75, disponibles: 35 },
                    { tipo: 'Backstage', precio: 130, disponibles: 10 }
                ]
            },
            {
                nombre: 'Noche Electrónica del Puerto',
                fecha: new Date(ahora + 22 * diaMs),
                recinto: puertoAlicante._id,
                entradas: [
                    { tipo: 'General', precio: 20, disponibles: 200 },
                    { tipo: 'VIP', precio: 60, disponibles: 25 }
                ]
            },
            {
                nombre: 'Concierto Pasado Alicante',
                fecha: new Date(ahora - 12 * diaMs),
                recinto: auditorioAlicante._id,
                entradas: [
                    { tipo: 'General', precio: 18, disponibles: 0 },
                    { tipo: 'VIP', precio: 50, disponibles: 0 }
                ]
            },
            {
                nombre: 'Festival Indie Mediterráneo',
                fecha: new Date(ahora + 30 * diaMs),
                recinto: palacioValencia._id,
                entradas: [
                    { tipo: 'General', precio: 42, disponibles: 300 },
                    { tipo: 'VIP', precio: 95, disponibles: 60 },
                    { tipo: 'Abono Fin de Semana', precio: 110, disponibles: 80 }
                ]
            },
            {
                nombre: 'Gala Sinfónica de Otoño',
                fecha: new Date(ahora + 18 * diaMs),
                recinto: teatroValencia._id,
                entradas: [
                    { tipo: 'Patio', precio: 55, disponibles: 90 },
                    { tipo: 'Palco', precio: 85, disponibles: 16 }
                ]
            },
            {
                nombre: 'Maratón de Comedia en Vivo',
                fecha: new Date(ahora + 7 * diaMs),
                recinto: arenaMadrid._id,
                entradas: [
                    { tipo: 'General', precio: 32, disponibles: 500 },
                    { tipo: 'VIP', precio: 70, disponibles: 100 },
                    { tipo: 'Grada', precio: 22, disponibles: 400 }
                ]
            },
            {
                nombre: 'Encuentro de Desarrolladores Web',
                fecha: new Date(ahora + 55 * diaMs),
                recinto: arenaMadrid._id,
                entradas: [
                    { tipo: 'Estudiante', precio: 15, disponibles: 120 },
                    { tipo: 'General', precio: 45, disponibles: 220 },
                    { tipo: 'Empresa', precio: 90, disponibles: 50 }
                ]
            },
            {
                nombre: 'Ciclo Flamenco Contemporáneo',
                fecha: new Date(ahora + 25 * diaMs),
                recinto: espacioSevilla._id,
                entradas: [
                    { tipo: 'General', precio: 28, disponibles: 140 },
                    { tipo: 'VIP', precio: 65, disponibles: 20 }
                ]
            },
            {
                nombre: 'Evento Caducado Sevilla',
                fecha: new Date(ahora - 25 * diaMs),
                recinto: espacioSevilla._id,
                entradas: [
                    { tipo: 'General', precio: 15, disponibles: 0 }
                ]
            }
        ]);

        console.log('Base de datos poblada correctamente con 6 recintos y 9 eventos.');
    } catch (error) {
        console.error('Error al poblar la base de datos:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Desconectado de MongoDB.');
    }
}

poblarBaseDatos();