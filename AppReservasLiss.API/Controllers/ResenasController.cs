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
    public class ResenasController : ControllerBase
    {
        private readonly IServicioResena _servicio;

        public ResenasController(IServicioResena servicio) => _servicio = servicio;

        private Guid UsuarioActualId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        /// <summary>Crear reseña para una reserva completada</summary>
        [HttpPost]
        public async Task<IActionResult> Crear([FromBody] CrearResenaDto dto)
        {
            var resultado = await _servicio.CrearAsync(dto, UsuarioActualId);
            return Created(string.Empty, resultado);
        }

        /// <summary>Obtener reseñas de una propiedad (público)</summary>
        [HttpGet("propiedad/{propiedadId:guid}")]
        [AllowAnonymous]
        public async Task<IActionResult> ObtenerPorPropiedad(Guid propiedadId)
        {
            var resultado = await _servicio.ObtenerPorPropiedadAsync(propiedadId);
            return Ok(resultado);
        }
    }
}
