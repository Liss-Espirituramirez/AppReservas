using AppReservasLiss.Application.DTOs.Auth;
using AppReservasLiss.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;


namespace AppReservasLiss.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IServicioAuth _servicio;

        public AuthController(IServicioAuth servicio) => _servicio = servicio;

        /// <summary>Registrar nuevo usuario</summary>
        [HttpPost("registro")]
        public async Task<IActionResult> Registrar([FromBody] RegistroDto dto)
        {
            var resultado = await _servicio.RegistrarAsync(dto);
            return Ok(new { mensaje = "Registro exitoso. Revisa tu correo para confirmar tu cuenta.", datos = resultado });
        }

        /// <summary>Iniciar sesión</summary>
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            var resultado = await _servicio.LoginAsync(dto);
            return Ok(resultado);
        }

        /// <summary>Confirmar cuenta con token enviado por email</summary>
        [HttpGet("confirmar")]
        public async Task<IActionResult> ConfirmarCuenta([FromQuery] string token)
        {
            await _servicio.ConfirmarCuentaAsync(token);
            return Ok(new { mensaje = "Cuenta confirmada exitosamente. Ya puedes iniciar sesión." });
        }

        /// <summary>Obtener perfil del usuario autenticado</summary>
        [HttpGet("perfil")]
        [Authorize]
        public IActionResult ObtenerPerfil()
        {
            var id = User.FindFirstValue(ClaimTypes.NameIdentifier);
            var email = User.FindFirstValue(ClaimTypes.Email);
            var nombre = User.FindFirstValue(ClaimTypes.Name);
            var roles = User.FindAll(ClaimTypes.Role).Select(c => c.Value);
            return Ok(new { id, email, nombre, roles });
        }
    }
}
