using AppReservasLiss.Domain.Entidades;
using AppReservasLiss.Domain.Enums;
using AppReservasLiss.Domain.Interfaces;
using AppReservasLiss.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace AppReservasLiss.Infrastructure.Repositorio
{
    public class ReservaRepositorio : IReservaRepositorio
    {
        private readonly AlojamientosDbContext _db;
        public ReservaRepositorio(AlojamientosDbContext db) => _db = db;

        public Task<Reserva?> ObtenerPorIdAsync(Guid id) =>
            _db.Reservas.FindAsync(id).AsTask();

        public Task<Reserva?> ObtenerPorIdConDetallesAsync(Guid id) =>
            _db.Reservas
                .Include(r => r.Propiedad).ThenInclude(p => p.Host)
                .Include(r => r.Guest)
                .Include(r => r.Resena)
                .FirstOrDefaultAsync(r => r.Id == id);

        public async Task<IEnumerable<Reserva>> ObtenerPorGuestAsync(Guid guestId) =>
            await _db.Reservas
                .Include(r => r.Propiedad)
                .Include(r => r.Resena)
                .Where(r => r.GuestId == guestId)
                .OrderByDescending(r => r.FechaCreacion)
                .ToListAsync();

        public async Task<IEnumerable<Reserva>> ObtenerPorPropiedadAsync(Guid propiedadId) =>
            await _db.Reservas
                .Include(r => r.Guest)
                .Include(r => r.Resena)
                .Where(r => r.PropiedadId == propiedadId)
                .OrderByDescending(r => r.FechaCreacion)
                .ToListAsync();

        public Task<bool> ExisteSolapamientoAsync(Guid propiedadId, DateTime fechaEntrada, DateTime fechaSalida, Guid? excluirReservaId = null)
        {
            var query = _db.Reservas.Where(r =>
                r.PropiedadId == propiedadId &&
                r.Estado == EstadoReserva.Confirmada &&
                r.FechaEntrada < fechaSalida &&
                r.FechaSalida > fechaEntrada);

            if (excluirReservaId.HasValue)
                query = query.Where(r => r.Id != excluirReservaId.Value);

            return query.AnyAsync();
        }

        public async Task AgregarAsync(Reserva reserva) =>
            await _db.Reservas.AddAsync(reserva);

        public Task ActualizarAsync(Reserva reserva)
        {
            _db.Reservas.Update(reserva);
            return Task.CompletedTask;
        }
    }
}
