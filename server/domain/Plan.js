export class Plan{
    constructor(coberturas){
        this.coberturas=coberturas
    }
 
    calcularCosto(monto, especialidad) {
        const cobertura = this.coberturas.find(
            c => c.especialidad.toLowerCase() === especialidad?.toLowerCase()
        )


        const porcentajeDescuento = cobertura ? cobertura.porcentaje : 0;

        return {
            estado: porcentajeDescuento === 0 ? "NO_CUBIERTA" : porcentajeDescuento === 100 ? "CUBIERTA" : "PARCIALMENTE_CUBIERTA",
            costo: monto,
            descuento: porcentajeDescuento,
            costoTotal: monto * (100 - porcentajeDescuento) / 100
        }
    }
}


export class Cobertura{
    constructor(especialidad, porcentaje){
        this.especialidad=especialidad
        this.porcentaje=porcentaje
    }
}

export class TipoCobertura{
    constructor(totalCubierto){
        this.totalCubierto=totalCubierto
    }
}