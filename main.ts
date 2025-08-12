
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

//1. Creamos el servidor
const server = new McpServer({
  name: "Trail MCP Server",
    version: "1.0.0",
});

// 2. Definimos las herramientas

server.tool(
    'fetch-trail-weather',
    'Tool to fetch weather of a specific trail',
    {
        trailPlace: z.string().describe('The name of the trail to fetch weather for'),
    },
    async ({ trailPlace }) => {
        const data = await fetch('https://ws.smn.gob.ar/map_items/weather')
        const weatherData = await data.json()
        
        const cityData = weatherData.find(city => 
            city.name.toLowerCase() === trailPlace.toLowerCase()
        )
        
        if (!cityData) {
            return {
                content: [
                    {
                        type: 'text',
                        text: `No se encontró información del clima para ${trailPlace}, puedes darme el nombre de la ciudad donde se ubica tu aventura?.`
                    }
                ]
            }
        }

        const { weather } = cityData
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(weather, null, 2)
                }
            ]
        }
    }
)

// 3. Iniciamos el servidor con un transporte de entrada/salida estándar
const transport = new StdioServerTransport()
await server.connect(transport);