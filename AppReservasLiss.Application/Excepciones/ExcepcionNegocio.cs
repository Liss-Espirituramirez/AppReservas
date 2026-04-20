namespace AppReservasLiss.Application.Excepciones
{
    public class ExcepcionNegocio : Exception
    {
        public int CodigoEstado { get; }

        public ExcepcionNegocio(string mensaje, int codigoEstado = 400)
            : base(mensaje)
        {
            CodigoEstado = codigoEstado;
        }
    }
}
