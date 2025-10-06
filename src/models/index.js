import { Colegio } from "./Colegio.js";
import { Cafeteria } from "./Cafeteria.js";
import { Estudiante } from "./Estudiante.js";

Colegio.hasOne(Cafeteria, { foreignKey: "colegioId", onDelete: "CASCADE" });
Cafeteria.belongsTo(Colegio, { foreignKey: "colegioId" });

Colegio.hasMany(Estudiante, { foreignKey: "colegioId", onDelete: "CASCADE" });
Estudiante.belongsTo(Colegio, { foreignKey: "colegioId" });

Cafeteria.hasMany(Estudiante, { foreignKey: "cafeteriaId" });
Estudiante.belongsTo(Cafeteria, { foreignKey: "cafeteriaId" });

export { Colegio, Cafeteria, Estudiante };
