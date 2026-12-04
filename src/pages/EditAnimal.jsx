
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Card,
  Typography,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Stack,
  Divider,
  Paper,
  Alert,
} from '@mui/material';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SaveIcon from '@mui/icons-material/Save';
import CloseIcon from '@mui/icons-material/Close';
import PetsIcon from '@mui/icons-material/Pets';
import MedicalInformationOutlinedIcon from '@mui/icons-material/MedicalInformationOutlined';

import PageHeader from '../components/PageHeader';
import {
  getSingleAnimal,
  updateAnimal,
} from '../services/AnimalApi';

const FALLBACK_IMAGE = 'https://placehold.co/600x400?text=Animal';

export default function EditAnimal() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    type: 'Dog',
    breed: '',
    age: '',
    gender: 'Male',
    weight: '',
    healthCondition: 'Healthy',
    vaccinationStatus: 'Not Vaccinated',
    adoptionStatus: 'Available',
    imageUrl: '',
    description: '',
    microchipId: '',
    intakeDate: '',
    dietNotes: '',
    personality: [],
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Load the selected animal from JSON Server
  useEffect(() => {
    const fetchAnimal = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await getSingleAnimal(id);
        const animal = response.data;

        setFormData({
          name: animal.name || '',
          type: animal.type || 'Dog',
          breed: animal.breed || '',
          age: animal.age ?? '',
          gender: animal.gender || 'Male',
          weight: animal.weight || '',
          healthCondition: animal.healthCondition || 'Healthy',
          vaccinationStatus:
            animal.vaccinationStatus || 'Not Vaccinated',
          adoptionStatus: animal.adoptionStatus || 'Available',
          imageUrl: animal.image || animal.imageUrl || '',
          description: animal.description || '',
          microchipId: animal.microchipId || '',
          intakeDate: animal.intakeDate || '',
          dietNotes: animal.dietNotes || '',
          personality: Array.isArray(animal.personality)
            ? animal.personality
            : [],
        });
      } catch (err) {
        console.error('Error loading animal:', err);
        setError(
          'Unable to load this animal. Please check that JSON Server is running.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnimal();
  }, [id]);

  // Update form fields
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError('');
    setSuccess('');
  };

  // Save changes to JSON Server
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.name.trim() || !formData.breed.trim()) {
      setError('Please enter the animal name and breed.');
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const updatedAnimal = {
        name: formData.name.trim(),
        type: formData.type,
        breed: formData.breed.trim(),
        age: formData.age,
        gender: formData.gender,
        weight: formData.weight,
        healthCondition: formData.healthCondition,
        vaccinationStatus: formData.vaccinationStatus,
        adoptionStatus: formData.adoptionStatus,
        image: formData.imageUrl.trim() || FALLBACK_IMAGE,
        imageUrl: formData.imageUrl.trim() || FALLBACK_IMAGE,
        description: formData.description,
        microchipId: formData.microchipId,
        intakeDate: formData.intakeDate,
        dietNotes: formData.dietNotes,
        personality: formData.personality,
      };

      await updateAnimal(id, updatedAnimal);

      setSuccess('Animal details updated successfully!');

      // Return to the animal profile after saving
      navigate(`/animals/${id}`);
    } catch (err) {
      console.error('Error updating animal:', err);
      setError(
        'Unable to save changes. Please check that JSON Server is running.'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>Loading animal details...</Typography>
      </Box>
    );
  }

  if (error && !formData.name) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>

        <Button
          variant="outlined"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/animals')}
          sx={{
            color: '#2D6A4F',
            borderColor: 'rgba(45, 106, 79, 0.3)',
            fontWeight: 700,
          }}
        >
          Back to Animals
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title={`Edit Profile: ${formData.name}`}
        subtitle={`Updating information and records for #PC-${String(id).padStart(4, '0')}`}
        action={
          <Button
            variant="outlined"
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/animals')}
            sx={{
              color: '#2D6A4F',
              borderColor: 'rgba(45, 106, 79, 0.3)',
              fontWeight: 700,
            }}
          >
            Cancel & Return
          </Button>
        }
      />

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 3 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3, borderRadius: 3 }}>
          {success}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit}>
        <Grid container spacing={3.5}>
          {/* Main Information Column */}
          <Grid size={{ xs: 12, lg: 8 }}>
            <Card sx={{ p: { xs: 2.5, sm: 3.5 }, mb: 3 }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  mb: 2,
                }}
              >
                <PetsIcon sx={{ color: '#1B4332' }} />

                <Typography
                  variant="h6"
                  sx={{ fontWeight: 800, color: '#1B4332' }}
                >
                  Basic Identification
                </Typography>
              </Box>

              <Divider sx={{ mb: 3 }} />

              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Animal Name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <FormControl fullWidth>
                    <InputLabel id="edit-type-label">
                      Animal Type
                    </InputLabel>

                    <Select
                      labelId="edit-type-label"
                      name="type"
                      value={formData.type}
                      onChange={handleChange}
                      label="Animal Type"
                    >
                      <MenuItem value="Dog">Dog</MenuItem>
                      <MenuItem value="Cat">Cat</MenuItem>
                      <MenuItem value="Rabbit">Rabbit</MenuItem>
                      <MenuItem value="Bird">Bird</MenuItem>
                      <MenuItem value="Other">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Breed"
                    name="breed"
                    value={formData.breed}
                    onChange={handleChange}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 3 }}>
                  <TextField
                    fullWidth
                    label="Age"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    required
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 3 }}>
                  <FormControl fullWidth>
                    <InputLabel id="edit-gender-label">
                      Gender
                    </InputLabel>

                    <Select
                      labelId="edit-gender-label"
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      label="Gender"
                    >
                      <MenuItem value="Male">Male</MenuItem>
                      <MenuItem value="Female">Female</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Weight"
                    name="weight"
                    value={formData.weight}
                    onChange={handleChange}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Image URL"
                    name="imageUrl"
                    value={formData.imageUrl}
                    onChange={handleChange}
                    helperText="URL to high-resolution animal image"
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    multiline
                    rows={4}
                    label="Description & Personality"
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                  />
                </Grid>
              </Grid>
            </Card>

            {/* Health & Status Card */}
            <Card sx={{ p: { xs: 2.5, sm: 3.5 } }}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  mb: 2,
                }}
              >
                <MedicalInformationOutlinedIcon
                  sx={{ color: '#1B4332' }}
                />

                <Typography
                  variant="h6"
                  sx={{ fontWeight: 800, color: '#1B4332' }}
                >
                  Medical & Placement Status
                </Typography>
              </Box>

              <Divider sx={{ mb: 3 }} />

              <Grid container spacing={2.5}>
                <Grid size={{ xs: 12, sm: 4 }}>
                  <FormControl fullWidth>
                    <InputLabel id="edit-health-label">
                      Health Condition
                    </InputLabel>

                    <Select
                      labelId="edit-health-label"
                      name="healthCondition"
                      value={formData.healthCondition}
                      onChange={handleChange}
                      label="Health Condition"
                    >
                      <MenuItem value="Healthy">Healthy</MenuItem>
                      <MenuItem value="Minor Injury">Minor Injury</MenuItem>
                      <MenuItem value="Under Treatment">
                        Under Treatment
                      </MenuItem>
                      <MenuItem value="Special Needs">
                        Special Needs
                      </MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 4 }}>
                  <FormControl fullWidth>
                    <InputLabel id="edit-vaccine-label">
                      Vaccination Status
                    </InputLabel>

                    <Select
                      labelId="edit-vaccine-label"
                      name="vaccinationStatus"
                      value={formData.vaccinationStatus}
                      onChange={handleChange}
                      label="Vaccination Status"
                    >
                      <MenuItem value="Fully Vaccinated">
                        Fully Vaccinated
                      </MenuItem>
                      <MenuItem value="Partially Vaccinated">
                        Partially Vaccinated
                      </MenuItem>
                      <MenuItem value="Not Vaccinated">
                        Not Vaccinated
                      </MenuItem>
                      <MenuItem value="Due Soon">Due Soon</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 4 }}>
                  <FormControl fullWidth>
                    <InputLabel id="edit-adoption-label">
                      Adoption Status
                    </InputLabel>

                    <Select
                      labelId="edit-adoption-label"
                      name="adoptionStatus"
                      value={formData.adoptionStatus}
                      onChange={handleChange}
                      label="Adoption Status"
                    >
                      <MenuItem value="Available">Available</MenuItem>
                      <MenuItem value="Pending">Pending</MenuItem>
                      <MenuItem value="Adopted">Adopted</MenuItem>
                      <MenuItem value="Quarantine">Quarantine</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Microchip ID"
                    name="microchipId"
                    value={formData.microchipId}
                    onChange={handleChange}
                  />
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label="Shelter Intake Date"
                    name="intakeDate"
                    value={formData.intakeDate}
                    onChange={handleChange}
                    placeholder="YYYY-MM-DD"
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    label="Diet & Daily Care Notes"
                    name="dietNotes"
                    value={formData.dietNotes}
                    onChange={handleChange}
                  />
                </Grid>
              </Grid>
            </Card>
          </Grid>

          {/* Right Column: Image Preview & Save Buttons */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <Card sx={{ p: 3, mb: 3 }}>
              <Typography
                variant="h6"
                sx={{ fontWeight: 800, color: '#1B4332', mb: 2 }}
              >
                Current Animal Photo
              </Typography>

              <Paper
                variant="outlined"
                sx={{
                  position: 'relative',
                  paddingTop: '75%',
                  borderRadius: 3,
                  overflow: 'hidden',
                  backgroundColor: '#F3EFE6',
                  border: '1px solid rgba(27, 67, 50, 0.15)',
                  mb: 2,
                }}
              >
                <Box
                  component="img"
                  src={formData.imageUrl || FALLBACK_IMAGE}
                  alt={formData.name || 'Animal'}
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = FALLBACK_IMAGE;
                  }}
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              </Paper>

              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', display: 'block' }}
              >
                Photo preview refreshes dynamically if you change the image
                link.
              </Typography>
            </Card>

            <Card sx={{ p: 3 }}>
              <Typography
                variant="h6"
                sx={{ fontWeight: 800, color: '#1B4332', mb: 2 }}
              >
                Save Updates
              </Typography>

              <Typography
                variant="body2"
                sx={{ color: 'text.secondary', mb: 3 }}
              >
                Your saved updates will appear across animal views.
              </Typography>

              <Stack spacing={1.5}>
                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  startIcon={<SaveIcon />}
                  disabled={saving}
                  sx={{
                    py: 1.3,
                    fontWeight: 700,
                    fontSize: '0.95rem',
                  }}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>

                <Button
                  fullWidth
                  variant="outlined"
                  size="large"
                  startIcon={<CloseIcon />}
                  onClick={() => navigate('/animals')}
                  disabled={saving}
                  sx={{
                    py: 1.3,
                    fontWeight: 600,
                    color: '#687E71',
                    borderColor: 'rgba(27, 67, 50, 0.2)',
                  }}
                >
                  Cancel
                </Button>
              </Stack>
            </Card>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
}
