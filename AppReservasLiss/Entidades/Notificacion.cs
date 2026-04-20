using AppReservasLiss.Domain.Enums;

namespace AppReservasLiss.Domain.Entidades
{
    public class Notificacion
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Mensaje { get; set; } = string.Empty;
        public TipoNotificacion Tipo { get; set; }
        public bool Leida { get; set; } = false;
        public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;
        public string? DatosExtra { get; set; }

        public Guid UsuarioId { get; set; }
        public Usuario Usuario { get; set; } = null!;
    }
}
