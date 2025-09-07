import Categoria from "./Categoria.js";
import Precio from "./Precio.js";
import Propiedad from "./Propiedad.js";
import Usuario from "./Usuario.js";
import Mensaje from "./Mensaje.js";


Propiedad.belongsTo(Precio);
Propiedad.belongsTo(Categoria);
Propiedad.belongsTo(Usuario);
Propiedad.hasMany(Mensaje, {foreignKey: 'propiedadId'});
//Es lo mismo que esto
//Precio.hasOne(Propiedad);

//Mensaje.belongsTo(Propiedad); //
Mensaje.belongsTo(Propiedad, {foreignKey: 'propiedadId'});
Mensaje.belongsTo(Usuario);



export { Categoria, Precio, Propiedad, Usuario, Mensaje }    