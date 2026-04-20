using System.ComponentModel.DataAnnotations;

namespace AppReservasLiss.Application.DTOs.Auth
{
    public record RegistroDto(
    [Required(ErrorMessage = "El nombre completo es requerido")]
    [StringLength(100, MinimumLength = 2)]
    string NombreCompleto,

    [Required(ErrorMessage = "El email es requerido")]
    [EmailAddress(ErrorMessage = "Email inválido")]
    string Email,

    [Required(ErrorMessage = "La contraseña es requerida")]
    [MinLength(6, ErrorMessage = "Mínimo 6 caracteres")]
    string Contrasena,

    bool EsHost = false
);

    public record LoginDto(
        [Required(ErrorMessage = "El email es requerido")]
    [EmailAddress]
    string Email,

        [Required(ErrorMessage = "La contraseña es requerida")]
    string Contrasena
    );

    public record RespuestaAuthDto(
        string Token,
        string NombreCompleto,
        string Email,
        bool EsHost,
        bool EsGuest,
        Guid UsuarioId
    );

    public record ConfirmarCuentaDto(
        [Required] string Token
    );


}
