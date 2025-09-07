import jwt from "jsonwebtoken";
/*
// Así tambien funciona...
export  function generarId()  {
    return  Math.random().toString(36).substring(2) +
    Date.now().toString(36);
}
*/

const generarId = () => 
    Math.random().toString(36).substring(2) +
    Date.now().toString(36);


const generarJWT = (datos) => {
    return jwt.sign({id: datos.id , nombre: datos.nombre}, process.env.JWT_SECRET, {expiresIn: '1d'});
}       


export  { 
    generarId ,
    generarJWT
}

