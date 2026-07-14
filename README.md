## 2026 - 1C - TP Desarrollo de Software

- Integrante 1: Sofia Arroyo
- Integrante 2: Joaquin Bidart
- Integrante 3: Bruno Dipietro
- Integrante 4: Joaquin Santa Cruz 
- Integrante 5: Ignacio Joaquin Quiroga

### Enunciados
- [Pre-entrega](https://docs.google.com/document/d/1Ytqtm7hJdTK3DPiv-6Z5EkwqWf8UeKy5c9B6Nkj0tCY/edit?usp=sharing)


## Git flow
- `main` : rama principal, donde entregamos el proyecto
- `Entrega #` : rama donde trabajamos cada entrega, para luego mergear a main
- `feature/nombreFeature`: donde trabajamos cada funcionalidad por separado, para luego mergear a la branch de entrega correspondiente

## Diagrama De Clases
![Diagrama de clases](./diagramaClases.png)

## FIGMA
- [Figma :](https://www.figma.com/proto/Y0RK9UJP8PRcn1VFxVjQmN/Sin-t%C3%ADtulo?node-id=2-63&t=edDjf1W2qQSL4BeN-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=2%3A63) 


## Deploy del backend por primera vez:

En primer lugar en render se debe crear un nuevo proyecto y un nuevo servicio "Web Service"

![][image1]

En sourcecode se debe seleccionar el repositorio correspondiente desde el menú desplegable (tenes que estar logueado con una cuenta que tenga las credenciales de acceso al mismo si es privado, o si es público poner la ruta del repositorio)

![][image2]

Al momento de configurar el proyecto debes seleccionar como lenguaje de ambiente “**Node**”, en Branch seleccionar de qué rama se quiere obtener el código para el deploy,  
cómo build command poner “**npm install**” y como start command poner “**npm start**”.  
![][image3]

Luego elegir la cantidad de CPUS y de memoria RAM del menú. Nosotros elegimos el de 0.5 CPU y 512MB de RAM porque es gratuito y cubre nuestras necesidades.

![][image4]

En paralelo se tiene que también hacer el deploy de la base de datos. Esto se hace en mongoAtlas, basta con crear una nueva base de datos, importarle las colecciones necesarias y luego en “Network Access” \> “Ip Access List” agregar las IPS de render.

![][image5]![][image6]

En render configuramos como variable de entorno la URL de la nueva base de datos para que referencie a la que está en la nube

![][image7]

Finalmente, como adicional, como estamos usando la versión gratuita de Render esta nos da de baja el servidor ante inactividad. Por lo tanto desde UptimeRobot vamos a hacer llamados periódicos al deploy del backend para mantenerlo en línea. Para esto se le da una ruta de healthcheck a UptimeRobot y se le configura un llamado cada 10 minutos, que es el tiempo máximo antes de que Render deje inactivo el servidor. La ruta para monitorear es “/api-docs”.

## Deploy del frontend por primera vez:

En Render crear un nuevo proyecto y un nuevo servicio "Static Site"  
En sourcecode se debe seleccionar el repositorio correspondiente desde el menú desplegable (tenes que estar logueado con una cuenta que tenga las credenciales de acceso al mismo si es privado, o si es público poner la ruta del repositorio)

![][image8]

Seleccionar de qué rama se quiere obtener el código para el deploy y en Root Directory poner client ya que es la carpeta donde vive el frontend. En build command poner “**npm run build”** y en publish directory poner “**build**”

![][image9]

En Environment Variables agregar la variable **REACT\_APP\_API\_URL** con el valor de la URL pública del backend deployado en Render (ej: https://two026-1c-ma-tn-grupo-06.onrender.com). Esto es fundamental para que el frontend pueda comunicarse con el backend en producción en lugar de intentar conectarse al localhost.

![][image10]

Verificar que en la carpeta public/ del frontend exista el archivo \_redirects con el contenido /\* /index.html 200\. Esto es necesario para que React Router funcione correctamente en Render, ya que sin él cualquier ruta que no sea la raíz devuelve un error 404 al recargar la página.  
Por ultimo dar clic en Deploy Static Site.

## Deploy de frontend y backend para nueva versión:

Al hacer push a la branch configurada, Render detecta el nuevo commit y redeploya automáticamente. En caso de ser necesario cambiar la branch fuente de la cual se obtiene la versión se debe dar click en “Manual Deploy” para forzar el deploy del commit más reciente si no se disparó automáticamente.  
![][image11]

## Configuración de test E2E Cypress por primera vez:

* Instalar Cypress como dependencia de desarrollo del frontend: “npm install cypress save-dev”.  
    
* Ejecutar “npx cypress open” para que Cypress genere automáticamente la estructura de carpetas (cypress/e2e, cypress/fixtures, cypress/support) y el archivo “cypress.config.js” en la raíz del proyecto client.  
    
* En “cypress.config.js” configurar el baseUrl apuntando al puerto donde corre el frontend en local (en este caso “http://localhost:3001”), para no tener que repetir la URL completa en cada cy.visit().  
    
* Crear el archivo de test dentro de cypress/e2e/, con el nombre “test-Reservar\_Turno.cy.js”, siguiendo la convención de nombrar cada archivo según la funcionalidad que cubre.  
    
* Definir el describe del bloque de test agrupando el caso bajo un nombre representativo (ej: "Reserva de turno") y el “it” con el escenario puntual a probar (en este caso, el flujo feliz completo).  
  


## Paso a paso funcional de test-Reservar\_Turno:

* cy.visit('localhost:3001') → entra a la landing del sitio.  
* Click en .hero-cta-button → dispara el inicio del wizard de reserva.  
* Click en el ícono del primer tipo de servicio (step-tipo-icono) → selección dentro de StepTipo.  
* Click en el tercer botón disponible → segunda selección dentro del mismo step.  
* Click en el primer resultado de la lista (step-busqueda-resultados li:nth-child(1)) → elección de profesional/sede en StepBusqueda.  
* Click en .step-servicio-chip → selección del servicio específico ofrecido.  
* Click en .btn-primario → avanza al siguiente step.  
* Click en el botón de navegación del calendario (react-calendar\_navigation\_next-button) → avanza de mes en StepCalendario.  
* Click en .fecha-disponible → selecciona un día habilitado.  
* Click en .btn-primario → confirma la fecha y pasa a StepTurnos.  
* Click sobre el horario puntual, identificado por su aria-label ("Horario 10:00 en Sede Campus. Costo: $0.") → selecciona el turno concreto.  
* Click en .btn-primario → confirma la selección de horario.  
* Click en el botón del modal final (step-modal-botones .btn-primario) → confirma la reserva y cierra el flujo.

[image1]: ./PasosDocumentacion/image1.png

[image2]: ./PasosDocumentacion/image2.png

[image3]: ./PasosDocumentacion/image3.png

[image4]: ./PasosDocumentacion/image4.png

[image5]: ./PasosDocumentacion/image5.png

[image6]: ./PasosDocumentacion/image6.png

[image7]: ./PasosDocumentacion/image7.png

[image8]: ./PasosDocumentacion/image8.png

[image9]: ./PasosDocumentacion/image9.png

[image10]: ./PasosDocumentacion/image10.png

[image11]: ./PasosDocumentacion/image11.png