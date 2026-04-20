using AppReservasLiss.Domain.Interfaces;
using AppReservasLiss.Infrastructure.Data;

namespace AppReservasLiss.Infrastructure.Repositorio
{
    public class UnidadDeTrabajo : IUnidadDeTrabajo
    {
        private readonly AlojamientosDbContext _db;

        public UnidadDeTrabajo(AlojamientosDbContext db)
        {
            _db = db;
            Usuarios = new UsuarioRepositorio(db);
            Propiedades = new PropiedadRepositorio(db);
            Reservas = new ReservaRepositorio(db);
            FechasBloqueadas = new FechaBloqueadaRepositorio(db);
            Resenas = new ResenaRepositorio(db);
            Notificaciones = new NotificacionRepositorio(db);
        }

        public IUsuarioRepositorio Usuarios { get; }
        public IPropiedadRepositorio Propiedades { get; }
        public IReservaRepositorio Reservas { get; }
        public IFechaBloqueadaRepositorio FechasBloqueadas { get; }
        public IResenaRepositorio Resenas { get; }
        public INotificacionRepositorio Notificaciones { get; }

        public Task<int> GuardarCambiosAsync() => _db.SaveChangesAsync();
    }

}
