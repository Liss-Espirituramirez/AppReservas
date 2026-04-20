using AppReservasLiss.Application.DTOs.Propiedades;
using AppReservasLiss.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace AppReservasLiss.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class PropiedadesController : ControllerBase
    {
        private readonly IServicioPropiedad _servicio;

        public PropiedadesController(IServicioPropiedad servicio) => _servicio = servicio;

        private Guid UsuarioActualId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

        /// <summary>Buscar propiedades disponibles</summary>
        [HttpGet("buscar")]
        [AllowAnonymous]
        public async Task<IActionResult> Buscar([FromQuery] BusquedaPropiedadDto filtros)
        {
            var resultado = await _servicio.BuscarDisponiblesAsync(filtros);
            return Ok(resultado);
        }

        /// <summary>Obtener detalle de una propiedad</summary>
        [HttpGet("{id:guid}")]
        [AllowAnonymous]
        public async Task<IActionResult> ObtenerPorId(Guid id)
        {
            var resultado = await _servicio.ObtenerPorIdAsync(id);
            return Ok(resultado);
        }

        /// <summary>Obtener mis propiedades (Host)</summary>
        [HttpGet("mis-propiedades")]
        [Authorize(Roles = "Host")]
        public async Task<IActionResult> MisPropiedades()
        {
            var resultado = await _servicio.ObtenerMisPropiedadesAsync(UsuarioActualId);
            return Ok(resultado);
        }

        /// <summary>Crear propiedad (Host)</summary>
        [HttpPost]
        [Authorize(Roles = "Host")]
        public async Task<IActionResult> Crear([FromBody] CrearPropiedadDto dto)
        {
            var resultado = await _servicio.CrearAsync(dto, UsuarioActualId);
            return CreatedAtAction(nameof(ObtenerPorId), new { id = resultado.Id }, resultado);
        }

        /// <summary>Actualizar propiedad (Host)</summary>
        [HttpPatch("{id:guid}")]
        [Authorize(Roles = "Host")]
        public async Task<IActionResult> Actualizar(Guid id, [FromBody] ActualizarPropiedadDto dto)
        {
            var resultado = await _servicio.ActualizarAsync(id, dto, UsuarioActualId);
            return Ok(resultado);
        }

        /// <summary>Eliminar propiedad (Host)</summary>
        [HttpDelete("{id:guid}")]
        [Authorize(Roles = "Host")]
        public async Task<IActionResult> Eliminar(Guid id)
        {
            await _servicio.EliminarAsync(id, UsuarioActualId);
            return NoContent();
        }

        /// <summary>Bloquear fechas en una propiedad (Host)</summary>
        [HttpPost("{id:guid}/bloquear-fechas")]
        [Authorize(Roles = "Host")]
        public async Task<IActionResult> BloquearFechas(Guid id, [FromBody] BloquearFechasDto dto)
        {
            await _servicio.BloquearFechasAsync(id, dto, UsuarioActualId);
            return Ok(new { mensaje = "Fechas bloqueadas exitosamente." });
        }

        /// <summary>Desbloquear fechas en una propiedad (Host)</summary>
        [HttpDelete("{id:guid}/bloquear-fechas")]
        [Authorize(Roles = "Host")]
        public async Task<IActionResult> DesbloquearFechas(Guid id, [FromBody] BloquearFechasDto dto)
        {
            await _servicio.DesbloquearFechasAsync(id, dto, UsuarioActualId);
            return Ok(new { mensaje = "Fechas desbloqueadas exitosamente." });
        }
    }
}
