
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import { addAnimal } from "../services/AnimalApi";

const DEFAULT_IMAGE =
  "https://images.dog.ceo/breeds/retriever-golden/n02099601_100.jpg";

const FALLBACK_IMAGE =
  "https://placehold.co/600x400?text=Animal";

function AddAnimal() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    type: "Dog",
    breed: "",
    age: "",
    gender: "Male",
    weight: "",
    healthCondition: "Healthy",
    vaccinationStatus: "Fully Vaccinated",
    adoptionStatus: "Available",
    imageUrl: DEFAULT_IMAGE,
    description: "",
  });

  const [imageError, setImageError] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "imageUrl") {
      setImageError(false);
    }
  };

  const handlePreset = (type) => {
    const images = {
      Dog: DEFAULT_IMAGE,
      Cat: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba",
      Rabbit: "https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308",
    };

    setFormData((previous) => ({
      ...previous,
      type,
      imageUrl: images[type],
    }));

    setImageError(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (
      !formData.name.trim() ||
      !formData.breed.trim() ||
      !formData.age
    ) {
      setError("Please enter the animal name, breed, and age.");
      return;
    }

    try {
      setSaving(true);

      const image =
        formData.imageUrl.trim() || DEFAULT_IMAGE;

      const newAnimal = {
        ...formData,
        name: formData.name.trim(),
        breed: formData.breed.trim(),
        age: formData.age,
        image,
        imageUrl: image,
        weight: formData.weight || "Not specified",
      };

      await addAnimal(newAnimal);

      alert("Animal registered successfully!");
      navigate("/animals");
    } catch (err) {
      console.error("Failed to register animal:", err);
      setError(
        "Could not save the animal. Check that JSON Server is running at http://localhost:3000."
      );
    } finally {
      setSaving(false);
    }
  };

  const previewImage = imageError
    ? FALLBACK_IMAGE
    : formData.imageUrl.trim() || DEFAULT_IMAGE;

  return (
    <Box sx={{ maxWidth: 1100, mx: "auto", p: { xs: 2, md: 4 } }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Register New Animal
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Enter the animal details and register it for PawCare.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1.5fr 1fr" },
          gap: 3,
        }}
      >
        <Card variant="outlined">
          <CardContent>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
              Basic Identification
            </Typography>

            <Stack spacing={2}>
              <TextField
                label="Animal Name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                fullWidth
              />

              <TextField
                select
                label="Animal Type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                fullWidth
              >
                {["Dog", "Cat", "Rabbit", "Bird", "Other"].map((type) => (
                  <MenuItem key={type} value={type}>
                    {type}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Breed"
                name="breed"
                value={formData.breed}
                onChange={handleChange}
                required
                fullWidth
              />

              <TextField
                label="Age"
                name="age"
                type="number"
                value={formData.age}
                onChange={handleChange}
                inputProps={{ min: 0 }}
                required
                fullWidth
              />

              <TextField
                select
                label="Gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                fullWidth
              >
                {["Male", "Female", "Unknown"].map((gender) => (
                  <MenuItem key={gender} value={gender}>
                    {gender}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Weight"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                placeholder="e.g. 12 kg"
                fullWidth
              />

              <TextField
                label="Image URL"
                name="imageUrl"
                value={formData.imageUrl}
                onChange={handleChange}
                fullWidth
              />

              <TextField
                label="Description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                multiline
                rows={3}
                fullWidth
              />
            </Stack>
          </CardContent>
        </Card>

        <Stack spacing={3}>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Profile Photo Preview
              </Typography>

              <CardMedia
                component="img"
                image={previewImage}
                alt="Animal preview"
                onError={() => setImageError(true)}
                sx={{
                  height: 220,
                  borderRadius: 2,
                  objectFit: "cover",
                  mb: 2,
                }}
              />

              <Typography variant="body2" color="text.secondary">
                Change the image URL to update the preview.
              </Typography>
            </CardContent>
          </Card>

          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" fontWeight={700} gutterBottom>
                Medical & Placement Status
              </Typography>

              <Stack spacing={2}>
                <TextField
                  select
                  label="Health Condition"
                  name="healthCondition"
                  value={formData.healthCondition}
                  onChange={handleChange}
                  fullWidth
                >
                  {["Healthy", "Under Treatment", "Recovering"].map(
                    (value) => (
                      <MenuItem key={value} value={value}>
                        {value}
                      </MenuItem>
                    )
                  )}
                </TextField>

                <TextField
                  select
                  label="Vaccination Status"
                  name="vaccinationStatus"
                  value={formData.vaccinationStatus}
                  onChange={handleChange}
                  fullWidth
                >
                  {[
                    "Fully Vaccinated",
                    "Partially Vaccinated",
                    "Not Vaccinated",
                  ].map((value) => (
                    <MenuItem key={value} value={value}>
                      {value}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  label="Adoption Status"
                  name="adoptionStatus"
                  value={formData.adoptionStatus}
                  onChange={handleChange}
                  fullWidth
                >
                  {["Available", "Pending", "Adopted"].map((value) => (
                    <MenuItem key={value} value={value}>
                      {value}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>
            </CardContent>
          </Card>

          <Card variant="outlined">
            <CardContent>
              <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                Quick Presets
              </Typography>

              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {["Dog", "Cat", "Rabbit"].map((type) => (
                  <Button
                    key={type}
                    variant={formData.type === type ? "contained" : "outlined"}
                    onClick={() => handlePreset(type)}
                  >
                    {type}
                  </Button>
                ))}
              </Stack>
            </CardContent>
          </Card>

          <Stack direction="row" spacing={2}>
            <Button
              variant="outlined"
              fullWidth
              onClick={() => navigate("/animals")}
              disabled={saving}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={saving}
            >
              {saving ? "Saving..." : "Complete Registration"}
            </Button>
          </Stack>
        </Stack>
      </Box>
    </Box>
  );
}

export default AddAnimal;
