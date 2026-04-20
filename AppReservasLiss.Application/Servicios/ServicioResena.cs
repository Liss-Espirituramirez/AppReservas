using AppReservasLiss.Application.DTOs.Propiedades;
using AppReservasLiss.Application.DTOs.ReservasNotificaciones;
using AppReservasLiss.Application.Excepciones;
using AppReservasLiss.Application.Interfaces;
using AppReservasLiss.Domain.Entidades;
using AppReservasLiss.Domain.Enums;
using AppReservasLiss.Domain.Interfaces;

namespace AppReservasLiss.Application.Servicios
{
    public class ServicioResena : IServicioResena
    {
        private readonly IUnidadDeTrabajo _uow;

        public ServicioResena(IUnidadDeTrabajo uow)
        {
            _uow = uow;
        }

        public async Task<ResenaDto> CrearAsync(CrearResenaDto dto, Guid autorId)
        {
            var reserva = await _uow.Reservas.ObtenerPorIdConDetallesAsync(dto.ReservaId)
                ?? throw new ExcepcionNoEncontrado("Reserva");

            if (reserva.GuestId != autorId)
                throw new ExcepcionNoAutorizado("Solo el guest de la reserva puede dejar una reseña.");

            if (reserva.Estado != EstadoReserva.Completada)
                throw new ExcepcionNegocio("Solo puedes dejar reseñas en reservas completadas.");

            var resenaExistente = await _uow.Resenas.ObtenerPorReservaAsync(dto.ReservaId);
            if (resenaExistente != null)
                throw new ExcepcionConflicto("Ya dejaste una reseña para esta reserva.");

            var resena = new Resena
            {
                ReservaId = dto.ReservaId,
                PropiedadId = reserva.PropiedadId,
                AutorId = autorId,
                Calificacion = dto.Calificacion,
                Comentario = dto.Comentario
            };

            await _uow.Resenas.AgregarAsync(resena);
            await _uow.GuardarCambiosAsync();

            var autor = await _uow.Usuarios.ObtenerPorIdAsync(autorId);
            return new ResenaDto(resena.Id, resena.Calificacion, resena.Comentario,
                autor?.NombreCompleto ?? "", resena.FechaCreacion);
        }

        public async Task<IEnumerable<ResenaDto>> ObtenerPorPropiedadAsync(Guid propiedadId)
        {
            var resenas = await _uow.Resenas.ObtenerPorPropiedadAsync(propiedadId);
            return resenas.Select(r => new ResenaDto(
                r.Id, r.Calificacion, r.Comentario,
                r.Autor?.NombreCompleto ?? "", r.FechaCreacion));
        }
    }

    public class ServicioNotificacion : IServicioNotificacion
    {
        private readonly IUnidadDeTrabajo _uow;

        public ServicioNotificacion(IUnidadDeTrabajo uow)
        {
            _uow = uow;
        }

        // ─────────────────────────────
        // 📌 NOTIFICACIONES DE RESERVAS
        // ─────────────────────────────

        public Task NotificarReservaCreadaAsync(Guid reservaId)
        {
            // lógica futura (email / DB / etc)
            return Task.CompletedTask;
        }

        public Task NotificarReservaCanceladaAsync(Guid reservaId)
        {
            return Task.CompletedTask;
        }

        public Task NotificarReservaCompletadaAsync(Guid reservaId)
        {
            return Task.CompletedTask;
        }

        // ─────────────────────────────
        // 📌 CRUD NOTIFICACIONES
        // ─────────────────────────────

        public async Task<IEnumerable<NotificacionDto>> ObtenerMisNotificacionesAsync(Guid usuarioId, bool? soloNoLeidas = null)
        {
            var notificaciones = await _uow.Notificaciones.ObtenerPorUsuarioAsync(usuarioId, soloNoLeidas);

            return notificaciones.Select(n => new NotificacionDto(
                n.Id,
                n.Mensaje,
                n.Tipo.ToString(),
                n.Leida,
                n.FechaCreacion
            ));
        }

        public async Task MarcarComoLeidaAsync(Guid notificacionId, Guid usuarioId)
        {
            var notificacion = await _uow.Notificaciones.ObtenerPorIdAsync(notificacionId)
                ?? throw new Exception("Notificación no encontrada");

            if (notificacion.UsuarioId != usuarioId)
                throw new Exception("No autorizado");

            notificacion.Leida = true;

            await _uow.Notificaciones.ActualizarAsync(notificacion);
            await _uow.GuardarCambiosAsync();
        }

        public async Task MarcarTodasComoLeidasAsync(Guid usuarioId)
        {
            var notificaciones = await _uow.Notificaciones.ObtenerPorUsuarioAsync(usuarioId, soloNoLeidas: true);

            foreach (var n in notificaciones)
            {
                n.Leida = true;
                await _uow.Notificaciones.ActualizarAsync(n);
            }

            await _uow.GuardarCambiosAsync();
        }
    }

}
