using AppReservasLiss.Domain.Entidades;
using AppReservasLiss.Domain.Interfaces;
using AppReservasLiss.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AppReservasLiss.Infrastructure.Repositorio
{
    public class NotificacionRepositorio : INotificacionRepositorio
    {
        private readonly AlojamientosDbContext _db;
        public NotificacionRepositorio(AlojamientosDbContext db) => _db = db;

        public async Task<IEnumerable<Notificacion>> ObtenerPorUsuarioAsync(Guid usuarioId, bool? soloNoLeidas = null)
        {
            var query = _db.Notificaciones.Where(n => n.UsuarioId == usuarioId);
            if (soloNoLeidas == true)
                query = query.Where(n => !n.Leida);
            return await query.OrderByDescending(n => n.FechaCreacion).ToListAsync();
        }

        public Task<Notificacion?> ObtenerPorIdAsync(Guid id) =>
            _db.Notificaciones.FindAsync(id).AsTask();

        public async Task AgregarAsync(Notificacion notificacion) =>
            await _db.Notificaciones.AddAsync(notificacion);

        public async Task AgregarRangoAsync(IEnumerable<Notificacion> notificaciones) =>
            await _db.Notificaciones.AddRangeAsync(notificaciones);

        public Task ActualizarAsync(Notificacion notificacion)
        {
            _db.Notificaciones.Update(notificacion);
            return Task.CompletedTask;
        }
    }
}
