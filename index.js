import express from "express";
import csrf from "csurf";
import cookieParser from "cookie-parser";
import usuarioRoutes from "./routes/usuarioRoutes.js";
import propiedadesRoutes from "./routes/propiedadesRoutes.js";
import appRoutes from './routes/appRoutes.js';
import apiRoutes from './routes/apiRoutes.js';
import db from "./config/db.js";

const port = process.env.PORT || 3000;

const app = express();

//Habilitar el envio de fomularios
app.use(express.urlencoded({ extended: true }));

//Habilitar cokie-parser
app.use(cookieParser());

//Habilitar CSRF
app.use(csrf({cookie: true}));


//Conexion a la base de datos
try 
{
    await db.authenticate();
    db.sync({alter: true});
    console.log("Conxión exitosa a base de datos.");
} catch (error) {
    console.error('Imposible conectarse a la base de datos:', error);
}

//Habilitar PUG
app.set("view engine", "pug");
app.set("views",  "./views"  );

//Habilitar carpeta publica
app.use(express.static("public"));

app.use("/", appRoutes);
app.use("/auth", usuarioRoutes);
app.use("/", propiedadesRoutes);
app.use("/api", apiRoutes);

app.listen(port, () => {
    console.log(`Example app listening at http://localhost:${port}`);
});
