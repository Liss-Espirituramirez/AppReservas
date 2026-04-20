using AppReservasLiss.Application.DTOs.ReservasNotificaciones;
using AppReservasLiss.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace AppReservasLiss.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ReservasController : ControllerBase
    {
        private readonly IServicioReserva _servicio;

        public ReservasController(IServicioReserva servicio) => _servicio = servicio;

        private Guid UsuarioActualId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        /// <summary>Crear una nueva reserva</summary>
        [HttpPost]
        public async Task<IActionResult> Crear([FromBody] CrearReservaDto dto)
        {
            var resultado = await _servicio.CrearAsync(dto, UsuarioActualId);
            return CreatedAtAction(nameof(ObtenerPorId), new { id = resultado.Id }, resultado);
        }

        /// <summary>Obtener reserva por ID</summary>
        [HttpGet("{id:guid}")]
        public async Task<IActionResult> ObtenerPorId(Guid id)
        {
            var resultado = await _servicio.ObtenerPorIdAsync(id, UsuarioActualId);
            return Ok(resultado);
        }

        /// <summary>Mis reservas como guest</summary>
        [HttpGet("mis-reservas")]
        public async Task<IActionResult> MisReservas()
        {
            var resultado = await _servicio.ObtenerMisReservasAsync(UsuarioActualId);
            return Ok(resultado);
        }

        /// <summary>Reservas en mis propiedades (Host)</summary>
        [HttpGet("reservas-propiedades")]
        [Authorize(Roles = "Host")]
        public async Task<IActionResult> ReservasDeMisPropiedades()
        {
            var resultado = await _servicio.ObtenerReservasDeMisPropiedadesAsync(UsuarioActualId);
            return Ok(resultado);
        }

        /// <summary>Cancelar reserva - acción específica de negocio</summary>
        [HttpPost("{id:guid}/cancelar")]
        public async Task<IActionResult> Cancelar(Guid id)
        {
            var resultado = await _servicio.CancelarAsync(id, UsuarioActualId);
            return Ok(resultado);
        }

        /// <summary>Completar reserva - acción específica de negocio (Host)</summary>
        [HttpPost("{id:guid}/completar")]
        [Authorize(Roles = "Host")]
        public async Task<IActionResult> Completar(Guid id)
        {
            var resultado = await _servicio.CompletarAsync(id, UsuarioActualId);
            return Ok(resultado);
        }
    }
}
