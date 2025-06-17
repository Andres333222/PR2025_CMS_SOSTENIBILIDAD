export class ListUsuarioDto {
    id: number;
    perfil: {
        id: number;
        nombrePerfil: string;
    };
    entidad: any;
    nombres: string;
    apellidos: string;
    nombreUsuario: string;
    correoElectronico: string;
    accessToken: string;
    esActivo: boolean;
    nombresCompletos :string;

    constructor(
        id: number=0,
        perfil: {
            id: number;
            nombrePerfil: string;
      },
      entidad: any = null,
      nombres: string = '',
      apellidos: string='',
      nombreUsuario: string='',
      correoElectronico: string='',
      accessToken: string='',
      esActivo: boolean=false,
    ) {
      this.id = id;
      this.perfil = perfil;
      this.entidad = entidad;
      this.nombres = nombres;
      this.apellidos = apellidos;
      this.nombreUsuario = nombreUsuario;
      this.correoElectronico = correoElectronico;
      this.accessToken = accessToken;
      this.esActivo = esActivo;
      this.nombresCompletos = this.nombres+' '+this.apellidos;
    }
  }
