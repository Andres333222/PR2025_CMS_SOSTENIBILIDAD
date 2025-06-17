import { CoreMenu } from '@core/types'

export const menu: CoreMenu[] = [

  {
    id: 'configuration',
    title: 'Configuración',
    type: 'collapsible',
    role: ['Administrador','GestorContenido','GestorFuncional','Externo'], //? To hide collapsible based on user role
    icon: 'users',
    children: [
      {
        id: 'usuarios',
        title: 'Usuarios',
        type: 'item',
        icon: 'circle',
        url: 'configuracion/usuarios',
        role: ['Administrador','GestorFuncional']
      },
      {
        id: 'tematicas',
        title: 'Temáticas',
        type: 'item',
        icon: 'circle',
        url: 'configuracion/tematicas',
        role: ['Administrador']
      },
      {
        id: 'publicaciones',
        title: 'Publicaciones',
        type: 'item',
        icon: 'circle',
        url: 'configuracion/publicaciones',
        role: ['Administrador', 'GestorContenido','GestorFuncional','Externo']
      },
      {
        id: 'auditoria',
        title: 'Auditoría',
        type: 'item',
        icon: 'circle',
        url: 'configuracion/auditoria',
        role: ['Administrador']
      },
    ]
  }
]
