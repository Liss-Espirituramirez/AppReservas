using AppReservasLiss.Domain.Entidades;
using AppReservasLiss.Domain.Interfaces;
using AppReservasLiss.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AppReservasLiss.Infrastructure.Repositorio
{
    public class FechaBloqueadaRepositorio : IFechaBloqueadaRepositorio
    {
        private readonly AlojamientosDbContext _db;
        public FechaBloqueadaRepositorio(AlojamientosDbContext db) => _db = db;

        public async Task<IEnumerable<FechaBloqueada>> ObtenerPorPropiedadAsync(Guid propiedadId) =>
            await _db.FechasBloqueadas
                .Where(f => f.PropiedadId == propiedadId)
                .OrderBy(f => f.Fecha)
                .ToListAsync();

        public Task<bool> ExisteFechaBloqueadaEnRangoAsync(Guid propiedadId, DateTime fechaEntrada, DateTime fechaSalida) =>
            _db.FechasBloqueadas.AnyAsync(f =>
                f.PropiedadId == propiedadId &&
                f.Fecha >= fechaEntrada.Date &&
                f.Fecha < fechaSalida.Date);

        public async Task AgregarRangoAsync(IEnumerable<FechaBloqueada> fechas) =>
            await _db.FechasBloqueadas.AddRangeAsync(fechas);

        public async Task EliminarPorPropiedadYRangoAsync(Guid propiedadId, DateTime fechaInicio, DateTime fechaFin)
        {
            var fechas = await _db.FechasBloqueadas
                .Where(f => f.PropiedadId == propiedadId &&
                            f.Fecha >= fechaInicio.Date &&
                            f.Fecha < fechaFin.Date)
                .ToListAsync();
            _db.FechasBloqueadas.RemoveRange(fechas);
        }
    }
}
