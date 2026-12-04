
import axios from "axios";

const API_URL = "http://localhost:3000/animals";
const REQUESTS_URL = "http://localhost:3000/adoptionRequests";
const ADOPTERS_URL = "http://localhost:3000/adopters";

// Animals
export const getAnimals = () => axios.get(API_URL);

export const getSingleAnimal = (id) =>
  axios.get(`${API_URL}/${id}`);

export const addAnimal = (animal) =>
  axios.post(API_URL, animal);

export const updateAnimal = (id, animal) =>
  axios.put(`${API_URL}/${id}`, animal);

export const deleteAnimal = (id) =>
  axios.delete(`${API_URL}/${id}`);

// Adoption requests
export const getAdoptionRequests = () =>
  axios.get(REQUESTS_URL);

export const addAdoptionRequest = (request) =>
  axios.post(REQUESTS_URL, request);

export const updateAdoptionRequest = (id, data) =>
  axios.patch(`${REQUESTS_URL}/${id}`, data);

// Adopters
export const getAdopters = () =>
  axios.get(ADOPTERS_URL);

export const addAdopter = (adopter) =>
  axios.post(ADOPTERS_URL, adopter);
