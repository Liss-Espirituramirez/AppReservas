using AppReservasLiss.Application.DTOs.ReservasNotificaciones;
using AppReservasLiss.Application.Excepciones;
using AppReservasLiss.Application.Interfaces;
using AppReservasLiss.Domain.Entidades;
using AppReservasLiss.Domain.Enums;
using AppReservasLiss.Domain.Interfaces;

namespace AppReservasLiss.Application.Servicios
{
    public class ServicioReserva : IServicioReserva
    {
        private readonly IUnidadDeTrabajo _uow;
        private readonly IServicioNotificacion _notificacion;

        // Lock por propiedad para manejo de concurrencia en memoria
        private static readonly Dictionary<Guid, SemaphoreSlim> _locks = new();
        private static readonly object _lockManager = new();

        public ServicioReserva(IUnidadDeTrabajo uow, IServicioNotificacion notificacion)
        {
            _uow = uow;
            _notificacion = notificacion;
        }

        public async Task<ReservaDto> CrearAsync(CrearReservaDto dto, Guid guestId)
        {
            // Validaciones previas al lock
            if (dto.FechaEntrada >= dto.FechaSalida)
                throw new ExcepcionNegocio("La fecha de entrada debe ser anterior a la fecha de salida.");

            if (dto.FechaEntrada.Date < DateTime.Today)
                throw new ExcepcionNegocio("La fecha de entrada no puede ser en el pasado.");

            var propiedad = await _uow.Propiedades.ObtenerPorIdAsync(dto.PropiedadId)
                ?? throw new ExcepcionNoEncontrado("Propiedad");

            if (propiedad.HostId == guestId)
                throw new ExcepcionNegocio("No puedes reservar tu propia propiedad.");

            // Lock por propiedad para garantizar consistencia bajo concurrencia
            var semaforo = ObtenerSemaforo(dto.PropiedadId);
            await semaforo.WaitAsync();
            try
            {
                // Re-verificar disponibilidad dentro del lock
                var haySolapamiento = await _uow.Reservas.ExisteSolapamientoAsync(
                    dto.PropiedadId, dto.FechaEntrada, dto.FechaSalida);

                if (haySolapamiento)
                    throw new ExcepcionConflicto("La propiedad ya no está disponible para las fechas seleccionadas.");

                var hayFechasBloqueadas = await _uow.FechasBloqueadas.ExisteFechaBloqueadaEnRangoAsync(
                    dto.PropiedadId, dto.FechaEntrada, dto.FechaSalida);

                if (hayFechasBloqueadas)
                    throw new ExcepcionConflicto("Algunas fechas están bloqueadas por el host.");

                var noches = (dto.FechaSalida.Date - dto.FechaEntrada.Date).Days;
                var reserva = new Reserva
                {
                    PropiedadId = dto.PropiedadId,
                    GuestId = guestId,
                    FechaEntrada = dto.FechaEntrada.Date,
                    FechaSalida = dto.FechaSalida.Date,
                    PrecioTotal = propiedad.PrecioPorNoche * noches,
                    Estado = EstadoReserva.Confirmada
                };

                await _uow.Reservas.AgregarAsync(reserva);
                await _uow.GuardarCambiosAsync();

                // Notificar sin bloquear la operación principal
                _ = Task.Run(async () =>
                {
                    try { await _notificacion.NotificarReservaCreadaAsync(reserva.Id); }
                    catch { /* Fallos de notificación no afectan la reserva */ }
                });

                return await MapearReservaDto(reserva.Id);
            }
            finally
            {
                semaforo.Release();
            }
        }

        public async Task<ReservaDto> CancelarAsync(Guid reservaId, Guid usuarioId)
        {
            var reserva = await _uow.Reservas.ObtenerPorIdConDetallesAsync(reservaId)
                ?? throw new ExcepcionNoEncontrado("Reserva");

            // Solo el guest o el host pueden cancelar
            if (reserva.GuestId != usuarioId && reserva.Propiedad.HostId != usuarioId)
                throw new ExcepcionNoAutorizado();

            if (reserva.Estado == EstadoReserva.Cancelada)
                throw new ExcepcionNegocio("La reserva ya está cancelada.");

            if (reserva.Estado == EstadoReserva.Completada)
                throw new ExcepcionNegocio("No se puede cancelar una reserva completada.");

            reserva.Estado = EstadoReserva.Cancelada;
            await _uow.Reservas.ActualizarAsync(reserva);
            await _uow.GuardarCambiosAsync();

            _ = Task.Run(async () =>
            {
                try { await _notificacion.NotificarReservaCanceladaAsync(reserva.Id); }
                catch { }
            });

            return await MapearReservaDto(reservaId);
        }

        public async Task<ReservaDto> CompletarAsync(Guid reservaId, Guid usuarioId)
        {
            var reserva = await _uow.Reservas.ObtenerPorIdConDetallesAsync(reservaId)
                ?? throw new ExcepcionNoEncontrado("Reserva");

            // Solo el host puede completar la reserva
            if (reserva.Propiedad.HostId != usuarioId)
                throw new ExcepcionNoAutorizado("Solo el host puede marcar la reserva como completada.");

            if (reserva.Estado != EstadoReserva.Confirmada)
                throw new ExcepcionNegocio("Solo se pueden completar reservas en estado Confirmada.");

            if (reserva.FechaSalida.Date > DateTime.Today)
                throw new ExcepcionNegocio("La reserva no puede completarse antes de la fecha de salida.");

            reserva.Estado = EstadoReserva.Completada;
            await _uow.Reservas.ActualizarAsync(reserva);
            await _uow.GuardarCambiosAsync();

            _ = Task.Run(async () =>
            {
                try { await _notificacion.NotificarReservaCompletadaAsync(reserva.Id); }
                catch { }
            });

            return await MapearReservaDto(reservaId);
        }

        public async Task<ReservaDto> ObtenerPorIdAsync(Guid reservaId, Guid usuarioId)
        {
            var reserva = await _uow.Reservas.ObtenerPorIdConDetallesAsync(reservaId)
                ?? throw new ExcepcionNoEncontrado("Reserva");

            if (reserva.GuestId != usuarioId && reserva.Propiedad.HostId != usuarioId)
                throw new ExcepcionNoAutorizado();

            return await MapearReservaDto(reservaId);
        }

        public async Task<IEnumerable<ReservaDto>> ObtenerMisReservasAsync(Guid guestId)
        {
            var reservas = await _uow.Reservas.ObtenerPorGuestAsync(guestId);
            var resultado = new List<ReservaDto>();
            foreach (var r in reservas)
                resultado.Add(await MapearReservaDto(r.Id));
            return resultado;
        }

        public async Task<IEnumerable<ReservaDto>> ObtenerReservasDeMisPropiedadesAsync(Guid hostId)
        {
            var propiedades = await _uow.Propiedades.ObtenerPorHostAsync(hostId);
            var resultado = new List<ReservaDto>();
            foreach (var p in propiedades)
            {
                var reservas = await _uow.Reservas.ObtenerPorPropiedadAsync(p.Id);
                foreach (var r in reservas)
                    resultado.Add(await MapearReservaDto(r.Id));
            }
            return resultado;
        }

        private async Task<ReservaDto> MapearReservaDto(Guid reservaId)
        {
            var r = await _uow.Reservas.ObtenerPorIdConDetallesAsync(reservaId)
                ?? throw new ExcepcionNoEncontrado("Reserva");

            var tieneResena = await _uow.Resenas.ObtenerPorReservaAsync(r.Id) != null;

            return new ReservaDto(
                r.Id,
                r.PropiedadId,
                r.Propiedad?.Titulo ?? "",
                r.Propiedad?.Ubicacion ?? "",
                r.GuestId,
                r.Guest?.NombreCompleto ?? "",
                r.FechaEntrada,
                r.FechaSalida,
                r.PrecioTotal,
                r.Estado,
                r.Estado.ToString(),
                r.FechaCreacion,
                tieneResena
            );
        }

        private static SemaphoreSlim ObtenerSemaforo(Guid propiedadId)
        {
            lock (_lockManager)
            {
                if (!_locks.ContainsKey(propiedadId))
                    _locks[propiedadId] = new SemaphoreSlim(1, 1);
                return _locks[propiedadId];
            }
        }
    }
}
