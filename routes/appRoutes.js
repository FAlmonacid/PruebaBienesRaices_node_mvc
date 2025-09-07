import express from 'express'; 
import {inicio, categoria, noEncontrado, buscador } from '../controllers/appController.js';


const router = express.Router();

// Paginas de inicio
router.get("/", inicio);

// Categoria
router.get("/categorias/:id", categoria);

// Pagina 404
router.get("/404", noEncontrado);

// Buscador
//router.post("/busqueda", buscador);
router.post("/buscador", buscador);

export default router;
