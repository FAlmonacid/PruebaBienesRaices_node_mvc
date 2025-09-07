import nodemailer from 'nodemailer';

const emailRegistro = async (datos) => {

    const transport = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
    });

    const {email, nombre, token} = datos;

    //enviar email de confirmación
    const info = await transport.sendMail({
        from: "APPS - Administrador de Bienes Raices",
        to: email,
        subject: 'Comprueba tu cuenta en Bienes Raices.com',
        text: 'Comprueba tu cuenta en APPS',
        html: 
        `<p>Hola: ${nombre}, comprueba tu cuenta en Bienes Raices.</p>

        <p>Tu cuenta ya esta lista, solo debes comprobarla en el siguiente enlace:

            <a href="${process.env.BACKEND_URL}:${process.env.PORT ?? 3000}/auth/confirmar/${token}">Comprobar Cuenta</a>
        
        </p>

        <p>Si tu no creaste esta cuenta, puedes ignorar este mensaje</p>

        
        `
    });

    console.log('Email enviado: %s', info.messageId, info.response);


}   


const emailOlvidePassword = async (datos) => {

    const transport = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: process.env.EMAIL_PORT,
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
    });

    const {email, nombre, token} = datos;

    //enviar email de confirmación
    const info = await transport.sendMail({
        from: "APPS - Administrador de Bienes Raices",
        to: email,
        subject: 'Restablece tu password en APPS - Bienes Raices.com',
        text: 'Restablece tu password',
        html: 
        `<p>Hola: ${nombre}, has solicitado reestablecer tu password</p>

        <p>sigue el siguente enlace para obtener un password nuevo:

            <a href="${process.env.BACKEND_URL}:${process.env.PORT ?? 3000}/auth/olvide-password/${token}">Resetea password</a>
        
        </p>

        <p>Si tu no solicitaste el reseteo de la pasword, puedes ignorar este mensaje</p>

        
        `
    });

    console.log('Email enviado: %s', info.messageId, info.response);


}   




export  { 
    emailRegistro ,
    emailOlvidePassword
}