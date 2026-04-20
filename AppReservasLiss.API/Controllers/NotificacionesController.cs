using AppReservasLiss.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;



namespace AppReservasLiss.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class NotificacionesController : ControllerBase
    {
        private readonly IServicioNotificacion _servicio;

        public NotificacionesController(IServicioNotificacion servicio) => _servicio = servicio;

        private Guid UsuarioActualId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        /// <summary>Obtener mis notificaciones</summary>
        [HttpGet]
        public async Task<IActionResult> ObtenerMisNotificaciones([FromQuery] bool? soloNoLeidas)
        {
            var resultado = await _servicio.ObtenerMisNotificacionesAsync(UsuarioActualId, soloNoLeidas);
            return Ok(resultado);
        }

        /// <summary>Marcar una notificación como leída</summary>
        [HttpPost("{id:guid}/leer")]
        public async Task<IActionResult> MarcarComoLeida(Guid id)
        {
            await _servicio.MarcarComoLeidaAsync(id, UsuarioActualId);
            return Ok(new { mensaje = "Notificación marcada como leída." });
        }

        /// <summary>Marcar todas las notificaciones como leídas</summary>
        [HttpPost("leer-todas")]
        public async Task<IActionResult> MarcarTodasComoLeidas()
        {
            await _servicio.MarcarTodasComoLeidasAsync(UsuarioActualId);
            return Ok(new { mensaje = "Todas las notificaciones marcadas como leídas." });
        }
    }
}
