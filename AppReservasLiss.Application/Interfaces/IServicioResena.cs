using AppReservasLiss.Application.DTOs.Propiedades;
using AppReservasLiss.Application.DTOs.ReservasNotificaciones;

namespace AppReservasLiss.Application.Interfaces
{
    public interface IServicioResena
    {
        Task<ResenaDto> CrearAsync(CrearResenaDto dto, Guid autorId);
        Task<IEnumerable<ResenaDto>> ObtenerPorPropiedadAsync(Guid propiedadId);
    }
}
