const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const eventosRouter = require('./routes/eventos');
const recintosRouter = require('./routes/recintos');

const app = express();
const PUERTO = process.env.PORT || 8080;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/eventos';

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

mongoose.connect(MONGO_URI)
    .then(() => console.log('Conectado a MongoDB'))
    .catch(err => console.error('Error de conexión:', err));

app.use('/eventos', eventosRouter);
app.use('/recintos', recintosRouter);

app.listen(PUERTO, () => {
    console.log(`Servidor escuchando en http://localhost:${PUERTO}`);
});