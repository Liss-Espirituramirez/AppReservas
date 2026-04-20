using AppReservasLiss.Application.DTOs.ReservasNotificaciones;
using AppReservasLiss.Application.Interfaces;
using AppReservasLiss.Domain.Entidades;
using AppReservasLiss.Domain.Enums;
using AppReservasLiss.Domain.Interfaces;
using Microsoft.Extensions.Logging;

namespace AppReservasLiss.Infrastructure.Servicios.Notificaciones
{
    public class ServicioNotificacionDominio : IServicioNotificacion
    {
        private readonly IUnidadDeTrabajo _uow;
        private readonly IServicioEmail _email;
        private readonly ILogger<ServicioNotificacionDominio> _logger;

        public ServicioNotificacionDominio(
            IUnidadDeTrabajo uow,
            IServicioEmail email,
            ILogger<ServicioNotificacionDominio> logger)
        {
            _uow = uow;
            _email = email;
            _logger = logger;
        }

        // ─────────────────────────────────────────────
        // ✅ MÉTODOS REQUERIDOS POR LA INTERFAZ
        // ─────────────────────────────────────────────

        public async Task<IEnumerable<NotificacionDto>> ObtenerMisNotificacionesAsync(Guid usuarioId, bool? soloNoLeidas = null)
        {
            var notificaciones = await _uow.Notificaciones.ObtenerPorUsuarioAsync(usuarioId);

            if (soloNoLeidas == true)
                notificaciones = notificaciones.Where(n => !n.Leida);

            return notificaciones.Select(n =>
             new NotificacionDto(
             n.Id,
             n.Mensaje,
             n.Tipo.ToString(),
             n.Leida,
             n.FechaCreacion
       ));
        }

        public async Task MarcarComoLeidaAsync(Guid notificacionId, Guid usuarioId)
        {
            var notificacion = await _uow.Notificaciones.ObtenerPorIdAsync(notificacionId);

            if (notificacion is null || notificacion.UsuarioId != usuarioId)
                return;

            notificacion.Leida = true;

            await _uow.Notificaciones.ActualizarAsync(notificacion);
            await _uow.GuardarCambiosAsync();
        }

        public async Task MarcarTodasComoLeidasAsync(Guid usuarioId)
        {
            var notificaciones = await _uow.Notificaciones.ObtenerPorUsuarioAsync(usuarioId);

            foreach (var n in notificaciones)
            {
                n.Leida = true;
            }

            await _uow.GuardarCambiosAsync();
        }

        // ─────────────────────────────────────────────
        // 📌 TU LÓGICA EXISTENTE (RESERVAS)
        // ─────────────────────────────────────────────

        public async Task NotificarReservaCreadaAsync(Guid reservaId)
        {
            var reserva = await _uow.Reservas.ObtenerPorIdConDetallesAsync(reservaId);
            if (reserva is null)
            {
                _logger.LogWarning("Reserva {Id} no encontrada.", reservaId);
                return;
            }

            var mensajeHost = $"Nueva reserva en '{reserva.Propiedad.Titulo}' del {reserva.FechaEntrada:dd/MM/yyyy} al {reserva.FechaSalida:dd/MM/yyyy}.";
            var mensajeGuest = $"Tu reserva en '{reserva.Propiedad.Titulo}' ha sido confirmada.";

            await GuardarNotificacionesAsync(
                (reserva.Propiedad.HostId, mensajeHost, TipoNotificacion.ReservaCreada),
                (reserva.GuestId, mensajeGuest, TipoNotificacion.ReservaCreada)
            );

            EnviarEmailsEnSegundoPlano(
                (reserva.Propiedad.Host.Email, "Nueva Reserva", mensajeHost),
                (reserva.Guest.Email, "Reserva Confirmada", mensajeGuest)
            );
        }

        public async Task NotificarReservaCanceladaAsync(Guid reservaId)
        {
            var reserva = await _uow.Reservas.ObtenerPorIdConDetallesAsync(reservaId);
            if (reserva is null) return;

            var mensaje = $"Reserva cancelada en '{reserva.Propiedad.Titulo}'.";

            await GuardarNotificacionesAsync(
                (reserva.Propiedad.HostId, mensaje, TipoNotificacion.ReservaCancelada),
                (reserva.GuestId, mensaje, TipoNotificacion.ReservaCancelada)
            );
        }

        public async Task NotificarReservaCompletadaAsync(Guid reservaId)
        {
            var reserva = await _uow.Reservas.ObtenerPorIdConDetallesAsync(reservaId);
            if (reserva is null) return;

            var mensaje = $"Reserva completada en '{reserva.Propiedad.Titulo}'.";

            await GuardarNotificacionesAsync(
                (reserva.Propiedad.HostId, mensaje, TipoNotificacion.ReservaCompletada),
                (reserva.GuestId, mensaje, TipoNotificacion.ReservaCompletada)
            );
        }

        // ─────────────────────────────────────────────
        // 🔧 HELPERS
        // ─────────────────────────────────────────────

        private async Task GuardarNotificacionesAsync(
            params (Guid UsuarioId, string Mensaje, TipoNotificacion Tipo)[] entradas)
        {
            var notificaciones = entradas.Select(e => new Notificacion
            {
                UsuarioId = e.UsuarioId,
                Mensaje = e.Mensaje,
                Tipo = e.Tipo
            });

            await _uow.Notificaciones.AgregarRangoAsync(notificaciones);
            await _uow.GuardarCambiosAsync();
        }

        private void EnviarEmailsEnSegundoPlano(
            params (string Destinatario, string Asunto, string Cuerpo)[] emails)
        {
            _ = Task.Run(async () =>
            {
                foreach (var (dest, asunto, cuerpo) in emails)
                {
                    try
                    {
                        await _email.EnviarAsync(dest, asunto, $"<p>{cuerpo}</p>");
                    }
                    catch (Exception ex)
                    {
                        _logger.LogWarning("Error email {Dest}: {Error}", dest, ex.Message);
                    }
                }
            });
        }
    }
}
