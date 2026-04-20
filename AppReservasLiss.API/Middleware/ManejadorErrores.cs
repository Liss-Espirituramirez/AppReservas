using AppReservasLiss.Application.Excepciones;
using System.Net;
using System.Text.Json;

namespace AppReservasLiss.API.Middleware;

public class ManejadorErroresGlobal
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ManejadorErroresGlobal> _logger;

    public ManejadorErroresGlobal(RequestDelegate next, ILogger<ManejadorErroresGlobal> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            await ManejarExcepcionAsync(context, ex);
        }
    }

    private async Task ManejarExcepcionAsync(HttpContext context, Exception ex)
    {
        int statusCode;
        string mensaje;

        switch (ex)
        {
            case ExcepcionNegocio negocioEx:
                statusCode = negocioEx.CodigoEstado;
                mensaje = negocioEx.Message;
                _logger.LogWarning("Excepción de negocio: {Mensaje}", ex.Message);
                break;
            default:
                statusCode = (int)HttpStatusCode.InternalServerError;
                mensaje = "Ocurrió un error interno. Por favor intenta más tarde.";
                _logger.LogError(ex, "Error no manejado");
                break;
        }

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = statusCode;

        var respuesta = JsonSerializer.Serialize(new
        {
            error = mensaje,
            codigo = statusCode,
            timestamp = DateTime.UtcNow
        });

        await context.Response.WriteAsync(respuesta);
    }
}
