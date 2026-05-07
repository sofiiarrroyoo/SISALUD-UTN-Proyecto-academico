import swaggerAutogen from 'swagger-autogen'

const doc = {
    info: {
        title: 'Sweet Medical API',
        version: '1.0.0'
    }
}

const outputFile = './swagger-output.json'
const routes = ['./routes/turnosRoutes.js']

swaggerAutogen()(outputFile, routes, doc)