using AppReservasLiss.Domain.Entidades;

namespace AppReservasLiss.Domain.Interfaces
{
    public interface IPropiedadRepositorio
    {
        Task<Propiedad?> ObtenerPorIdAsync(Guid id);
        Task<Propiedad?> ObtenerPorIdConDetallesAsync(Guid id);
        Task<IEnumerable<Propiedad>> BuscarDisponiblesAsync(string? ubicacion, DateTime fechaEntrada, DateTime fechaSalida, int? capacidad, decimal? precioMin, decimal? precioMax);
        Task<IEnumerable<Propiedad>> ObtenerPorHostAsync(Guid hostId);
        Task AgregarAsync(Propiedad propiedad);
        Task ActualizarAsync(Propiedad propiedad);
        Task EliminarAsync(Propiedad propiedad);
    }
}
