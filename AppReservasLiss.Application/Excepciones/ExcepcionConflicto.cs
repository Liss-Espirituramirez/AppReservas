namespace AppReservasLiss.Application.Excepciones
{
    public class ExcepcionConflicto : ExcepcionNegocio
    {
        public ExcepcionConflicto(string mensaje)
            : base(mensaje, 409) { }
    }

}
