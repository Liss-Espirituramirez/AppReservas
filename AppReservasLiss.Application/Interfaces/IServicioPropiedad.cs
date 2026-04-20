using AppReservasLiss.Application.DTOs.Propiedades;

namespace AppReservasLiss.Application.Interfaces
{
    public interface IServicioPropiedad
    {
        Task<PropiedadDetalleDto> CrearAsync(CrearPropiedadDto dto, Guid hostId);
        Task<PropiedadDetalleDto> ActualizarAsync(Guid id, ActualizarPropiedadDto dto, Guid hostId);
        Task EliminarAsync(Guid id, Guid hostId);
        Task<PropiedadDetalleDto> ObtenerPorIdAsync(Guid id);
        Task<IEnumerable<PropiedadResumenDto>> ObtenerMisPropiedadesAsync(Guid hostId);
        Task<IEnumerable<PropiedadResumenDto>> BuscarDisponiblesAsync(BusquedaPropiedadDto filtros);
        Task BloquearFechasAsync(Guid propiedadId, BloquearFechasDto dto, Guid hostId);
        Task DesbloquearFechasAsync(Guid propiedadId, BloquearFechasDto dto, Guid hostId);
    }
}
