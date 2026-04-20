using AppReservasLiss.Domain.Entidades;
using AppReservasLiss.Domain.Interfaces;
using AppReservasLiss.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AppReservasLiss.Infrastructure.Repositorio
{
    public class ResenaRepositorio : IResenaRepositorio
    {
        private readonly AlojamientosDbContext _db;
        public ResenaRepositorio(AlojamientosDbContext db) => _db = db;

        public Task<Resena?> ObtenerPorReservaAsync(Guid reservaId) =>
            _db.Resenas.Include(r => r.Autor).FirstOrDefaultAsync(r => r.ReservaId == reservaId);

        public async Task<IEnumerable<Resena>> ObtenerPorPropiedadAsync(Guid propiedadId) =>
            await _db.Resenas
                .Include(r => r.Autor)
                .Where(r => r.PropiedadId == propiedadId)
                .OrderByDescending(r => r.FechaCreacion)
                .ToListAsync();

        public async Task<double> ObtenerPromedioCalificacionAsync(Guid propiedadId)
        {
            var resenas = await _db.Resenas.Where(r => r.PropiedadId == propiedadId).ToListAsync();
            return resenas.Any() ? resenas.Average(r => r.Calificacion) : 0;
        }

        public async Task AgregarAsync(Resena resena) =>
            await _db.Resenas.AddAsync(resena);
    }



}
