namespace AppReservasLiss.Domain.Interfaces
{
    public interface IUnidadDeTrabajo
    {
        IUsuarioRepositorio Usuarios { get; }
        IPropiedadRepositorio Propiedades { get; }
        IReservaRepositorio Reservas { get; }
        IFechaBloqueadaRepositorio FechasBloqueadas { get; }
        IResenaRepositorio Resenas { get; }
        INotificacionRepositorio Notificaciones { get; }
        Task<int> GuardarCambiosAsync();
    }
}
