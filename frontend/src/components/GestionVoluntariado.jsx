import { useEffect, useMemo, useState } from 'react';
import api from '../services/api.js';
import SectionCard from './SectionCard.jsx';
import StatusMessage from './StatusMessage.jsx';

const initialForm = {
  nombreActividad: '',
  fecha: '',
  cuposDisponibles: ''
};

function toDateTimeLocal(value) {
  if (!value) return '';
  return value.slice(0, 16);
}

function toApiDateTime(value) {
  if (!value) return null;
  return value.length === 16 ? `${value}:00` : value;
}

function getApiErrorMessage(err, fallback) {
  const status = err.response?.status;
  const detail = err.response?.data?.message || err.response?.data?.error;
  if (status && detail) {
    return `${fallback} (${status}: ${detail})`;
  }
  if (status) {
    return `${fallback} (HTTP ${status})`;
  }
  return fallback;
}

function GestionVoluntariado() {
  const [actividades, setActividades] = useState([]);
  const [inscripciones, setInscripciones] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editando, setEditando] = useState(null);
  const [formEdit, setFormEdit] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const actividadesPorId = useMemo(() => {
    return actividades.reduce((acc, actividad) => {
      acc[actividad.idActividad] = actividad;
      return acc;
    }, {});
  }, [actividades]);

  const cargarDatos = async () => {
    setLoading(true);
    setError('');
    try {
      const [actividadesResponse, inscripcionesResponse] = await Promise.all([
        api.get('/api/voluntariado/admin/actividades'),
        api.get('/api/voluntariado/admin/inscripciones')
      ]);
      setActividades(actividadesResponse.data);
      setInscripciones(inscripcionesResponse.data);
    } catch (err) {
      setError('No se pudo cargar la gestion de voluntariado.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleChangeEdit = (event) => {
    setFormEdit({ ...formEdit, [event.target.name]: event.target.value });
  };

  const crearActividad = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    try {
      await api.post('/api/voluntariado/admin/actividades', {
        nombreActividad: form.nombreActividad,
        fecha: toApiDateTime(form.fecha),
        cuposDisponibles: Number(form.cuposDisponibles)
      });
      setForm(initialForm);
      setSuccess('Actividad registrada correctamente.');
      cargarDatos();
    } catch (err) {
      setError(getApiErrorMessage(err, 'No se pudo registrar la actividad.'));
    }
  };

  const iniciarEdicion = (actividad) => {
    setEditando(actividad.idActividad);
    setFormEdit({
      nombreActividad: actividad.nombreActividad,
      fecha: toDateTimeLocal(actividad.fecha),
      cuposDisponibles: actividad.cuposDisponibles
    });
    setError('');
    setSuccess('');
  };

  const cancelarEdicion = () => {
    setEditando(null);
    setFormEdit(initialForm);
  };

  const guardarActividad = async (id) => {
    setError('');
    setSuccess('');

    try {
      await api.put(`/api/voluntariado/admin/actividades/${id}`, {
        nombreActividad: formEdit.nombreActividad,
        fecha: toApiDateTime(formEdit.fecha),
        cuposDisponibles: Number(formEdit.cuposDisponibles)
      });
      setEditando(null);
      setFormEdit(initialForm);
      setSuccess('Actividad actualizada correctamente.');
      cargarDatos();
    } catch (err) {
      setError(getApiErrorMessage(err, 'No se pudo actualizar la actividad.'));
    }
  };

  const eliminarActividad = async (id) => {
    if (!window.confirm('Estas seguro de que deseas eliminar esta actividad?')) return;
    setError('');
    setSuccess('');

    try {
      await api.delete(`/api/voluntariado/admin/actividades/${id}`);
      setSuccess('Actividad eliminada correctamente.');
      cargarDatos();
    } catch (err) {
      setError('No se pudo eliminar la actividad.');
    }
  };

  const eliminarInscripcion = async (id) => {
    if (!window.confirm('Estas seguro de que deseas eliminar esta inscripcion?')) return;
    setError('');
    setSuccess('');

    try {
      await api.delete(`/api/voluntariado/admin/inscripciones/${id}`);
      setSuccess('Inscripcion eliminada correctamente.');
      cargarDatos();
    } catch (err) {
      setError('No se pudo eliminar la inscripcion.');
    }
  };

  return (
    <SectionCard title="Gestion de Voluntariado" description="Administra actividades, cupos e inscripciones.">
      <StatusMessage error={error} success={success} />

      <div className="d-flex justify-content-end mb-3">
        <button className="btn btn-outline-success" type="button" onClick={cargarDatos}>
          Actualizar datos
        </button>
      </div>

      <form className="row g-3 mb-4" onSubmit={crearActividad}>
        <div className="col-md-5">
          <label className="form-label">Actividad</label>
          <input className="form-control" name="nombreActividad" value={form.nombreActividad} onChange={handleChange} required />
        </div>
        <div className="col-md-4">
          <label className="form-label">Fecha</label>
          <input className="form-control" name="fecha" type="datetime-local" value={form.fecha} onChange={handleChange} required />
        </div>
        <div className="col-md-3">
          <label className="form-label">Cupos</label>
          <input className="form-control" name="cuposDisponibles" type="number" min="0" value={form.cuposDisponibles} onChange={handleChange} required />
        </div>
        <div className="col-12">
          <button className="btn btn-success" type="submit">Registrar actividad</button>
        </div>
      </form>

      <h3 className="admin-subtitle">Actividades</h3>
      <div className="table-responsive mb-4">
        <table className="table table-striped align-middle">
          <thead>
            <tr>
              <th>ID</th>
              <th>Actividad</th>
              <th>Fecha</th>
              <th>Cupos</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {actividades.map((actividad) =>
              editando === actividad.idActividad ? (
                <tr key={actividad.idActividad}>
                  <td>{actividad.idActividad}</td>
                  <td>
                    <input className="form-control form-control-sm" name="nombreActividad" value={formEdit.nombreActividad} onChange={handleChangeEdit} />
                  </td>
                  <td>
                    <input className="form-control form-control-sm" name="fecha" type="datetime-local" value={formEdit.fecha} onChange={handleChangeEdit} />
                  </td>
                  <td>
                    <input className="form-control form-control-sm" name="cuposDisponibles" type="number" min="0" value={formEdit.cuposDisponibles} onChange={handleChangeEdit} />
                  </td>
                  <td>
                    <button className="btn btn-success btn-sm me-1" type="button" onClick={() => guardarActividad(actividad.idActividad)}>
                      Guardar
                    </button>
                    <button className="btn btn-secondary btn-sm" type="button" onClick={cancelarEdicion}>
                      Cancelar
                    </button>
                  </td>
                </tr>
              ) : (
                <tr key={actividad.idActividad}>
                  <td>{actividad.idActividad}</td>
                  <td>{actividad.nombreActividad}</td>
                  <td>{actividad.fecha}</td>
                  <td>{actividad.cuposDisponibles}</td>
                  <td>
                    <button className="btn btn-warning btn-sm me-1" type="button" onClick={() => iniciarEdicion(actividad)}>
                      Editar
                    </button>
                    <button className="btn btn-danger btn-sm" type="button" onClick={() => eliminarActividad(actividad.idActividad)}>
                      Eliminar
                    </button>
                  </td>
                </tr>
              )
            )}
            {!loading && actividades.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center text-muted">No hay actividades registradas.</td>
              </tr>
            )}
            {loading && (
              <tr>
                <td colSpan="5" className="text-center text-muted">Cargando actividades...</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <h3 className="admin-subtitle">Inscripciones</h3>
      <div className="table-responsive">
        <table className="table table-striped align-middle">
          <thead>
            <tr>
              <th>ID</th>
              <th>RUT voluntario</th>
              <th>Nombre</th>
              <th>Telefono</th>
              <th>Actividad</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {inscripciones.map((inscripcion) => (
              <tr key={inscripcion.idInscripcion}>
                <td>{inscripcion.idInscripcion}</td>
                <td>{inscripcion.rutVoluntario}</td>
                <td>{inscripcion.nombreVoluntario || ''}</td>
                <td>{inscripcion.telefonoVoluntario || ''}</td>
                <td>{actividadesPorId[inscripcion.idActividad]?.nombreActividad || `Actividad ${inscripcion.idActividad}`}</td>
                <td>
                  <button className="btn btn-danger btn-sm" type="button" onClick={() => eliminarInscripcion(inscripcion.idInscripcion)}>
                    Eliminar
                  </button>
                </td>
              </tr>
            ))}
            {!loading && inscripciones.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center text-muted">No hay inscripciones registradas.</td>
              </tr>
            )}
            {loading && (
              <tr>
                <td colSpan="6" className="text-center text-muted">Cargando inscripciones...</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

export default GestionVoluntariado;
