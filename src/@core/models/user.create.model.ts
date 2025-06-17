export class CreateUsuarioDto {
    id: number = 0;
    perfilId: number = 0;
    entidadId: number = 0;
    nombres: string = '';
    apellidos: string = '';
    nombreUsuario: string = '';
    correoElectronico: string = '';
    esActivo: boolean = true;
    usuarioCreacion?: number = 0;

    constructor() {}
}
 