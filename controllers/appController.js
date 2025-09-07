import { Sequelize } from "sequelize";
import {Propiedad, Categoria, Precio} from '../models/index.js';

const inicio = async  (req, res) => {

    const [precios, categorias, casas, departamentos] = await Promise.all([
        Precio.findAll({raw:true}),
        Categoria.findAll({raw:true}),
        Propiedad.findAll({
            limit: 3,
            where: {
                categoriaId: 1
            },
            include:[ 
                {
                    model: Precio,
                    as: 'precio'
                }
            ],
            order: [
                ['createdAt', 'DESC']       
            ] 
        }),
        Propiedad.findAll({
            limit: 3,
            where: {
                categoriaId: 2
            },
            include:[ 
                {
                    model: Precio,
                    as: 'precio'
                }
            ],
            order: [
                ['createdAt', 'DESC']       
            ] 
        }),

    ])

    //console.log(categorias);

    res.render('inicio', {
        pagina: 'Inicio',
        categorias,
        precios,
        casas,
        departamentos,
        csrfToken: req.csrfToken()
    });
}


const categoria = async (req, res) => {
    const {id} = req.params;

    const categoria = await Categoria.findByPk(id);
    if (!categoria) {
        return res.redirect('/404'); 
    }


    const propiedades = await Propiedad.findAll({
        where: {
            categoriaId: id
        },
        include:[ 
            {
                model: Precio,
                as: 'precio'
            }
        ] 
    });

    res.render('categoria', {
        pagina: `${categoria.nombre}s a la Venta`,
        propiedades,
        csrfToken: req.csrfToken()
    }); 
}

const noEncontrado = (req, res) => {
    res.render('404', {
        pagina: 'No Encontrado',
        csrfToken: req.csrfToken()
    });
}

const buscador = async (req, res) => {
    const { termino } = req.body;
    if (!termino.trim()) {
        return res.redirect('back');
    }

    const propiedades = await Propiedad.findAll({
        where: {
            titulo: {
                [Sequelize.Op.like]: '%' + termino + '%'
            }
        },
        include:[
            {
                model: Precio, as: 'precio'
            }   
        ]
    });

    res.render('busqueda', {
        pagina: 'Resultado de Busqueda',
        propiedades,
        csrfToken: req.csrfToken()
    });
}   

export {
    inicio,
    categoria,
    noEncontrado,
    buscador
}
