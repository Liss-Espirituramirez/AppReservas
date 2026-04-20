using AppReservasLiss.Domain.Entidades;
using AppReservasLiss.Domain.Enums;
using AppReservasLiss.Domain.Interfaces;
using AppReservasLiss.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AppReservasLiss.Infrastructure.Repositorio
{
    public class PropiedadRepositorio : IPropiedadRepositorio
    {
        private readonly AlojamientosDbContext _db;
        public PropiedadRepositorio(AlojamientosDbContext db) => _db = db;

        public Task<Propiedad?> ObtenerPorIdAsync(Guid id) =>
            _db.Propiedades.FindAsync(id).AsTask();

        public Task<Propiedad?> ObtenerPorIdConDetallesAsync(Guid id) =>
            _db.Propiedades
                .Include(p => p.Host)
                .Include(p => p.Resenas).ThenInclude(r => r.Autor)
                .Include(p => p.FechasBloqueadas)
                .FirstOrDefaultAsync(p => p.Id == id);

        public async Task<IEnumerable<Propiedad>> BuscarDisponiblesAsync(
            string? ubicacion, DateTime fechaEntrada, DateTime fechaSalida,
            int? capacidad, decimal? precioMin, decimal? precioMax)
        {
            var query = _db.Propiedades
                .Include(p => p.Host)
                .Include(p => p.Reservas)
                .Include(p => p.FechasBloqueadas)
                .Where(p => p.Activa);

            if (!string.IsNullOrWhiteSpace(ubicacion))
                query = query.Where(p => p.Ubicacion.ToLower().Contains(ubicacion.ToLower()));

            if (capacidad.HasValue)
                query = query.Where(p => p.Capacidad >= capacidad.Value);

            if (precioMin.HasValue)
                query = query.Where(p => p.PrecioPorNoche >= precioMin.Value);

            if (precioMax.HasValue)
                query = query.Where(p => p.PrecioPorNoche <= precioMax.Value);

            var propiedades = await query.ToListAsync();

            // Filtrar por disponibilidad de fechas
            return propiedades.Where(p =>
            {
                var tieneSolapamiento = p.Reservas.Any(r =>
                    r.Estado == EstadoReserva.Confirmada &&
                    r.FechaEntrada < fechaSalida &&
                    r.FechaSalida > fechaEntrada);

                var tieneFechasBloqueadas = p.FechasBloqueadas.Any(f =>
                    f.Fecha >= fechaEntrada.Date && f.Fecha < fechaSalida.Date);

                return !tieneSolapamiento && !tieneFechasBloqueadas;
            });
        }

        public async Task<IEnumerable<Propiedad>> ObtenerPorHostAsync(Guid hostId) =>
    await _db.Propiedades
        .Include(p => p.Host)
        .Where(p => p.HostId == hostId)
        .ToListAsync();

        public async Task AgregarAsync(Propiedad propiedad) =>
            await _db.Propiedades.AddAsync(propiedad);

        public Task ActualizarAsync(Propiedad propiedad)
        {
            _db.Propiedades.Update(propiedad);
            return Task.CompletedTask;
        }

        public Task EliminarAsync(Propiedad propiedad)
        {
            _db.Propiedades.Remove(propiedad);
            return Task.CompletedTask;
        }
    }

}
