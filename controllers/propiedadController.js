import {validationResult} from 'express-validator';
import {Precio, Categoria, Propiedad, Mensaje, Usuario} from "../models/index.js";
import {unlink} from "node:fs/promises"
import {esVendedor, formatearFecha} from "../helpers/index.js";


const admin = async (req, res)  =>  {
    const {pagina: paginaActual} = req.query

    const expReg = /^[1-9]$/
    if (!expReg.test(paginaActual)) {
        return res.redirect("/mis-propiedades?pagina=1");
    }

    try {

        const limit = 20; // Este es el paginador.
        const offset = ((paginaActual * limit ) - limit);

        const {id}  = req.usuario;

        const [propiedades, total] = await Promise.all([
            Propiedad.findAll({
                limit,
                offset,
                where: {
                        usuarioId: id
                    
                },
                include: [
                        { model: Categoria, as : 'categoria' },
                        { model: Precio, as : 'precio' },
                        { model: Mensaje, as : 'mensajes' }
                ]
            }),
            Propiedad.count({
                where: {
                        usuarioId: id
                }
            })
        ]);

        res.render("propiedades/admin", {
            pagina: "Mis Propiedades",
            propiedades,    
            csrfToken: req.csrfToken() ,
            paginas: Math.ceil(total / limit),
            paginaActual,
            total,
            offset,
            limit
        });
            
    } catch (error) {
        console.log(error)
    }

}


const crear = async  (req, res) => {
    //Consultar 
    const [precios, categorias] = await Promise.all([ 
        Precio.findAll(),
        Categoria.findAll() 
    ]); 

    res.render("propiedades/crear", {
        pagina: "Crear Propiedades",
        csrfToken: req.csrfToken(), 
        precios,
        categorias,
        datos: {}
    });
}   

const guardar = async (req, res) => {

    //Validación
    const resultado = validationResult(req);
    if(!resultado.isEmpty()) {
        const [precios, categorias] = await Promise.all([
            Precio.findAll(),
            Categoria.findAll()
        ]);

        return res.render("propiedades/crear", {
            pagina: "Crear Propiedades",
            csrfToken: req.csrfToken() , 
            precios,
            categorias,
            errores: resultado.array(),
            datos: req.body
        });
    };

    //Grabar en la BD
    //console.log(req.body);

    const {titulo, descripcion, wc, estacionamiento, habitaciones, calle, lat, lng, categoria: categoriaId, precio: precioId } = req.body

    const usuarioId = req.usuario.id;
    //const { id: usuarioId } = req.usuario;  <- Esto es lo mismo pero de otra forma


    try {
        const propiedadGuardada = await Propiedad.create({
            titulo, 
            descripcion, 
            wc, 
            estacionamiento,
            habitaciones, 
            calle, 
            lat, 
            lng, 
            categoriaId, 
            precioId,
            usuarioId,
            imagen : ''
        });


        const { id } = propiedadGuardada;

        console.log("Agregar Imagen");
        res.redirect(`/propiedades/agregar-imagen/${id}`);     

    } catch (error) {
        console.log("Con errrror " + error);
        
    }


};


const agregarImagen = async (req, res) => {

    //Que la propiedad exista
    const {id}  = req.params;

    const propiedad = await Propiedad.findByPk(id);
    if(!propiedad) {
        return res.redirect("/mis-propiedades");
    }

    //Que no esté publicada
    if(propiedad.publicado) {
        return res.redirect("/mis-propiedades");
    }

    //Que la propiedad pertenece a quien publica la pagina
    if (propiedad.usuarioId.toString() !== req.usuario.id.toString()) {
        return res.redirect("/mis-propiedades");
    }


    res.render("propiedades/agregar-imagen", {
        pagina: `Agregar Imagen a: ${propiedad.titulo}` ,
        csrfToken: req.csrfToken() ,
        propiedad

    });

};

const almacenarImagen = async (req, res, next) => {

    //Que la propiedad exista
    const {id}  = req.params;

    const propiedad = await Propiedad.findByPk(id);
    if(!propiedad)  
        return res.redirect("/mis-propiedades");

    //Que no esté publicada
    if(propiedad.publicado) 
       return res.redirect("/mis-propiedades");

    //Que la propiedad pertenece a quien publica la pagina
    if (propiedad.usuarioId.toString() !== req.usuario.id.toString()) 
        return res.redirect("/mis-propiedades");
    

    try {
        //Almacenar la imagen
        propiedad.imagen = req.file.filename;
        propiedad.publicado = 1;
        await propiedad.save();

        next();
        
    } catch (error) {
        console.log( error);
    }

}


const editar = async (req, res) => {
    const {id} = req.params;
  
    const propiedad = await Propiedad.findByPk(id);
    if(!propiedad)  
        return res.redirect("/mis-propiedades");

    //Que la propiedad pertenece a quien publica la pagina
    if (propiedad.usuarioId.toString() !== req.usuario.id.toString()) 
        return res.redirect("/mis-propiedades");
    


    //Consultar 
    const [precios, categorias] = await Promise.all([ 
        Precio.findAll(),
        Categoria.findAll() 
    ]); 

    res.render("propiedades/editar", {
        pagina: `Editar Propiedades : ${propiedad.titulo}` ,
        csrfToken: req.csrfToken(), 
        precios,
        categorias,
        datos: propiedad
    });

}


const guardarCambios = async (req, res) => {

    //Verificar la validación
    const resultado = validationResult(req);
    if(!resultado.isEmpty()) {
        const [precios, categorias] = await Promise.all([
            Precio.findAll(),
            Categoria.findAll()
        ])

        
        return res.render("propiedades/editar", {
            pagina: "Editar Propiedades",
            csrfToken: req.csrfToken(), 
            precios,
            categorias,
            errores: resultado.array(),
            datos: req.body
        })
    }

    const {id} = req.params;
  
    const propiedad = await Propiedad.findByPk(id);
    if(!propiedad)  
        return res.redirect("/mis-propiedades");

    //Que la propiedad pertenece a quien publica la pagina
    if (propiedad.usuarioId.toString() !== req.usuario.id.toString()) 
        return res.redirect("/mis-propiedades");
    

    try {
        console.log(propiedad)

        const {titulo, descripcion, wc, estacionamiento, habitaciones, calle, lat, lng, categoria: categoriaId, precio: precioId } = req.body

        propiedad.set ({
            titulo, 
            descripcion, 
            wc, 
            estacionamiento,
            habitaciones, 
            calle, 
            lat, 
            lng, 
            categoriaId, 
            precioId
        })

        await propiedad.save();

        res.redirect("/mis-propiedades");

    } catch (error) {
        console.log(error)
    }


}

const eliminar = async (req, res) => {
    const {id} = req.params;
  
    const propiedad = await Propiedad.findByPk(id);
    if(!propiedad)  
        return res.redirect("/mis-propiedades");

    //Que la propiedad pertenece a quien publica la pagina
    if (propiedad.usuarioId.toString() !== req.usuario.id.toString()) 
        return res.redirect("/mis-propiedades");


    try {
        await propiedad.destroy();
        await unlink(`public/uploads/${propiedad.imagen}`);
        res.redirect("/mis-propiedades");
    } catch (error) {
        console.log(error)
    }

}

// modifica el estado de la propiedad
const cambiarEstado = async (req, res) => {
    const {id} = req.params;
  
    const propiedad = await Propiedad.findByPk(id);
    if(!propiedad)  
        return res.redirect("/mis-propiedades");

    //Que la propiedad pertenece a quien publica la pagina
    if (propiedad.usuarioId.toString() !== req.usuario.id.toString()) 
        return res.redirect("/mis-propiedades");


    propiedad.publicado = !propiedad.publicado;
    await propiedad.save();

    res.json(
        {
            resultado: "ok"
        }
    );
};



//Area publica

const mostrarPropiedad = async (req, res) => {
    const {id} = req.params;
    const propiedad = await Propiedad.findByPk(id,{
        include: [
            { model: Categoria, as : 'categoria' },
            { model: Precio, as : 'precio' }
        ]   
    });
  
    if(!propiedad || !propiedad.publicado )  
        return res.redirect("/404");

    res.render("propiedades/mostrar", {
        propiedad,
        titulo : propiedad.titulo,
        csrfToken: req.csrfToken(), 
        usuario : req.usuario,
        esVendedor: esVendedor(req.usuario?.id, propiedad.usuarioId)

    });



}

const enviarMensaje = async (req, res) => {
    const {id} = req.params;
    const propiedad = await Propiedad.findByPk(id,{
        include: [
            { model: Categoria, as : 'categoria' },
            { model: Precio, as : 'precio' }
        ]   
    });
  
    if(!propiedad)  
        return res.redirect("/404");

    //Renderizar en caso de errores
    //Validación
    const resultado = validationResult(req);
    if(!resultado.isEmpty()) {
        const [precios, categorias] = await Promise.all([
            Precio.findAll(),
            Categoria.findAll()
        ]);

        return res.render("propiedades/mostrar", {
            propiedad,
            titulo : propiedad.titulo,
            csrfToken: req.csrfToken(), 
            usuario : req.usuario,
            esVendedor: esVendedor(req.usuario?.id, propiedad.usuarioId),
            errores: resultado.array(),
        });
    };

    //Grabar los mensaje en la BD 
    const {mensaje} = req.body;
    const {id: propiedadId} = req.params;
    const {id: usuarioId} = req.usuario;
  
    await Mensaje.create({
        mensaje,
        propiedadId,
        usuarioId
    });

    /*
    res.render("propiedades/mostrar", {
        propiedad,
        titulo : propiedad.titulo,
        csrfToken: req.csrfToken(), 
        usuario : req.usuario,
        esVendedor: esVendedor(req.usuario?.id, propiedad.usuarioId),
        errores: resultado.array(),
        enviado: true,
    });
    */
    // En vez del render de arriba puede ir este redirect de abajo
    res.redirect(`/`);

};


//Leer mensajes recibidos
const verMensajes = async (req, res) => {
    const {id} = req.params;
  

    const propiedad = await Propiedad.findByPk(id,{
        include: [
            { model: Mensaje, as : 'mensajes',
                include: [
                    { model: Usuario.scope('eliminarPassword'), as : 'usuario' }
                ]   
             }
        ]   
    });
    if(!propiedad)  
        return res.redirect("/mis-propiedades");

    //Que la propiedad pertenece a quien publica la pagina
    if (propiedad.usuarioId.toString() !== req.usuario.id.toString()) 
        return res.redirect("/mis-propiedades");


    res.render('propiedades/mensajes', {
        pagina: "Mensajes de Propiedades",
        mensajes: propiedad.mensajes,
        formatearFecha
    });
}

export { 
    admin,
    crear,
    guardar,
    agregarImagen,
    almacenarImagen,
    editar,
    guardarCambios,
    eliminar,
    cambiarEstado,
    mostrarPropiedad,
    enviarMensaje,
    verMensajes
};