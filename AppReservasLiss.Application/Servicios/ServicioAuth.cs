using AppReservasLiss.Application.DTOs.Auth;
using AppReservasLiss.Application.Excepciones;
using AppReservasLiss.Application.Interfaces;
using AppReservasLiss.Domain.Entidades;
using AppReservasLiss.Domain.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;


namespace AppReservasLiss.Application.Servicios
{
    public class ServicioAuth : IServicioAuth
    {
        private readonly IUnidadDeTrabajo _uow;
        private readonly IConfiguration _config;
        private readonly IServicioEmail _email;

        public ServicioAuth(IUnidadDeTrabajo uow, IConfiguration config, IServicioEmail email)
        {
            _uow = uow;
            _config = config;
            _email = email;
        }

        public async Task<RespuestaAuthDto> RegistrarAsync(RegistroDto dto)
        {
            if (await _uow.Usuarios.ExisteEmailAsync(dto.Email))
                throw new ExcepcionConflicto("Ya existe una cuenta con este email.");

            var token = GenerarTokenSeguro();
            var usuario = new Usuario
            {
                NombreCompleto = dto.NombreCompleto,
                Email = dto.Email.ToLower(),
                HashContrasena = BCrypt.Net.BCrypt.HashPassword(dto.Contrasena),
                EsHost = dto.EsHost,
                EsGuest = true,
                TokenConfirmacion = token,
                TokenExpiracion = DateTime.UtcNow.AddHours(24)
            };

            await _uow.Usuarios.AgregarAsync(usuario);
            await _uow.GuardarCambiosAsync();

            // Enviar correo de confirmación de forma asíncrona sin bloquear
            _ = Task.Run(async () =>
            {
                try
                {
                    var url = $"{_config["App:Url"]}/api/auth/confirmar?token={token}";
                    await _email.EnviarAsync(usuario.Email, "Confirma tu cuenta",
                        $"<h2>Bienvenido a StayHub</h2><p>Haz clic <a href='{url}'>aquí</a> para confirmar tu cuenta.</p><p>El enlace expira en 24 horas.</p>");
                }
                catch { /* Fallos de email no afectan el registro */ }
            });

            return new RespuestaAuthDto(
                string.Empty, // No generamos token hasta confirmar
                usuario.NombreCompleto,
                usuario.Email,
                usuario.EsHost,
                usuario.EsGuest,
                usuario.Id
            );
        }

        public async Task<RespuestaAuthDto> LoginAsync(LoginDto dto)
        {
            var usuario = await _uow.Usuarios.ObtenerPorEmailAsync(dto.Email.ToLower())
                ?? throw new ExcepcionNegocio("Credenciales inválidas.", 401);

            //if (!usuario.Confirmado)
               // throw new ExcepcionNegocio("Debes confirmar tu cuenta antes de iniciar sesión. Revisa tu correo.", 403);

            if (!BCrypt.Net.BCrypt.Verify(dto.Contrasena, usuario.HashContrasena))
                throw new ExcepcionNegocio("Credenciales inválidas.", 401);

            var jwt = GenerarJwt(usuario);
            return new RespuestaAuthDto(jwt, usuario.NombreCompleto, usuario.Email, usuario.EsHost, usuario.EsGuest, usuario.Id);
        }

        public async Task ConfirmarCuentaAsync(string token)
        {
            var usuario = await _uow.Usuarios.ObtenerPorTokenConfirmacionAsync(token)
                ?? throw new ExcepcionNegocio("Token de confirmación inválido.", 400);

            if (usuario.Confirmado)
                throw new ExcepcionNegocio("La cuenta ya fue confirmada.", 400);

            if (usuario.TokenExpiracion < DateTime.UtcNow)
                throw new ExcepcionNegocio("El token de confirmación ha expirado. Solicita uno nuevo.", 400);

            usuario.Confirmado = true;
            usuario.TokenConfirmacion = null; // Uso único
            usuario.TokenExpiracion = null;

            await _uow.Usuarios.ActualizarAsync(usuario);
            await _uow.GuardarCambiosAsync();
        }

        private string GenerarJwt(Usuario usuario)
        {
            var roles = new List<string>();
            if (usuario.EsHost) roles.Add("Host");
            if (usuario.EsGuest) roles.Add("Guest");

            var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, usuario.Id.ToString()),
            new(ClaimTypes.Email, usuario.Email),
            new(ClaimTypes.Name, usuario.NombreCompleto),
        };
            claims.AddRange(roles.Select(r => new Claim(ClaimTypes.Role, r)));

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Clave"]!));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            var token = new JwtSecurityToken(
                issuer: _config["Jwt:Emisor"],
                audience: _config["Jwt:Audiencia"],
                claims: claims,
                expires: DateTime.UtcNow.AddDays(7),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        private static string GenerarTokenSeguro()
        {
            var bytes = RandomNumberGenerator.GetBytes(32);
            return Convert.ToBase64String(bytes).Replace("+", "-").Replace("/", "_").Replace("=", "");
        }
    }
}
