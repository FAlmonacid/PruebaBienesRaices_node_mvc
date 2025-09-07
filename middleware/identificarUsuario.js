import jwt from "jsonwebtoken";
import Usuario from "../models/Usuario.js";

const identificarUsuario = async (req, res, next) => { // Middleware para identificar el usuario
    const {_token} = req.cookies; // Recoger el token de la cookie
    if (!_token) {
        req.usuario=null;
        return next();
    }

    try {
        const decode = jwt.verify(_token, process.env.JWT_SECRET);
        const usuario = await Usuario.scope('eliminarPassword').findByPk(decode.id); 

        if (usuario) {
            req.usuario = usuario;
        } 
        
        return next();

        


    } catch (error) {
        console.log(error);
        return res.clearCookie("_token").redirect('/auth/login');
    }


    /*
    const decode = jwt.verify(token, process.env.JWT_SECRET);
    req.usuario = await Usuario.scope('eliminarPassword').findByPk(decode.id);
    next();
    */
}

export default identificarUsuario;