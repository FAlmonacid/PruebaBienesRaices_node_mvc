import {validationResult, check} from "express-validator";
import bcrypt from "bcrypt";
import Usuario from "../models/Usuario.js";
import {generarId, generarJWT} from "../helpers/tokens.js";
import {emailRegistro, emailOlvidePassword} from "../helpers/emails.js";


const formularioLogin = (req, res)  => {
    res.render("auth/login", {
        errores: null,
        pagina: 'Iniciar Sesión',
        csrfToken: req.csrfToken()
    } );
};

const autenticar = async (req, res) => {
    await Promise.all([
        check('email').isEmail().withMessage('El email es obligatorio').run(req),
        check('password')
            .notEmpty().withMessage('La password no puede estar vacia').run(req)
    ]);

    const errors = validationResult(req);
    if(!errors.isEmpty()) {
        return res.render('auth/login', {
            pagina: 'Iniciar Sesión',
            errores: errors.array(),
            csrfToken: req.csrfToken()
        })
    }

    const {email} = req.body;
    const usuario = await Usuario.findOne({where: {email}});
    if(!usuario) {
        return res.render('auth/login', {
            pagina: 'Iniciar Sesión',
            errores: [{msg: 'El usuario no existe'}],
            csrfToken: req.csrfToken()
        })
    }

    //Revisar que esté verificado
    if(!usuario) {
        return res.render('auth/login', {
            pagina: 'Iniciar Sesión',
            errores: [{msg: 'El usuario no está confirmado'}],
            csrfToken: req.csrfToken()
        })
    }

    if (!bcrypt.compareSync(req.body.password, usuario.password)) {
        return res.render('auth/login', {
            pagina: 'Iniciar Sesión',
            errores: [{msg: 'La password es incorrecta'}],
            csrfToken: req.csrfToken()
        })
    }   


    //Autenticar al usuario
    const token = generarJWT({id: usuario.id, nombre: usuario.nombre});

    return res.cookie('_token', token, {
        httpOnly: true
        //secure: true,
        //sameSite: 'none'
    }).redirect('/mis-propiedades');



}

const cerrarSesion = (req, res) => {
    return res.clearCookie('_token').status(200).redirect('/auth/login');
}

const formularioRegistro = (req, res) => {
    res.render('auth/registro', {
        pagina: 'Crear Cuenta',
        csrfToken: req.csrfToken()
    });
};

const registrar = async (req, res) => {

    //Validar los datos antes de guardarlos
    await Promise.all([
        check('nombre').notEmpty().withMessage('El nombre es obligatorio').run(req),
        check('email').isEmail().withMessage('El email es obligatorio').run(req),
        check('password')
            .notEmpty().withMessage('La password no puede estar vacia')
            .isLength({min: 6}).withMessage('El largo mínimo es de 6 caracteres')
            .isLength({max: 16}).withMessage('El largo máximo es de 16 caracteres').run(req),
        check('repetir-password').equals(req.body.password).withMessage('El password no coincide').run(req)
    ]);

    const errors = validationResult(req);

    if(!errors.isEmpty()) {
        return res.render('auth/registro', {
            pagina: 'Crear Cuenta',
            errores: errors.array(),
            usuario: {
                nombre: req.body.nombre,
                email: req.body.email
            },
            csrfToken: req.csrfToken()
        })
    }

    const {nombre, email} = req.body;
    const existeUsuario = await Usuario.findOne({where: {email}});
    if(existeUsuario) {
        return res.render('auth/registro', {
            pagina: 'Crear Cuenta',
            errores: [{msg: 'El email ya existe'}],
            usuario: {
                nombre: nombre,
                email: email,
                csrfToken: req.csrfToken()

            }
        })
    }


    const usuario = await Usuario.create({
        nombre,
        email,
        password: req.body.password,
        token: generarId()}
    );


    //enviar email de confirmación
    emailRegistro({
        email: usuario.email,
        nombre: usuario.nombre,
        token: usuario.token
    })

    //Mensaje de confirmación  
    res.render('templates/mensaje', {
        pagina: 'Cuenta Creada Correctamente',
        mensaje: 'Hemos enviado un email a ' + email + ' para confirmar tu cuenta'
    })
};

const confirmar = async (req, res) => {
    const {token} = req.params;

    const usuario = await Usuario.findOne({where: {token}});
    if(!usuario) {
        return res.render('auth/confirmar-cuenta', {
            pagina: 'Error al confirmar tu cuenta',
            mensaje: 'Hubo un error al confirmar tu cuenta',
            error : true
        })
    }

    usuario.token = null;
    usuario.confirmado = true;
    await usuario.save();


    return res.render('auth/confirmar-cuenta', {
        pagina: 'Confirmación OK',
        mensaje: 'La cuenta fue confirmada corrrectamente',
        error : false,
        csrfToken: req.csrfToken()

    })
}            


const formularioOlvidePassword = (req, res) => {
    res.render('auth/olvide-Password', {
        pagina: 'Recuperar contraseña',
        csrfToken: req.csrfToken()

    });
};


const resetPassword =  async (req, res) => {

    await Promise.all([
        check('email').isEmail().withMessage('El email es obligatorio').run(req)
    ]);

    const errors = validationResult(req);

    if(!errors.isEmpty()) {
        return res.render('auth/olvide-Password', {
            pagina: 'Recuperar tu acceso a Bienes Raices',
            errores: errors.array(),
            csrfToken: req.csrfToken()
        })
    }

    const {email} = req.body;
    const usuario = await Usuario.findOne({where: {email}});
    if(!usuario) {
        return res.render('auth/olvide-Password', {
            pagina: 'Recuperar tu acceso a Bienes Raices',
            errores: [{msg: 'El usuario no existe'}],
            csrfToken: req.csrfToken()
        })
    }


    usuario.token=generarId();
    await usuario.save();

    //enviar email de confirmación
    emailOlvidePassword({
        email: usuario.email,
        nombre: usuario.nombre,
        token: usuario.token
    })

    //Mensaje de confirmación  
    res.render('templates/mensaje', {
        pagina: 'Recuperar contraseña',
        mensaje: 'Hemos enviado un email a ' + email + ' para que puedas resetear tu password, revisa tu correo'
    })




};


const comprobarToken = async (req, res) => {
    const {token} = req.params;
    const usuario = await Usuario.findOne({where: {token}});
    if(!usuario) {
        return res.render('auth/confirmar-cuenta', {
            pagina: 'Recuperar contraseña',
            mensaje: 'Hubo un error al confirmar tu cuenta',
            error: true
        })
    }

    res.render('auth/reset-Password', {
        pagina: 'Resetear password',
        csrfToken: req.csrfToken()
    })


}   

           
const nuevoPassword = async (req, res) => {
    await Promise.all([
        check('password')
            .notEmpty().withMessage('La password no puede estar vacia')
            .isLength({min: 6}).withMessage('El largo mínimo es de 6 caracteres')
            .isLength({max: 16}).withMessage('El largo máximo es de 16 caracteres').run(req)
    ]);

    const errors = validationResult(req);
    if(!errors.isEmpty()) {
        return res.render('auth/reset-Password', {
            pagina: 'Resetear password',
            errores: errors.array(),
            csrfToken: req.csrfToken()
        })
    }

    const {token} = req.params;
    const {password} = req.body;

    const usuario = await Usuario.findOne({where: {token}});

    const salt = await bcrypt.genSalt();
    usuario.password = await bcrypt.hash(password, salt);
    usuario.token = null;
    await usuario.save();

    res.render('auth/confirmar-cuenta', {
        pagina: 'Cuenta restablecida Correctamente',
        mensaje: 'El password se guardó correctamente'
    })

}


export  { 
    formularioLogin,
    autenticar,
    cerrarSesion,
    formularioRegistro,
    formularioOlvidePassword,
    confirmar,
    registrar,
    resetPassword,
    comprobarToken,
    nuevoPassword

}