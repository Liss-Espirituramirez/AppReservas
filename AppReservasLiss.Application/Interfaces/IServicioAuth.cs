using AppReservasLiss.Application.DTOs.Auth;

namespace AppReservasLiss.Application.Interfaces
{
    public interface IServicioAuth
    {
        Task<RespuestaAuthDto> RegistrarAsync(RegistroDto dto);
        Task<RespuestaAuthDto> LoginAsync(LoginDto dto);
        Task ConfirmarCuentaAsync(string token);
    }
}
