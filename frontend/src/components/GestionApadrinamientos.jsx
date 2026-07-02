import { useEffect, useState } from 'react';
import api from '../services/api.js';
import SectionCard from './SectionCard.jsx';
import StatusMessage from './StatusMessage.jsx';

const initialAnimal = {
  nombre: '',
  especie: '',
  edadAproximada: '',
  descripcion: '',
  imagenUrl: '',
  activo: true
};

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

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('No se pudo procesar la imagen seleccionada.'));
    image.src = dataUrl;
  });
}

async function optimizeImage(file) {
  const dataUrl = await readFileAsDataUrl(file);
  const image = await loadImage(dataUrl);

  const maxWidth = 960;
  const scale = image.width > maxWidth ? maxWidth / image.width : 1;
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('No se pudo preparar la imagen seleccionada.');
  }

  context.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', 0.82);
}

function GestionApadrinamientos() {
  const [animales, setAnimales] = useState([]);
  const [apadrinamientos, setApadrinamientos] = useState([]);
  const [form, setForm] = useState(initialAnimal);
  const [editando, setEditando] = useState(null);
  const [formEdit, setFormEdit] = useState(initialAnimal);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const obtenerNombreAnimal = (idAnimal) => {
    return animales.find((animal) => animal.idAnimal === idAnimal)?.nombre || `Animal ${idAnimal}`;
  };

  const obtenerAnimalesAdmin = async () => {
    const response = await api.get('/api/apadrinamientos/admin/animales', {
      params: { _: Date.now() }
    });
    return response.data;
  };

  const obtenerApadrinamientosActivos = async () => {
    const response = await api.get('/api/apadrinamientos/admin', {
      params: { _: Date.now() }
    });
    return response.data;
  };

  const obtenerDatos = async () => {
    const [animalesData, apadrinamientosData] = await Promise.all([
      obtenerAnimalesAdmin(),
      obtenerApadrinamientosActivos()
    ]);

    return {
      animales: animalesData,
      apadrinamientos: apadrinamientosData
    };
  };

  const cargarDatos = async () => {
    setLoading(true);
    setError('');
    try {
      const datos = await obtenerDatos();
      setAnimales(datos.animales);
      setApadrinamientos(datos.apadrinamientos);
    } catch (err) {
      setError(getApiErrorMessage(err, 'No se pudo cargar la gestion de apadrinamientos.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleChangeEdit = (event) => {
    const { name, value, type, checked } = event.target;
    setFormEdit({ ...formEdit, [name]: type === 'checkbox' ? checked : value });
  };

  const handleImageChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const dataUrl = await optimizeImage(file);
      setForm((prev) => ({ ...prev, imagenUrl: dataUrl }));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEditImageChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const dataUrl = await optimizeImage(file);
      setFormEdit((prev) => ({ ...prev, imagenUrl: dataUrl }));
    } catch (err) {
      setError(err.message);
    }
  };

  const crearAnimal = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await api.post('/api/apadrinamientos/admin/animales', form);
      setAnimales((prev) => {
        const sinDuplicado = prev.filter((animal) => animal.idAnimal !== response.data.idAnimal);
        return [response.data, ...sinDuplicado];
      });
      setForm(initialAnimal);
      setSuccess('Animal disponible para apadrinamiento registrado correctamente.');

      try {
        const animalesActualizados = await obtenerAnimalesAdmin();
        setAnimales(animalesActualizados);
      } catch {
        // Si el alta ya fue exitosa, no mostramos un error engañoso por el refresco.
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'No se pudo registrar el animal.'));
    }
  };

  const iniciarEdicion = (animal) => {
    setEditando(animal.idAnimal);
    setFormEdit({
      nombre: animal.nombre,
      especie: animal.especie,
      edadAproximada: animal.edadAproximada || '',
      descripcion: animal.descripcion,
      imagenUrl: animal.imagenUrl || '',
      activo: animal.activo
    });
  };

  const guardarAnimal = async (id) => {
    setError('');
    setSuccess('');

    try {
      await api.put(`/api/apadrinamientos/admin/animales/${id}`, formEdit);
      setEditando(null);
      setFormEdit(initialAnimal);
      setSuccess('Animal actualizado correctamente.');
      await cargarDatos();
    } catch (err) {
      setError(getApiErrorMessage(err, 'No se pudo actualizar el animal.'));
    }
  };

  const eliminarAnimal = async (id) => {
    if (!window.confirm('Estas seguro de que deseas eliminar este animal del catalogo?')) return;
    setError('');
    setSuccess('');

    try {
      await api.delete(`/api/apadrinamientos/admin/animales/${id}`);
      setSuccess('Animal eliminado correctamente.');
      await cargarDatos();
    } catch (err) {
      setError(getApiErrorMessage(err, 'No se pudo eliminar el animal.'));
    }
  };

  return (
    <SectionCard
      title="Gestion de Apadrinamientos"
      description="Carga el catalogo de animales que podran ver los padrinos y revisa los aportes activos."
    >
      <StatusMessage error={error} success={success} />

      <div className="d-flex justify-content-end mb-3">
        <button className="btn btn-outline-success" type="button" onClick={cargarDatos}>
          Actualizar datos
        </button>
      </div>

      <form className="row g-3 mb-4" onSubmit={crearAnimal}>
        <div className="col-md-4">
          <label className="form-label">Nombre del animal</label>
          <input className="form-control" name="nombre" value={form.nombre} onChange={handleChange} required />
        </div>
        <div className="col-md-3">
          <label className="form-label">Especie</label>
          <input className="form-control" name="especie" value={form.especie} onChange={handleChange} required />
        </div>
        <div className="col-md-2">
          <label className="form-label">Edad aproximada</label>
          <input className="form-control" name="edadAproximada" value={form.edadAproximada} onChange={handleChange} />
        </div>
        <div className="col-md-6">
          <label className="form-label">Descripcion</label>
          <textarea className="form-control" name="descripcion" rows="3" value={form.descripcion} onChange={handleChange} required />
        </div>
        <div className="col-md-4">
          <label className="form-label">Imagen del animal</label>
          <input className="form-control" type="file" accept="image/*" onChange={handleImageChange} />
          <div className="form-text">Selecciona una imagen desde tu computador.</div>
        </div>
        <div className="col-md-2">
          <label className="form-label">Vista previa</label>
          <div className="animal-preview">
            {form.imagenUrl ? <img src={form.imagenUrl} alt="Vista previa del animal" /> : <span>Sin imagen</span>}
          </div>
        </div>
        <div className="col-12">
          <div className="form-check">
            <input className="form-check-input" id="animalActivo" name="activo" type="checkbox" checked={form.activo} onChange={handleChange} />
            <label className="form-check-label" htmlFor="animalActivo">Mostrar en el catalogo publico</label>
          </div>
        </div>
        <div className="col-12">
          <button className="btn btn-success" type="submit">Registrar animal</button>
        </div>
      </form>

      <h3 className="admin-subtitle">Catalogo de animales</h3>
      <div className="table-responsive mb-4">
        <table className="table table-striped align-middle">
          <thead>
            <tr>
              <th>ID</th>
              <th>Imagen</th>
              <th>Animal</th>
              <th>Especie</th>
              <th>Edad</th>
              <th>Activo</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {animales.map((animal) =>
              editando === animal.idAnimal ? (
                <tr key={animal.idAnimal}>
                  <td>{animal.idAnimal}</td>
                  <td>
                    <div className="animal-preview small">
                      {formEdit.imagenUrl ? <img src={formEdit.imagenUrl} alt={formEdit.nombre} /> : <span>Sin imagen</span>}
                    </div>
                    <input className="form-control form-control-sm mt-2" type="file" accept="image/*" onChange={handleEditImageChange} />
                  </td>
                  <td><input className="form-control form-control-sm" name="nombre" value={formEdit.nombre} onChange={handleChangeEdit} /></td>
                  <td><input className="form-control form-control-sm" name="especie" value={formEdit.especie} onChange={handleChangeEdit} /></td>
                  <td><input className="form-control form-control-sm" name="edadAproximada" value={formEdit.edadAproximada} onChange={handleChangeEdit} /></td>
                  <td>
                    <input className="form-check-input" name="activo" type="checkbox" checked={formEdit.activo} onChange={handleChangeEdit} />
                  </td>
                  <td>
                    <button className="btn btn-success btn-sm me-1" type="button" onClick={() => guardarAnimal(animal.idAnimal)}>Guardar</button>
                    <button className="btn btn-secondary btn-sm" type="button" onClick={() => setEditando(null)}>Cancelar</button>
                  </td>
                </tr>
              ) : (
                <tr key={animal.idAnimal}>
                  <td>{animal.idAnimal}</td>
                  <td>
                    <div className="animal-preview small">
                      {animal.imagenUrl ? <img src={animal.imagenUrl} alt={animal.nombre} /> : <span>Sin imagen</span>}
                    </div>
                  </td>
                  <td>{animal.nombre}</td>
                  <td>{animal.especie}</td>
                  <td>{animal.edadAproximada || 'No informada'}</td>
                  <td>{animal.activo ? 'Si' : 'No'}</td>
                  <td>
                    <button className="btn btn-warning btn-sm me-1" type="button" onClick={() => iniciarEdicion(animal)}>Editar</button>
                    <button className="btn btn-danger btn-sm" type="button" onClick={() => eliminarAnimal(animal.idAnimal)}>Eliminar</button>
                  </td>
                </tr>
              )
            )}
            {!loading && animales.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center text-muted">No hay animales cargados.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <h3 className="admin-subtitle">Apadrinamientos activos</h3>
      <div className="table-responsive">
        <table className="table table-striped align-middle">
          <thead>
            <tr>
              <th>ID</th>
              <th>Animal</th>
              <th>RUT padrino</th>
              <th>Monto mensual</th>
              <th>Fecha inicio</th>
            </tr>
          </thead>
          <tbody>
            {apadrinamientos.map((item) => (
              <tr key={item.idApadrinamiento}>
                <td>{item.idApadrinamiento}</td>
                <td>{obtenerNombreAnimal(item.idAnimal)}</td>
                <td>{item.fkRutPadrino}</td>
                <td>${item.montoMensual}</td>
                <td>{item.fechaInicio}</td>
              </tr>
            ))}
            {!loading && apadrinamientos.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center text-muted">No hay apadrinamientos activos.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </SectionCard>
  );
}

export default GestionApadrinamientos;
