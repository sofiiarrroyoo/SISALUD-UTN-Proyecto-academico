import { Estado } from "./EstadoTurno.js"
import { SolapamientoDeDisponibilidades, DisponibilidadInvalida, DisponibilidadInexistente } from "../excepciones/excepcionesMedicos.js"
import { Servicio, TipoServicio} from "./Servicio.js"
import { ServicioInexistente, ServicioYaExistente, ServicioInvalido } from "../excepciones/excepcionesServicios.js"
import { Turno } from "./Turno.js"
import { EspacioEnAgenda } from "./EspacioAgenda.js"

export class Medico {
    //turnosReservados = [];
    constructor(id, nombre, apellido, email, servicios, sedes = [], espaciosAgenda = []) {
        this.id = id;
        this.nombre = nombre;
        this.apellido = apellido;
        this.email = email;
        this.servicios = []
        this.sedes = sedes
        this.disponibilidades = []
        this.espaciosAgenda = []
    }

   /* agregarTurno(turno){
        this.turnosReservados.push(turno);  
    }*/


    generarTurnosMensuales() { 
        const disponibilidades = this.obtenerDisponibilidades();
        const servicios = this.obtenerServicios();
        
        // Creamos una lista temporal local para no alterar el estado a mitad del bucle
        const espaciosCalculados = []; 

        if (disponibilidades.length === 0) return espaciosCalculados;
        
        // Tomamos la duración por defecto de manera segura
        const duracionMins = servicios[0]?.duracionEnMins ?? 30;

        let idContador = 1;

        for (const disponibilidad of disponibilidades) {
            const [horaInicioH, horaInicioM] = disponibilidad.horaInicio.split(":").map(Number);
            const [horaFinH, horaFinM] = disponibilidad.horaFin.split(":").map(Number);

            let minutosActuales = horaInicioH * 60 + horaInicioM;
            const minutosFin = horaFinH * 60 + horaFinM;

            while (minutosActuales + duracionMins <= minutosFin) {
                const horas = Math.floor(minutosActuales / 60).toString().padStart(2, "0");
                const minutos = (minutosActuales % 60).toString().padStart(2, "0");
                const hora = `${horas}:${minutos}`;

                const fechaFormateada = disponibilidad.numero 
                    ? `${disponibilidad.numero} de ${disponibilidad.mes} de ${disponibilidad.anio || 2026}`
                    : disponibilidad.dia;

                const nuevoEspacio = new EspacioEnAgenda(
                    idContador++,
                    fechaFormateada, 
                    hora,
                    disponibilidad.sede
                );

                espaciosCalculados.push(nuevoEspacio);
                minutosActuales += duracionMins;
            }
        }
        return espaciosCalculados;
    }
    /*
    generarTurnosMensuales() { 
        const disponibilidades = this.obtenerDisponibilidades();
        const servicios = this.obtenerServicios();
        
        const espaciosCalculados = [] 
        this.espaciosAgenda = []; 

        if (disponibilidades.length === 0) return this.espaciosAgenda;
        const duracionMins = servicios[0]?.duracionEnMins ?? 30;

        let idContador = 1;

        for (const disponibilidad of disponibilidades) {
            const [horaInicioH, horaInicioM] = disponibilidad.horaInicio.split(":").map(Number);
            const [horaFinH, horaFinM] = disponibilidad.horaFin.split(":").map(Number);

            let minutosActuales = horaInicioH * 60 + horaInicioM;
            const minutosFin = horaFinH * 60 + horaFinM;

            while (minutosActuales + duracionMins <= minutosFin) {
                const horas = Math.floor(minutosActuales / 60).toString().padStart(2, "0");
                const minutos = (minutosActuales % 60).toString().padStart(2, "0");
                const hora = `${horas}:${minutos}`;

                const fechaFormateada = disponibilidad.numero 
                    ? `${disponibilidad.numero} de ${disponibilidad.mes} de ${disponibilidad.anio || 2026}`
                    : disponibilidad.dia;
                // INSTANCIAMOS EL ESPACIO EN AGENDA EN LUGAR DEL TURNO
                const nuevoEspacio = new EspacioEnAgenda(
                    idContador++,
                    fechaFormateada, 
                    hora,
                    disponibilidad.sede
                );

                this.espaciosAgenda.push(nuevoEspacio);
                minutosActuales += duracionMins;
            }
        }
        return this.espaciosAgenda;
    }*/

    recalcularAgenda() {
        const tieneServicios = this.servicios && this.servicios.length > 0;
        const tieneDisponibilidades = this.disponibilidades && this.disponibilidades.length > 0;

        // Si le falta algo, solo conservamos los que ya estaban reservados por pacientes
        if (!tieneServicios || !tieneDisponibilidades) {
            this.espaciosAgenda = this.espaciosAgenda ? this.espaciosAgenda.filter(e => e.ocupado) : [];
            return;
        }

        // 🌟 CORREGIDO: Filtramos y guardamos los ocupados primero
        const ocupados = this.espaciosAgenda ? this.espaciosAgenda.filter(e => e.ocupado) : [];
        
        // Generamos los nuevos espacios limpios
        const espaciosNuevos = this.generarTurnosMensuales(); 

        // 🌟 LA CLAVE: Pisamos el array por completo combinando los ocupados con los nuevos libres, 
        // evitando usar .push() que duplicaba punteros en las llamadas del repositorio.
        this.espaciosAgenda = [...ocupados, ...espaciosNuevos];
    }
    /*recalcularAgenda() {
        const tieneServicios = this.servicios && this.servicios.length > 0;
        const tieneDisponibilidades = this.disponibilidades && this.disponibilidades.length > 0;

        if (!tieneServicios || !tieneDisponibilidades) {
        this.espaciosAgenda = this.espaciosAgenda ? this.espaciosAgenda.filter(e => e.ocupado) : [];
        return;
        }

        this.espaciosAgenda = this.espaciosAgenda ? this.espaciosAgenda.filter(e => e.ocupado) : [];

        const espaciosNuevos = this.generarTurnosMensuales(); 

        this.espaciosAgenda.push(...espaciosNuevos);
    }*/

    liberarEspacioHorario(fecha, hora) {
        const espacio = this.espaciosAgenda.find(e => e.fecha === fecha && e.hora === hora);
        if (espacio) {
            espacio.liberar();
        }
    }


    agregarDisponibilidad(disponibilidad) {
        try {
            disponibilidad.validar()
        } catch (error) {
            throw new DisponibilidadInvalida(error.message)
        }
        
        const hayaSolape = this.disponibilidades.some(d => d.solapaCon(disponibilidad))
        if (hayaSolape) {
            throw new SolapamientoDeDisponibilidades(`Ya existe una disponibilidad que se solapa en ${disponibilidad.dia}`)
        }
        
        this.disponibilidades.push(disponibilidad)
        return disponibilidad
    }

    eliminarDisponibilidad(idDisponibilidad) {
        const index = this.disponibilidades.findIndex(d => d.id === idDisponibilidad)
        if (index === -1) {
            throw new DisponibilidadInexistente(`No se encontró disponibilidad con id ${idDisponibilidad}`)
        }
        //return this.disponibilidades.splice(index, 1)[0]
        const dispEliminada = this.disponibilidades.splice(index, 1)[0]
        this.recalcularAgenda()
        return dispEliminada
    }

    obtenerDisponibilidades() {
        return this.disponibilidades
    }

    obtenerDisponibilidadPorId(id) {
        const disponibilidad = this.disponibilidades.find(d => d.id === id)
        if (!disponibilidad) {
            throw new DisponibilidadInexistente(`No se encontró disponibilidad con id ${id}`)
        }
        return disponibilidad
    }

    obtenerDisponibilidadPorDia(dia) {
        return this.disponibilidades.filter(d => d.dia === dia)
    }

    actualizarDisponibilidad(idDisponibilidad, nuevosDatos) {
        const disponibilidad = this.obtenerDisponibilidadPorId(idDisponibilidad);
        const datosOriginales = { ...disponibilidad };

        Object.assign(disponibilidad, nuevosDatos);

        try {
            disponibilidad.validar();
        } catch (error) {
            Object.assign(disponibilidad, datosOriginales);
            throw new DisponibilidadInvalida(error.message);
        }

        const hayaSolape = this.disponibilidades.some(d => d.id !== idDisponibilidad && d.solapaCon(disponibilidad));
        
        if (hayaSolape) {
            Object.assign(disponibilidad, datosOriginales);
            
            throw new SolapamientoDeDisponibilidades(`La disponibilidad modificada se solapa con otra existente.`);
        }
        this.recalcularAgenda();
        return disponibilidad;
    }
    

    marcarTurnoRealizado(turno, motivo) {
        turno.cambiarEstado(Estado.REALIZADO, this, motivo)
    }

    agregarServicio(servicio) {
    const yaExiste = this.servicios.some(s => s.nombre === servicio.nombre && s.tipo === servicio.tipo)
    if (yaExiste) {
        throw new ServicioYaExistente(servicio.nombre, servicio.tipo)
    }
    this.servicios.push(servicio)
    return servicio
    }

    eliminarServicio(idServicio) {
        const index = this.servicios.findIndex(s => s.id === idServicio)
        if (index === -1) {
            throw new ServicioInexistente(idServicio)
        }
        //return this.servicios.splice(index, 1)[0]
        const servicioEliminado = this.servicios.splice(index, 1)[0]
    
        this.recalcularAgenda()
        
        return servicioEliminado
    }

    actualizarServicio(idServicio, datos) {
        const servicio = this.obtenerServicioPorId(idServicio)
        if (datos.nombre) servicio.nombre = datos.nombre
        if (datos.tipo) servicio.tipo = datos.tipo
        if (datos.duracionEnMins) servicio.duracionEnMins = datos.duracionEnMins
        if (datos.costoServicio) servicio.costoServicio = datos.costoServicio
        this.recalcularAgenda()
        return servicio
    }

    obtenerServicios() {
        return this.servicios
    }

    obtenerServicioPorId(id) {
        const servicio = this.servicios.find(s => s.id === id)
        if (!servicio) {
            throw new ServicioInexistente(id)
        }
        return servicio
    }

}