import { useEffect, useState } from 'react';
import api from '../services/api.js';
import SectionCard from './SectionCard.jsx';
import StatusMessage from './StatusMessage.jsx';

const initialForm = {
  fkRutPadrino: '',
  montoMensual: '',
  fechaInicio: ''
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

function Apadrinamientos() {
  const [animales, setAnimales] = useState([]);
  const [animalSeleccionado, setAnimalSeleccionado] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [imagenesConError, setImagenesConError] = useState({});

  const cargarAnimales = async () => {
    setError('');
    try {
      const response = await api.get('/api/apadrinamientos/animales', {
        params: { _: Date.now() }
      });
      setAnimales(response.data);
      setAnimalSeleccionado((actual) => {
        if (response.data.length === 0) {
          return null;
        }

        if (actual) {
          const vigente = response.data.find((animal) => animal.idAnimal === actual.idAnimal);
          if (vigente) {
            return vigente;
          }
        }

        return response.data[0];
      });
    } catch (err) {
      setError(getApiErrorMessage(err, 'No se pudieron cargar los animales disponibles para apadrinar.'));
    }
  };

  useEffect(() => {
    cargarAnimales();
  }, []);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const marcarImagenConError = (idAnimal) => {
    setImagenesConError((prev) => ({ ...prev, [idAnimal]: true }));
  };

  const seleccionarAnimal = (idAnimal) => {
    const animal = animales.find((item) => item.idAnimal === Number(idAnimal)) || null;
    setAnimalSeleccionado(animal);
  };

  const registrarApadrinamiento = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!animalSeleccionado) {
      setError('Selecciona un animal para continuar.');
      return;
    }

    try {
      await api.post('/api/apadrinamientos', {
        idAnimal: animalSeleccionado.idAnimal,
        fkRutPadrino: form.fkRutPadrino,
        montoMensual: Number(form.montoMensual),
        fechaInicio: form.fechaInicio || null,
        estado: 'ACTIVO'
      });
      setForm(initialForm);
      setSuccess(`Apadrinamiento registrado para ${animalSeleccionado.nombre}.`);
      await cargarAnimales();
    } catch (err) {
      setError(getApiErrorMessage(err, 'No se pudo registrar el apadrinamiento.'));
    }
  };

  return (
    <SectionCard
      title="Apadrinamientos"
      description="Elige un animal rescatado y conviertete en padrino con un aporte mensual."
    >
      <StatusMessage error={error} success={success} />

      <div className="d-flex justify-content-end mb-3">
        <button className="btn btn-outline-success" type="button" onClick={cargarAnimales}>
          Actualizar animales
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-7">
          <label className="form-label">Animal para apadrinar</label>
          <select
            className="form-select"
            value={animalSeleccionado?.idAnimal || ''}
            onChange={(event) => seleccionarAnimal(event.target.value)}
            disabled={animales.length === 0}
          >
            <option value="">Seleccionar animal</option>
            {animales.map((animal) => (
              <option key={animal.idAnimal} value={animal.idAnimal}>
                {animal.nombre} - {animal.especie}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="animal-catalog mb-4">
        {animales.map((animal) => (
          <button
            className={`animal-card ${animalSeleccionado?.idAnimal === animal.idAnimal ? 'selected' : ''}`}
            key={animal.idAnimal}
            type="button"
            onClick={() => setAnimalSeleccionado(animal)}
          >
            <div className="animal-card-media">
              {animal.imagenUrl && !imagenesConError[animal.idAnimal] ? (
                <img
                  src={animal.imagenUrl}
                  alt={animal.nombre}
                  onError={() => marcarImagenConError(animal.idAnimal)}
                />
              ) : (
                <div className="animal-card-placeholder">Imagen no disponible</div>
              )}
            </div>
            <div className="animal-card-body">
              <div className="animal-card-header">
                <h3>{animal.nombre}</h3>
                <span>{animal.especie}</span>
              </div>
              <p>{animal.descripcion}</p>
            </div>
          </button>
        ))}
        {animales.length === 0 && (
          <div className="empty-state">Todavia no hay animales disponibles para apadrinar.</div>
        )}
      </div>

      {animalSeleccionado && (
        <form className="row g-3" onSubmit={registrarApadrinamiento}>
          <div className="col-12">
            <div className="selected-animal-banner">
              <div>
                <strong>{animalSeleccionado.nombre}</strong>
                <span>{animalSeleccionado.especie}</span>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <label className="form-label">RUT padrino</label>
            <input
              className="form-control"
              name="fkRutPadrino"
              value={form.fkRutPadrino}
              onChange={handleChange}
              maxLength="12"
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label">Monto mensual</label>
            <input
              className="form-control"
              name="montoMensual"
              type="number"
              min="1"
              value={form.montoMensual}
              onChange={handleChange}
              required
            />
          </div>
          <div className="col-md-4">
            <label className="form-label">Fecha de inicio</label>
            <input
              className="form-control"
              name="fechaInicio"
              type="date"
              value={form.fechaInicio}
              onChange={handleChange}
            />
          </div>
          <div className="col-12">
            <button className="btn btn-success" type="submit">Convertirme en padrino</button>
          </div>
        </form>
      )}
    </SectionCard>
  );
}

export default Apadrinamientos;
