namespace AppReservasLiss.Application.Excepciones
{
    public class ExcepcionNoAutorizado : ExcepcionNegocio
    {
        public ExcepcionNoAutorizado(string mensaje = "No tienes permiso para realizar esta acción.")
            : base(mensaje, 403) { }
    }
}
