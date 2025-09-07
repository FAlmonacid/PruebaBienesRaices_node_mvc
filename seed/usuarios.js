import bcrypt from "bcrypt";

const usuarios = [ {
    nombre: 'Admin',
    email: 'algo@algo.com',
    confirmado: 1,
    password: bcrypt.hashSync('123456', 10)

}]

export default usuarios;
