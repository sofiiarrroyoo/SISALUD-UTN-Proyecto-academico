import { Estado } from "./EstadoTurno.js"
import { SolapamientoDeDisponibilidades, DisponibilidadInvalida, DisponibilidadInexistente } from "../excepciones/excepcionesMedicos.js"
import { Servicio, TipoServicio} from "./Servicio.js"
import { ServicioInexistente, ServicioYaExistente, ServicioInvalido } from "../excepciones/excepcionesServicios.js"
import { Turno } from "./Turno.js"
import { EspacioEnAgenda } from "./EspacioAgenda.js"
import { DisponibilidadHoraria } from "./DisponibilidadHoraria.js"

export class Medico {
    turnosReservados = [];
    constructor(id, nombre, apellido, email, servicios, sedes = [], espaciosAgenda = [], disponibilidades = []) {
        this.id = id;
        this.nombre = nombre;
        this.apellido = apellido;
        this.email = email;
        this.servicios = servicios || [];
        this.sedes = sedes || [];
        this.espaciosAgenda = espaciosAgenda || [];
        this.disponibilidades = disponibilidades || [];
        
    }

    agregarTurno(turno){
        this.turnosReservados.push(turno);  
    }

    /*
    generarTurnosMensuales() { 
        const disponibilidades = this.obtenerDisponibilidades();
        const servicios = this.obtenerServicios();
        
        const espaciosCalculados = []; 

        if (!disponibilidades || disponibilidades.length === 0) return espaciosCalculados;
        
        const duracionMins = servicios[0]?.duracionEnMins ?? 30;

        let idContador = 1;

        for (const disponibilidad of disponibilidades) {
            if (!disponibilidad || !disponibilidad.horaInicio || !disponibilidad.horaFin) {
                continue; // Pasa a la siguiente disponibilidad sin romper el servidor
            }

            const horaInicioStr = String(disponibilidad.horaInicio);
            const horaFinStr = String(disponibilidad.horaFin);

            if (!horaInicioStr.includes(":") || !horaFinStr.includes(":")) {
                continue;
            }

            const [horaInicioH, horaInicioM] = horaInicioStr.split(":").map(Number);
            const [horaFinH, horaFinM] = horaFinStr.split(":").map(Number);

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
    }*/

    generarTurnosMensuales() { 
        const disponibilidades = this.obtenerDisponibilidades();
        const servicios = this.obtenerServicios();
        
        const espaciosCalculados = []; 

        if (!disponibilidades || disponibilidades.length === 0) return espaciosCalculados;
        
        const mapaMeses = {
            1: "Enero", 2: "Febrero", 3: "Marzo", 4: "Abril", 
            5: "Mayo", 6: "Junio", 7: "Julio", 8: "Agosto", 
            9: "Septiembre", 10: "Octubre", 11: "Noviembre", 12: "Diciembre"
        };

        let duracionMins = 30;
        if (servicios && servicios.length > 0) {
            const primeraDuracion = servicios[0].duracionEnMins ?? servicios[0].duracion;
            if (primeraDuracion && !isNaN(primeraDuracion) && Number(primeraDuracion) > 0) {
                duracionMins = Number(primeraDuracion);
            }
        }

        let idContador = 1;

        for (const disponibilidad of disponibilidades) {
            if (!disponibilidad || !disponibilidad.horaInicio || !disponibilidad.horaFin) {
                continue; 
            }

            const horaInicioStr = String(disponibilidad.horaInicio);
            const horaFinStr = String(disponibilidad.horaFin);

            if (!horaInicioStr.includes(":") || !horaFinStr.includes(":")) {
                continue;
            }

            const [horaInicioH, horaInicioM] = horaInicioStr.split(":").map(Number);
            const [horaFinH, horaFinM] = horaFinStr.split(":").map(Number);

            let minutosActuales = horaInicioH * 60 + horaInicioM;
            const minutosFin = horaFinH * 60 + horaFinM;

            while (minutosActuales + duracionMins <= minutosFin) {
                const horas = Math.floor(minutosActuales / 60).toString().padStart(2, "0");
                const minutos = (minutosActuales % 60).toString().padStart(2, "0");
                const hora = `${horas}:${minutos}`;

                const mesClave = disponibilidad.mes;
                const nombreMes = mapaMeses[mesClave] || mesClave; 

                const fechaFormateada = disponibilidad.numero 
                    ? `${disponibilidad.numero} de ${nombreMes} de ${disponibilidad.anio || 2026}`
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

    recalcularAgenda() {
        const tieneServicios = this.servicios && this.servicios.length > 0;
        const tieneDisponibilidades = this.disponibilidades && this.disponibilidades.length > 0;

        if (!tieneServicios || !tieneDisponibilidades) {
            this.espaciosAgenda = this.espaciosAgenda ? this.espaciosAgenda.filter(e => e.ocupado) : [];
            return;
        }

        const ocupados = this.espaciosAgenda ? this.espaciosAgenda.filter(e => e.ocupado) : [];
        
        const espaciosNuevos = this.generarTurnosMensuales(); 

        this.espaciosAgenda = [...ocupados, ...espaciosNuevos];
    }


    liberarEspacioHorario(fecha, hora) {
        const espacio = this.espaciosAgenda.find(e => e.fecha === fecha && e.hora === hora);
        if (espacio) {
            espacio.liberar();
        }
    }

   agregarDisponibilidad(disponibilidad) {
        disponibilidad.validar()
        
        const hayaSolape = this.disponibilidades.some(d => {
            if (typeof d.solapaCon === 'function') return d.solapaCon(disponibilidad);

            const disponibilidadInstanciada = new DisponibilidadHoraria(
                d.numero,
                d.mes,
                d.anio,
                d.horaInicio,
                d.horaFin,
                d.sede
            );

            return disponibilidadInstanciada.solapaCon(disponibilidad);
        })

        if (hayaSolape) {
            throw new SolapamientoDeDisponibilidades(`Ya existe una disponibilidad que se solapa en ${disponibilidad.dia || disponibilidad.numero}`)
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

        // Dejar que la validación de la entidad burbujee en caso de datos inválidos.
        disponibilidad.validar();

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