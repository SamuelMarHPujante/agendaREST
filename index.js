const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

// Importar enrutadores
const eventosRouter = require('./routes/eventos');
const recintosRouter = require('./routes/recintos');

const app = express();
const PUERTO = process.env.PORT || 8080;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // Por si sirves un front

// Conexión a MongoDB (usa variable de entorno para Render/Atlas o local por defecto)
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventos';
mongoose.connect(MONGO_URI)
    .then(() => console.log('Conectado a MongoDB'))
    .catch(err => console.error('Error conectando a MongoDB:', err));

// Cargar enrutadores
app.use('/eventos', eventosRouter);
app.use('/recintos', recintosRouter);

// Arrancar servidor
app.listen(PUERTO, () => {
    console.log(`Servidor escuchando en http://localhost:${PUERTO}`);
});