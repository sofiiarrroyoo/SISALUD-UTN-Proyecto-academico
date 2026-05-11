export class Plan{
    constructor(coberturas){
        this.coberturas=coberturas
    }

    calcularCosto(monto, especialidad) {
        const cobertura = this.coberturas.find(
            c => c.especialidad.toLowerCase() === especialidad?.toLowerCase()
        )

        if (!cobertura) {
            // No cubierta: paga todo
            return { estado: "NO_CUBIERTA", costoEstimado: monto }
        }

        const porcentajePago = 100 - cobertura.tipoCobertura.totalCubierto

        if (porcentajePago === 0) {
            return { estado: "CUBIERTA", costoEstimado: 0 }
        } else if (porcentajePago < 100) {
            return { estado: "PARCIALMENTE_CUBIERTA", costoEstimado: monto * porcentajePago / 100 }
        } else {
            return { estado: "NO_CUBIERTA", costoEstimado: monto }
        }
    }
}


export class Cobertura{
    constructor(especialidad, tipoCobertura){
        this.especialidad=especialidad
        this.tipoCobertura=tipoCobertura
    }
}

export class TipoCobertura{
    constructor(totalCubierto){
        this.totalCubierto=totalCubierto
    }
}