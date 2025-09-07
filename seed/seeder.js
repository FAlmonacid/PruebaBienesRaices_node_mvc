import {exit} from "node:process";
import categorias from "./categorias.js";
import precios from "./precios.js";
import usuarios from "./usuarios.js";

import db from "../config/db.js";

import { Categoria, Precio, Usuario } from "../models/index.js";

const importarDatos = async () => {
    try {

        await Promise.all([
            db.authenticate(),
            db.sync(),
            Categoria.bulkCreate(categorias),
            Precio.bulkCreate(precios),
            Usuario.bulkCreate(usuarios),
        ]);

        /*
        //autenticar
        await db.authenticate();

        //crear columnas
        await db.sync();

        //insertar datos
        await Categoria.bulkCreate(categorias);
        await Precio.bulkCreate(Precios);
        */
        

        console.log("Datos importados correctamente...");   
        exit(0);        

    } catch (error) {
        console.log(error);
        exit(1)
    }
}



/*
const eliminarDatos = async () => {
    try {


        await Promise.all([
            db.authenticate(),
            //db.sync(),
            Precio.destroy({truncate: false})
        ]);

        await Promise.all([
            db.authenticate(),
            //db.sync(),
            Categoria.destroy({truncate: false}),
        ]);

        console.log("Tablas truncadas")

    } catch (error) {
        console.log(error);
        exit(1);
        
    }        
};
*/


const eliminarDatos = async () => {
    try {
    // usando promise 
   await Promise.all([ 
   Categoria.destroy({where: {}, TRUNCATE: true}), 
   Precio.destroy({where: {}, TRUNCATE: true}), 
   db.sync({force:true}) 
   ]) 
   console.log('datos eliminados')
    exit() 
   }
    catch (error) {
    console.log(error) 
   exit(1)
    } 
};




if (process.argv[2] === "-i") {
    importarDatos();
}   

if (process.argv[2] === "-e") {
    eliminarDatos();
}   
